import mongoose, { Document, Model, Schema, Types } from 'mongoose';

// ─────────────────────────────────────────────────────────────
// Interfaces
// ─────────────────────────────────────────────────────────────

export interface IGpsPoint {
  latitude: number;
  longitude: number;
  speed: number;
  heading?: number;
  altitude?: number;
  distanceKm?: number;
  timestamp: Date;
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  metadata?: Record<string, unknown>;
}

export interface ITelemetryBucket extends Document {
  vehicleId: string;
  driverId?: Types.ObjectId | string | null;
  bucketHour: Date; // Start of the hour, e.g. 2026-07-28 10:00:00.000Z
  count: number;
  firstTimestamp: Date;
  lastTimestamp: Date;
  samples: IGpsPoint[];
  createdAt: Date;
  updatedAt: Date;
}

// ─────────────────────────────────────────────────────────────
// Schema
// ─────────────────────────────────────────────────────────────

const gpsPointSchema = new Schema<IGpsPoint>(
  {
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    speed: { type: Number, default: 0 },
    heading: { type: Number, default: 0 },
    altitude: { type: Number, default: 0 },
    distanceKm: { type: Number, default: 0 },
    timestamp: { type: Date, required: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lon, lat]
    },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const telemetryBucketSchema = new Schema<ITelemetryBucket>(
  {
    vehicleId: { type: String, required: true, index: true, trim: true },
    driverId: { type: Schema.Types.ObjectId, ref: 'Driver', default: null, index: true },
    bucketHour: { type: Date, required: true, index: true },
    count: { type: Number, default: 0 },
    firstTimestamp: { type: Date, required: true },
    lastTimestamp: { type: Date, required: true },
    samples: [gpsPointSchema],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// ─────────────────────────────────────────────────────────────
// Optimized Database Indexes (TASK 8)
// ─────────────────────────────────────────────────────────────

// Compound unique index for vehicle per hour bucket
telemetryBucketSchema.index({ vehicleId: 1, bucketHour: -1 }, { unique: true });

// Driver telemetry lookup index
telemetryBucketSchema.index({ driverId: 1, bucketHour: -1 });

// Time range queries within sample timestamps
telemetryBucketSchema.index({ vehicleId: 1, 'samples.timestamp': -1 });

// GeoSpatial 2dsphere index for location queries
telemetryBucketSchema.index({ 'samples.location': '2dsphere' });

const TelemetryBucket: Model<ITelemetryBucket> = mongoose.model<ITelemetryBucket>(
  'TelemetryBucket',
  telemetryBucketSchema
);

export default TelemetryBucket;
