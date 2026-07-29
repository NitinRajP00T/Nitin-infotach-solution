import { telemetryRepository } from './telemetry.repository';
import { telemetryWorkerManager } from '../../workers/telemetry.worker';
import { RawGpsPayload, ProcessedTelemetry } from '../../workers/parser.worker';
import { encodeTelemetryToBinary } from '../../utils/binaryEncoder';
import { publishTelemetry } from '../../redis/publisher';

// ─────────────────────────────────────────────────────────────
// Live Broadcast Pipeline Service (TASK 7)
// ─────────────────────────────────────────────────────────────

/**
 * End-to-End Live Telemetry Pipeline:
 * Telemetry API → Worker Thread → MongoDB Bucket → Redis Publish → Redis Subscriber → Socket.io
 */
const processAndRecordTelemetry = async (
  rawPayload: RawGpsPayload,
  driverId?: string | null
): Promise<ProcessedTelemetry> => {
  // 1. Get latest point for distance calculation
  const latest = await telemetryRepository.getLatestVehicleTelemetry(rawPayload.vehicleId);
  if (latest && !rawPayload.previousPoint) {
    rawPayload.previousPoint = {
      latitude: latest.latitude,
      longitude: latest.longitude,
      timestamp: latest.timestamp,
    };
  }

  // 2. Delegate CPU parsing & calculations to Worker Thread (TASK 1)
  const processed = await telemetryWorkerManager.processTelemetry(rawPayload);

  if (!processed.isValid) {
    throw new Error(processed.validationError || 'Invalid GPS payload coordinates');
  }

  // 3. Upsert into MongoDB Hourly Bucket (TASK 2)
  await telemetryRepository.upsertTelemetryPoint(processed, driverId);

  // 4. Encode to Binary Payload (TASK 6)
  const binaryPayload = encodeTelemetryToBinary(processed);

  // 5. Publish to Redis Pub/Sub (TASK 4 & TASK 7)
  // (Redis Subscriber forwards message to Socket.io rooms, controller does NOT emit directly)
  await publishTelemetry(binaryPayload);

  return processed;
};

const processBatchTelemetry = async (
  rawPayloads: RawGpsPayload[]
): Promise<ProcessedTelemetry[]> => {
  const results: ProcessedTelemetry[] = [];
  for (const raw of rawPayloads) {
    const processed = await processAndRecordTelemetry(raw);
    results.push(processed);
  }
  return results;
};

const listTelemetry = async (query: { page?: number; limit?: number } = {}) => {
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
  return latest?.speed ?? 0;
};

const getVehicleDistance = async (vehicleId: string) => {
  const points = await telemetryRepository.getVehicleTelemetry(vehicleId, { limit: 1000 });
  const total = points.reduce((acc, p) => acc + (p.distanceKm || 0), 0);
  return Number(total.toFixed(2));
};

export const telemetryService = {
  processAndRecordTelemetry,
  processBatchTelemetry,
  listTelemetry,
  getLatestTelemetry,
  getVehicleTelemetry,
  getVehicleSpeed,
  getVehicleDistance,
};
