import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type TripStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export interface ITrip extends Document {
  tripNumber?: string;
  title?: string;
  description?: string;
  status: TripStatus;
  driver?: Types.ObjectId | null;
  vehicle?: Types.ObjectId | null;
  startTime?: Date;
  endTime?: Date;
  route?: Array<{
    lat: number;
    lon: number;
    timestamp?: Date;
  }>;
  timeline?: Array<{
    type: string;
    message: string;
    timestamp: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const tripSchema = new Schema<ITrip>(
  {
    tripNumber: { type: String, trim: true, index: true, sparse: true },
    title: { type: String, trim: true },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    driver: { type: Schema.Types.ObjectId, ref: 'Driver', default: null },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', default: null },
    startTime: { type: Date },
    endTime: { type: Date },
    route: [{
      lat: { type: Number, required: true },
      lon: { type: Number, required: true },
      timestamp: { type: Date, default: Date.now },
    }],
    timeline: [{
      type: { type: String, required: true },
      message: { type: String, required: true },
      timestamp: { type: Date, default: Date.now },
    }],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

tripSchema.index({ status: 1 });

const Trip: Model<ITrip> = mongoose.model<ITrip>('Trip', tripSchema);

export default Trip;
