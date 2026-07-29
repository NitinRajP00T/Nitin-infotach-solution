import mongoose, { Document, Model, Schema, Types } from 'mongoose';

// ─────────────────────────────────────────────────────────────
// Enums & Constants
// ─────────────────────────────────────────────────────────────

export type AlertType =
  | 'speeding'
  | 'geofence_breach'
  | 'harsh_braking'
  | 'harsh_acceleration'
  | 'idle_timeout'
  | 'low_fuel'
  | 'maintenance_due'
  | 'engine_fault'
  | 'panic'
  | 'custom';

export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';

export type AlertStatus = 'active' | 'read' | 'resolved';

// ─────────────────────────────────────────────────────────────
// Interface – Document Shape
// ─────────────────────────────────────────────────────────────

export interface IAlert extends Document {
  type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  title: string;
  message: string;
  vehicle?: Types.ObjectId | null;
  driver?: Types.ObjectId | null;
  trip?: Types.ObjectId | null;
  /** Arbitrary extra data (speed value, geofence name, etc.) */
  metadata?: Record<string, unknown>;
  readAt?: Date | null;
  resolvedAt?: Date | null;
  resolvedBy?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

// ─────────────────────────────────────────────────────────────
// Schema
// ─────────────────────────────────────────────────────────────

const alertSchema = new Schema<IAlert>(
  {
    type: {
      type: String,
      enum: [
        'speeding',
        'geofence_breach',
        'harsh_braking',
        'harsh_acceleration',
        'idle_timeout',
        'low_fuel',
        'maintenance_due',
        'engine_fault',
        'panic',
        'custom',
      ],
      required: true,
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: true,
      default: 'medium',
    },
    status: {
      type: String,
      enum: ['active', 'read', 'resolved'],
      default: 'active',
    },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    vehicle: { type: Schema.Types.ObjectId, ref: 'Vehicle', default: null },
    driver: { type: Schema.Types.ObjectId, ref: 'Driver', default: null },
    trip: { type: Schema.Types.ObjectId, ref: 'Trip', default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
    readAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Compound indexes for common query patterns
alertSchema.index({ status: 1, createdAt: -1 });
alertSchema.index({ vehicle: 1, createdAt: -1 });
alertSchema.index({ driver: 1, createdAt: -1 });
alertSchema.index({ type: 1, severity: 1 });

const Alert: Model<IAlert> = mongoose.model<IAlert>('Alert', alertSchema);

export default Alert;
