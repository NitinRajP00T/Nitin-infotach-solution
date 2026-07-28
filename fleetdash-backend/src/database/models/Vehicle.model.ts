import mongoose, { Document, Model, Schema, Types } from 'mongoose';

export type VehicleStatus = 'active' | 'inactive' | 'maintenance';

export interface IVehicle extends Document {
  vin?: string;
  make?: string;
  vehicleModel?: string;
  year?: number;
  licensePlate?: string;
  status: VehicleStatus;
  assignedDriver?: Types.ObjectId | null;
  lastLocation?: {
    lat: number;
    lon: number;
    timestamp: Date;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

const vehicleSchema = new Schema<IVehicle>(
  {
    vin: { type: String, trim: true, index: true, sparse: true },
    make: { type: String, trim: true },
    vehicleModel: { type: String, trim: true },
    year: { type: Number },
    licensePlate: { type: String, trim: true, index: true, sparse: true },
    status: {
      type: String,
      enum: ['active', 'inactive', 'maintenance'],
      default: 'active',
    },
    assignedDriver: { type: Schema.Types.ObjectId, ref: 'Driver', default: null },
    lastLocation: {
      lat: { type: Number },
      lon: { type: Number },
      timestamp: { type: Date },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

vehicleSchema.index({ status: 1 });

const Vehicle: Model<IVehicle> = mongoose.model<IVehicle>('Vehicle', vehicleSchema);

export default Vehicle;
