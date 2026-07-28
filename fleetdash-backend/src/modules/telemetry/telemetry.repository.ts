import TelemetryBucket, { ITelemetryBucket } from '../../database/models/TelemetryBucket.model';

const createTelemetry = async (payload: Partial<ITelemetryBucket>) => {
  const entry = new TelemetryBucket(payload);
  return entry.save();
};

const createTelemetryBatch = async (payloads: Array<Partial<ITelemetryBucket>>) => {
  const entries = payloads.map((payload) => new TelemetryBucket(payload));
  return Promise.all(entries.map((entry) => entry.save()));
};

const getTelemetry = async (options: { page?: number; limit?: number } = {}) => {
  const page = options.page && options.page > 0 ? options.page : 1;
  const limit = options.limit && options.limit > 0 ? options.limit : 20;
  const skip = (page - 1) * limit;

  const results = await TelemetryBucket.aggregate([
    { $sort: { timestamp: -1 } },
    { $group: { _id: '$vehicleId', latest: { $first: '$$ROOT' } } },
    { $replaceRoot: { newRoot: '$latest' } },
    { $sort: { timestamp: -1 } },
    { $skip: skip },
    { $limit: limit },
  ]);

  const total = await TelemetryBucket.distinct('vehicleId').then((ids) => ids.length);

  return { results, total };
};

const getVehicleTelemetry = async (vehicleId: string, options: { limit?: number } = {}) => {
  const limit = options.limit && options.limit > 0 ? options.limit : 100;
  return TelemetryBucket.find({ vehicleId }).sort({ timestamp: -1 }).limit(limit).exec();
};

const getLatestVehicleTelemetry = async (vehicleId: string) => {
  return TelemetryBucket.findOne({ vehicleId }).sort({ timestamp: -1 }).exec();
};

export const telemetryRepository = {
  createTelemetry,
  createTelemetryBatch,
  getTelemetry,
  getVehicleTelemetry,
  getLatestVehicleTelemetry,
};
