import { parentPort, isMainThread, workerData } from 'worker_threads';

// ─────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────

export interface RawGpsPayload {
  vehicleId: string;
  latitude: number;
  longitude: number;
  speed?: number;
  heading?: number;
  altitude?: number;
  timestamp?: string | number | Date;
  metadata?: Record<string, unknown>;
  previousPoint?: {
    latitude: number;
    longitude: number;
    timestamp?: string | number | Date;
  };
}

export interface ProcessedTelemetry {
  vehicleId: string;
  latitude: number;
  longitude: number;
  speed: number; // km/h
  heading: number; // degrees 0-360
  altitude: number;
  distanceKm: number; // calculated delta from previous point
  timestamp: Date;
  metadata: Record<string, unknown>;
  isValid: boolean;
  validationError?: string;
}

// ─────────────────────────────────────────────────────────────
// Calculation Utilities (Pure CPU functions)
// ─────────────────────────────────────────────────────────────

/**
 * Validates latitude and longitude ranges.
 */
export const validateCoordinates = (lat: number, lon: number): { valid: boolean; error?: string } => {
  if (typeof lat !== 'number' || isNaN(lat) || lat < -90 || lat > 90) {
    return { valid: false, error: `Invalid latitude: ${lat}. Must be between -90 and 90.` };
  }
  if (typeof lon !== 'number' || isNaN(lon) || lon < -180 || lon > 180) {
    return { valid: false, error: `Invalid longitude: ${lon}. Must be between -180 and 180.` };
  }
  return { valid: true };
};

/**
 * Calculates distance between two GPS points using the Haversine formula (in Km).
 */
export const calculateHaversineDistanceKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const toRad = (angle: number) => (angle * Math.PI) / 180;
  const R = 6371; // Earth radius in km

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(4));
};

/**
 * Calculates heading / bearing angle in degrees (0 to 360) from point A to point B.
 */
export const calculateHeadingDegrees = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const toRad = (angle: number) => (angle * Math.PI) / 180;
  const toDeg = (angle: number) => (angle * 180) / Math.PI;

  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lon2 - lon1);

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  const θ = Math.atan2(y, x);
  const bearing = (toDeg(θ) + 360) % 360;

  return Number(bearing.toFixed(2));
};

/**
 * Main telemetry parsing and processing logic.
 */
export const parseAndProcessTelemetry = (raw: RawGpsPayload): ProcessedTelemetry => {
  const coordCheck = validateCoordinates(raw.latitude, raw.longitude);
  if (!coordCheck.valid) {
    return {
      vehicleId: raw.vehicleId || 'unknown',
      latitude: raw.latitude,
      longitude: raw.longitude,
      speed: 0,
      heading: 0,
      altitude: raw.altitude || 0,
      distanceKm: 0,
      timestamp: raw.timestamp ? new Date(raw.timestamp) : new Date(),
      metadata: raw.metadata || {},
      isValid: false,
      validationError: coordCheck.error,
    };
  }

  const timestamp = raw.timestamp ? new Date(raw.timestamp) : new Date();
  let distanceKm = 0;
  let heading = raw.heading || 0;
  let speed = raw.speed || 0;

  if (raw.previousPoint) {
    const prevLat = raw.previousPoint.latitude;
    const prevLon = raw.previousPoint.longitude;

    distanceKm = calculateHaversineDistanceKm(prevLat, prevLon, raw.latitude, raw.longitude);

    if (!raw.heading && (prevLat !== raw.latitude || prevLon !== raw.longitude)) {
      heading = calculateHeadingDegrees(prevLat, prevLon, raw.latitude, raw.longitude);
    }

    if (!raw.speed && raw.previousPoint.timestamp) {
      const prevTime = new Date(raw.previousPoint.timestamp).getTime();
      const currTime = timestamp.getTime();
      const timeDiffHours = (currTime - prevTime) / (1000 * 60 * 60);

      if (timeDiffHours > 0) {
        speed = Number((distanceKm / timeDiffHours).toFixed(2));
      }
    }
  }

  return {
    vehicleId: raw.vehicleId,
    latitude: raw.latitude,
    longitude: raw.longitude,
    speed: Math.max(0, speed),
    heading,
    altitude: raw.altitude || 0,
    distanceKm,
    timestamp,
    metadata: raw.metadata || {},
    isValid: true,
  };
};

// ─────────────────────────────────────────────────────────────
// Worker Thread Event Listener
// ─────────────────────────────────────────────────────────────

if (!isMainThread && parentPort) {
  parentPort.on('message', (payload: RawGpsPayload) => {
    try {
      const result = parseAndProcessTelemetry(payload);
      parentPort?.postMessage({ success: true, data: result });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      parentPort?.postMessage({ success: false, error: msg });
    }
  });
}
