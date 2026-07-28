import mongoose, { Document, Model, Schema } from 'mongoose';

export interface ITelemetryBucket extends Document {
  vehicleId: string;
  latitude: number;
  longitude: number;
  speed?: number;
  heading?: number;
  altitude?: number;
  timestamp: Date;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const telemetryBucketSchema = new Schema<ITelemetryBucket>(
  {
    vehicleId: { type: String, required: true, index: true, trim: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    speed: { type: Number, default: 0 },
    heading: { type: Number },
    altitude: { type: Number },
    timestamp: { type: Date, default: Date.now, index: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

telemetryBucketSchema.index({ vehicleId: 1, timestamp: -1 });

const TelemetryBucket: Model<ITelemetryBucket> = mongoose.model<ITelemetryBucket>('TelemetryBucket', telemetryBucketSchema);

export default TelemetryBucket;
