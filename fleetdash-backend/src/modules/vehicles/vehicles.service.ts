import { vehiclesRepository } from './vehicles.repository';

const createVehicle = async (payload: any) => {
  return vehiclesRepository.createVehicle(payload);
};

const listVehicles = async (query: { page?: number; limit?: number } = {}) => {
  const page = query.page && query.page > 0 ? query.page : 1;
  const limit = query.limit && query.limit > 0 ? query.limit : 20;
  const skip = (page - 1) * limit;

  return vehiclesRepository.getVehicles({}, { skip, limit });
};

const getVehicle = async (id: string) => {
  return vehiclesRepository.getVehicleById(id);
};

const updateVehicle = async (id: string, update: any) => {
  return vehiclesRepository.updateVehicle(id, update);
};

const removeVehicle = async (id: string) => {
  return vehiclesRepository.deleteVehicle(id);
};

const changeStatus = async (id: string, status: string) => {
  return vehiclesRepository.setStatus(id, status);
};

const assignDriver = async (id: string, driverId: string | null) => {
  return vehiclesRepository.assignDriver(id, driverId);
};

const getLocation = async (id: string) => {
  return vehiclesRepository.getLocation(id);
};

const getHistory = async (id: string, opts: { limit?: number } = {}) => {
  return vehiclesRepository.getHistory(id, opts);
};

export const vehiclesService = {
  createVehicle,
  listVehicles,
  getVehicle,
  updateVehicle,
  removeVehicle,
  changeStatus,
  assignDriver,
  getLocation,
  getHistory,
};
