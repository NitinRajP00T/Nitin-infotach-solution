import { Types } from 'mongoose';
import Alert, { IAlert } from '../../database/models/Alert.model';
import { ListAlertsQuery, CreateAlertBody } from './alerts.types';

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

/** Build a Mongoose filter from list-query params */
const buildFilter = (q: ListAlertsQuery) => {
  const filter: Record<string, unknown> = {};
  if (q.status) filter.status = q.status;
  if (q.type) filter.type = q.type;
  if (q.severity) filter.severity = q.severity;
  if (q.vehicle && Types.ObjectId.isValid(q.vehicle)) filter.vehicle = q.vehicle;
  if (q.driver && Types.ObjectId.isValid(q.driver)) filter.driver = q.driver;
  return filter;
};

/** Coerce optional ObjectId reference strings */
const toRef = (id?: string) =>
  id && Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : null;

// ─────────────────────────────────────────────────────────────
// Repository Functions
// ─────────────────────────────────────────────────────────────

const getAlerts = async (
  query: ListAlertsQuery
): Promise<{ results: IAlert[]; total: number }> => {
  const page = query.page && query.page > 0 ? query.page : 1;
  const limit = query.limit && query.limit > 0 ? query.limit : 20;
  const skip = (page - 1) * limit;

  const filter = buildFilter(query);

  const [results, total] = await Promise.all([
    Alert.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('vehicle', 'vin licensePlate make')
      .populate('driver', 'name email')
      .exec(),
    Alert.countDocuments(filter),
  ]);

  return { results, total };
};

const getAlertById = async (id: string): Promise<IAlert | null> => {
  if (!Types.ObjectId.isValid(id)) return null;
  return Alert.findById(id)
    .populate('vehicle', 'vin licensePlate make')
    .populate('driver', 'name email')
    .exec();
};

const createAlert = async (payload: CreateAlertBody): Promise<IAlert> => {
  const alert = new Alert({
    type: payload.type,
    severity: payload.severity ?? 'medium',
    title: payload.title,
    message: payload.message,
    vehicle: toRef(payload.vehicle),
    driver: toRef(payload.driver),
    trip: toRef(payload.trip),
    metadata: payload.metadata ?? {},
  });
  return alert.save();
};

const markAsRead = async (id: string): Promise<IAlert | null> => {
  if (!Types.ObjectId.isValid(id)) return null;
  return Alert.findByIdAndUpdate(
    id,
    { status: 'read', readAt: new Date() },
    { new: true }
  ).exec();
};

const markAsResolved = async (
  id: string,
  resolvedById: string
): Promise<IAlert | null> => {
  if (!Types.ObjectId.isValid(id)) return null;
  const resolvedBy = Types.ObjectId.isValid(resolvedById)
    ? new Types.ObjectId(resolvedById)
    : null;
  return Alert.findByIdAndUpdate(
    id,
    { status: 'resolved', resolvedAt: new Date(), resolvedBy },
    { new: true }
  ).exec();
};

const deleteAlert = async (id: string): Promise<IAlert | null> => {
  if (!Types.ObjectId.isValid(id)) return null;
  return Alert.findByIdAndDelete(id).exec();
};

// ─────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────

export const alertsRepository = {
  getAlerts,
  getAlertById,
  createAlert,
  markAsRead,
  markAsResolved,
  deleteAlert,
};
