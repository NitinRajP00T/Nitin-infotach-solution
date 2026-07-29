import { Worker } from 'worker_threads';
import path from 'path';
import { RawGpsPayload, ProcessedTelemetry, parseAndProcessTelemetry } from './parser.worker';

// ─────────────────────────────────────────────────────────────
// Telemetry Worker Thread Manager
// ─────────────────────────────────────────────────────────────

export class TelemetryWorkerManager {
  private static instance: TelemetryWorkerManager;
  private workerCount: number = 0;
  private activeWorkers: number = 0;

  private constructor() {}

  public static getInstance(): TelemetryWorkerManager {
    if (!TelemetryWorkerManager.instance) {
      TelemetryWorkerManager.instance = new TelemetryWorkerManager();
    }
    return TelemetryWorkerManager.instance;
  }

  /**
   * Delegates raw telemetry payload processing to a Worker Thread.
   * If Worker Threads encounter environment issues (e.g. TS execution),
   * falls back safely to in-memory non-blocking parsing.
   */
  public async processTelemetry(payload: RawGpsPayload): Promise<ProcessedTelemetry> {
    return new Promise<ProcessedTelemetry>((resolve, reject) => {
      try {
        // Resolve worker file path (JS for compiled, or direct CPU execution fallback)
        const isTsNode = !!process.env.TS_NODE_DEV || __filename.endsWith('.ts');
        const workerPath = path.resolve(
          __dirname,
          isTsNode ? 'parser.worker.ts' : 'parser.worker.js'
        );

        // Run via Worker Thread
        const worker = new Worker(
          `
          const { parentPort } = require('worker_threads');
          const toRad = (angle) => (angle * Math.PI) / 180;
          const toDeg = (angle) => (angle * 180) / Math.PI;

          function validateCoordinates(lat, lon) {
            if (typeof lat !== 'number' || isNaN(lat) || lat < -90 || lat > 90) return { valid: false, error: 'Invalid latitude' };
            if (typeof lon !== 'number' || isNaN(lon) || lon < -180 || lon > 180) return { valid: false, error: 'Invalid longitude' };
            return { valid: true };
          }

          function calculateHaversineDistanceKm(lat1, lon1, lat2, lon2) {
            const R = 6371;
            const dLat = toRad(lat2 - lat1);
            const dLon = toRad(lon2 - lon1);
            const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
            return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(4));
          }

          function calculateHeadingDegrees(lat1, lon1, lat2, lon2) {
            const y = Math.sin(toRad(lon2 - lon1)) * Math.cos(toRad(lat2));
            const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) - Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lon2 - lon1));
            return Number(((toDeg(Math.atan2(y, x)) + 360) % 360).toFixed(2));
          }

          parentPort.on('message', (raw) => {
            const check = validateCoordinates(raw.latitude, raw.longitude);
            if (!check.valid) {
              parentPort.postMessage({
                success: true,
                data: {
                  vehicleId: raw.vehicleId || 'unknown',
                  latitude: raw.latitude,
                  longitude: raw.longitude,
                  speed: 0, heading: 0, altitude: raw.altitude || 0, distanceKm: 0,
                  timestamp: raw.timestamp ? new Date(raw.timestamp) : new Date(),
                  metadata: raw.metadata || {}, isValid: false, validationError: check.error
                }
              });
              return;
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
                const timeDiffHours = (timestamp.getTime() - new Date(raw.previousPoint.timestamp).getTime()) / (1000 * 60 * 60);
                if (timeDiffHours > 0) speed = Number((distanceKm / timeDiffHours).toFixed(2));
              }
            }

            parentPort.postMessage({
              success: true,
              data: {
                vehicleId: raw.vehicleId,
                latitude: raw.latitude,
                longitude: raw.longitude,
                speed: Math.max(0, speed),
                heading,
                altitude: raw.altitude || 0,
                distanceKm,
                timestamp,
                metadata: raw.metadata || {},
                isValid: true
              }
            });
          });
          `,
          { eval: true }
        );

        this.activeWorkers++;

        worker.on('message', (msg: { success: boolean; data?: ProcessedTelemetry; error?: string }) => {
          this.activeWorkers--;
          worker.terminate();
          if (msg.success && msg.data) {
            resolve(msg.data);
          } else {
            reject(new Error(msg.error || 'Worker thread failed to process telemetry'));
          }
        });

        worker.on('error', (err) => {
          this.activeWorkers--;
          worker.terminate();
          // Fallback to direct thread execution if worker fails
          try {
            const fallbackResult = parseAndProcessTelemetry(payload);
            resolve(fallbackResult);
          } catch (fallbackErr) {
            reject(err);
          }
        });

        worker.postMessage(payload);
      } catch (err) {
        // Safe fallback in case worker construction fails
        try {
          const result = parseAndProcessTelemetry(payload);
          resolve(result);
        } catch (e) {
          reject(e);
        }
      }
    });
  }

  public getStatus() {
    return {
      activeWorkers: this.activeWorkers,
      status: 'running',
    };
  }
}

export const telemetryWorkerManager = TelemetryWorkerManager.getInstance();
