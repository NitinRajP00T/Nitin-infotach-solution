import Vehicle, { IVehicle } from '../../database/models/Vehicle.model';
import { Types } from 'mongoose';

const createVehicle = async (payload: Partial<IVehicle>) => {
  const v = new Vehicle(payload);
  return v.save();
};

const getVehicles = async (filter = {}, options: { skip?: number; limit?: number } = {}) => {
  const q = Vehicle.find(filter as any).sort({ createdAt: -1 });
  if (options.skip) q.skip(options.skip);
  if (options.limit) q.limit(options.limit);
  const results = await q.exec();
  const total = await Vehicle.countDocuments(filter as any);
  return { results, total };
};

const getVehicleById = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) return null;
  return Vehicle.findById(id).exec();
};

const updateVehicle = async (id: string, update: Partial<IVehicle>) => {
  return Vehicle.findByIdAndUpdate(id, update, { new: true }).exec();
};

const deleteVehicle = async (id: string) => {
  return Vehicle.findByIdAndDelete(id).exec();
};

const setStatus = async (id: string, status: string) => {
  return Vehicle.findByIdAndUpdate(id, { status }, { new: true }).exec();
};

const assignDriver = async (id: string, driverId: string | null) => {
  const driverRef = driverId && Types.ObjectId.isValid(driverId) ? driverId : null;
  return Vehicle.findByIdAndUpdate(id, { assignedDriver: driverRef }, { new: true }).exec();
};

const getLocation = async (id: string) => {
  const v = await getVehicleById(id);
  if (!v) return null;
  return v.lastLocation || null;
};

const getHistory = async (_id: string, _opts: { limit?: number } = {}) => {
  // Telemetry/history storage is not implemented project-wide in a consistent model.
  // Return an empty array for now; this can be wired to telemetry collections later.
  return [] as any[];
};

export const vehiclesRepository = {
  createVehicle,
  getVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
  setStatus,
  assignDriver,
  getLocation,
  getHistory,
};
