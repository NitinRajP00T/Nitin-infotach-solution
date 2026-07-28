import { tripsRepository } from './trips.repository';

const createTrip = async (payload: any) => {
  return tripsRepository.createTrip(payload);
};

const listTrips = async (query: { page?: number; limit?: number } = {}) => {
  const page = query.page && query.page > 0 ? query.page : 1;
  const limit = query.limit && query.limit > 0 ? query.limit : 20;
  const skip = (page - 1) * limit;

  return tripsRepository.getTrips({}, { skip, limit });
};

const getTrip = async (id: string) => {
  return tripsRepository.getTripById(id);
};

const updateTrip = async (id: string, update: any) => {
  return tripsRepository.updateTrip(id, update);
};

const removeTrip = async (id: string) => {
  return tripsRepository.deleteTrip(id);
};

const changeStatus = async (id: string, status: string) => {
  return tripsRepository.setStatus(id, status);
};

const assignDriver = async (id: string, driverId: string | null) => {
  return tripsRepository.assignDriver(id, driverId);
};

const assignVehicle = async (id: string, vehicleId: string | null) => {
  return tripsRepository.assignVehicle(id, vehicleId);
};

const getTimeline = async (id: string) => {
  return tripsRepository.getTimeline(id);
};

const getRoute = async (id: string) => {
  return tripsRepository.getRoute(id);
};

export const tripsService = {
  createTrip,
  listTrips,
  getTrip,
  updateTrip,
  removeTrip,
  changeStatus,
  assignDriver,
  assignVehicle,
  getTimeline,
  getRoute,
};
