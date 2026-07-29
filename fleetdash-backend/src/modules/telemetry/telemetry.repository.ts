import TelemetryBucket, { ITelemetryBucket, IGpsPoint } from '../../database/models/TelemetryBucket.model';
import { ProcessedTelemetry } from '../../workers/parser.worker';
import { Types } from 'mongoose';

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

/**
 * Truncates a Date object to the top of its UTC hour.
 * Example: 2026-07-28T10:42:15.123Z -> 2026-07-28T10:00:00.000Z
 */
export const getBucketHour = (date: Date): Date => {
  const d = new Date(date);
  d.setUTCMinutes(0, 0, 0);
  return d;
};

// ─────────────────────────────────────────────────────────────
// Telemetry Bucket Repository
// ─────────────────────────────────────────────────────────────

const upsertTelemetryPoint = async (processed: ProcessedTelemetry, driverId?: string | null) => {
  const timestamp = processed.timestamp instanceof Date ? processed.timestamp : new Date(processed.timestamp);
  const bucketHour = getBucketHour(timestamp);

  const gpsPoint: IGpsPoint = {
    latitude: processed.latitude,
    longitude: processed.longitude,
    speed: processed.speed,
    heading: processed.heading,
    altitude: processed.altitude,
    distanceKm: processed.distanceKm,
    timestamp,
    location: {
      type: 'Point',
      coordinates: [processed.longitude, processed.latitude], // GeoJSON format: [lon, lat]
    },
    metadata: processed.metadata || {},
  };

  const validDriverId = driverId && Types.ObjectId.isValid(driverId) ? driverId : null;

  return TelemetryBucket.findOneAndUpdate(
    {
      vehicleId: processed.vehicleId,
      bucketHour,
    },
    {
      $push: { samples: gpsPoint },
      $inc: { count: 1 },
      $setOnInsert: {
        firstTimestamp: timestamp,
        ...(validDriverId && { driverId: validDriverId }),
      },
      $set: {
        lastTimestamp: timestamp,
        ...(validDriverId && { driverId: validDriverId }),
      },
    },
    { upsert: true, new: true }
  ).exec();
};

const upsertTelemetryBatch = async (points: ProcessedTelemetry[]) => {
  const results = await Promise.all(points.map((p) => upsertTelemetryPoint(p)));
  return results;
};

const getTelemetry = async (options: { page?: number; limit?: number } = {}) => {
  const page = options.page && options.page > 0 ? options.page : 1;
  const limit = options.limit && options.limit > 0 ? options.limit : 20;
  const skip = (page - 1) * limit;

  // Aggregate latest point for each vehicle across buckets
  const results = await TelemetryBucket.aggregate([
    { $sort: { bucketHour: -1, lastTimestamp: -1 } },
    { $group: { _id: '$vehicleId', latestBucket: { $first: '$$ROOT' } } },
    {
      $project: {
        vehicleId: '$_id',
        bucketHour: '$latestBucket.bucketHour',
        driverId: '$latestBucket.driverId',
        lastTimestamp: '$latestBucket.lastTimestamp',
        latestPoint: { $arrayElemAt: ['$latestBucket.samples', -1] },
      },
    },
    { $sort: { lastTimestamp: -1 } },
    { $skip: skip },
    { $limit: limit },
  ]);

  const total = await TelemetryBucket.distinct('vehicleId').then((ids) => ids.length);

  return { results, total };
};

const getVehicleTelemetry = async (vehicleId: string, options: { limit?: number } = {}) => {
  const limit = options.limit && options.limit > 0 ? options.limit : 100;

  const buckets = await TelemetryBucket.find({ vehicleId })
    .sort({ bucketHour: -1 })
    .limit(10)
    .lean()
    .exec();

  const samples: IGpsPoint[] = [];
  for (const bucket of buckets) {
    if (bucket.samples && Array.isArray(bucket.samples)) {
      samples.push(...bucket.samples);
    }
  }

  // Sort descending by timestamp and cap at limit
  samples.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return samples.slice(0, limit);
};

const getLatestVehicleTelemetry = async (vehicleId: string): Promise<IGpsPoint | null> => {
  const bucket = await TelemetryBucket.findOne({ vehicleId })
    .sort({ bucketHour: -1 })
    .lean()
    .exec();

  if (!bucket || !bucket.samples || bucket.samples.length === 0) {
    return null;
  }

  return bucket.samples[bucket.samples.length - 1];
};

export const telemetryRepository = {
  upsertTelemetryPoint,
  upsertTelemetryBatch,
  getTelemetry,
  getVehicleTelemetry,
  getLatestVehicleTelemetry,
};
