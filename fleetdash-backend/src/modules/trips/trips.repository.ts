import Trip, { ITrip } from '../../database/models/Trip.model';
import { Types } from 'mongoose';

const createTrip = async (payload: Partial<ITrip> & { driverId?: string; vehicleId?: string }) => {
  const { driverId, vehicleId, ...rest } = payload;
  const data: Partial<ITrip> = { ...rest };
  if (driverId && Types.ObjectId.isValid(driverId)) {
    (data as any).driver = driverId;
  }
  if (vehicleId && Types.ObjectId.isValid(vehicleId)) {
    (data as any).vehicle = vehicleId;
  }
  const trip = new Trip(data);
  return trip.save();
};

const getTrips = async (filter = {}, options: { skip?: number; limit?: number } = {}) => {
  const q = Trip.find(filter as any).sort({ createdAt: -1 });
  if (options.skip) q.skip(options.skip);
  if (options.limit) q.limit(options.limit);
  const results = await q.exec();
  const total = await Trip.countDocuments(filter as any);
  return { results, total };
};

const getTripById = async (id: string) => {
  if (!Types.ObjectId.isValid(id)) return null;
  return Trip.findById(id).exec();
};

const updateTrip = async (id: string, update: Partial<ITrip> & { driverId?: string; vehicleId?: string }) => {
  const { driverId, vehicleId, ...rest } = update;
  const data: Partial<ITrip> = { ...rest };
  if (driverId !== undefined) {
    (data as any).driver = driverId && Types.ObjectId.isValid(driverId) ? driverId : null;
  }
  if (vehicleId !== undefined) {
    (data as any).vehicle = vehicleId && Types.ObjectId.isValid(vehicleId) ? vehicleId : null;
  }
  return Trip.findByIdAndUpdate(id, data, { new: true }).exec();
};

const deleteTrip = async (id: string) => {
  return Trip.findByIdAndDelete(id).exec();
};

const setStatus = async (id: string, status: string) => {
  return Trip.findByIdAndUpdate(id, { status }, { new: true }).exec();
};

const assignDriver = async (id: string, driverId: string | null) => {
  return Trip.findByIdAndUpdate(id, { driver: driverId && Types.ObjectId.isValid(driverId) ? driverId : null }, { new: true }).exec();
};

const assignVehicle = async (id: string, vehicleId: string | null) => {
  return Trip.findByIdAndUpdate(id, { vehicle: vehicleId && Types.ObjectId.isValid(vehicleId) ? vehicleId : null }, { new: true }).exec();
};

const getTimeline = async (id: string) => {
  const trip = await getTripById(id);
  return trip?.timeline || [];
};

const getRoute = async (id: string) => {
  const trip = await getTripById(id);
  return trip?.route || [];
};

export const tripsRepository = {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  setStatus,
  assignDriver,
  assignVehicle,
  getTimeline,
  getRoute,
};
