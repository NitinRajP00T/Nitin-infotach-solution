import { telemetryRepository } from './telemetry.repository';
import { TelemetryPayload, TelemetryQuery } from './telemetry.types';

const createTelemetry = async (payload: TelemetryPayload) => {
  return telemetryRepository.createTelemetry(payload as any);
};

const createTelemetryBatch = async (payloads: TelemetryPayload[]) => {
  return telemetryRepository.createTelemetryBatch(payloads as any);
};

const listTelemetry = async (query: TelemetryQuery = {}) => {
  return telemetryRepository.getTelemetry(query);
};

const getLatestTelemetry = async (vehicleId: string) => {
  return telemetryRepository.getLatestVehicleTelemetry(vehicleId);
};

const getVehicleTelemetry = async (vehicleId: string, limit = 100) => {
  return telemetryRepository.getVehicleTelemetry(vehicleId, { limit });
};

const getVehicleSpeed = async (vehicleId: string) => {
  const latest = await telemetryRepository.getLatestVehicleTelemetry(vehicleId);
  return latest?.speed ?? null;
};

const getVehicleDistance = async (vehicleId: string) => {
  const history = await telemetryRepository.getVehicleTelemetry(vehicleId, { limit: 1000 });
  return calculateDistanceKm(history as Array<{ latitude: number; longitude: number; timestamp?: Date }>);
};

export const calculateDistanceKm = (
  points: Array<{ latitude: number; longitude: number; timestamp?: Date }>
): number => {
  if (points.length < 2) return 0;

  const sortedPoints = [...points].sort((a, b) => {
    const aTime = a.timestamp ? new Date(a.timestamp).getTime() : 0;
    const bTime = b.timestamp ? new Date(b.timestamp).getTime() : 0;
    return aTime - bTime;
  });

  const toRadians = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;

  let distance = 0;

  for (let index = 1; index < sortedPoints.length; index += 1) {
    const previous = sortedPoints[index - 1];
    const current = sortedPoints[index];

    const lat1 = toRadians(previous.latitude);
    const lon1 = toRadians(previous.longitude);
    const lat2 = toRadians(current.latitude);
    const lon2 = toRadians(current.longitude);

    const deltaLat = lat2 - lat1;
    const deltaLon = lon2 - lon1;

    const a =
      Math.sin(deltaLat / 2) ** 2 +
      Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    distance += earthRadiusKm * c;
  }

  return Number(distance.toFixed(2));
};

export const telemetryService = {
  createTelemetry,
  createTelemetryBatch,
  listTelemetry,
  getLatestTelemetry,
  getVehicleTelemetry,
  getVehicleSpeed,
  getVehicleDistance,
};
