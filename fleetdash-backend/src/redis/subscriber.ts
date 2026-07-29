import { redisSubClient } from '../config/redis';
import { REDIS_CHANNELS } from './channels';
import { getIo, isSocketRunning } from '../socket/socket.server';
import { SOCKET_EVENTS } from '../socket/socket.events';
import { SOCKET_ROOMS } from '../socket/socket.rooms';
import { decodeTelemetryFromBinary } from '../utils/binaryDecoder';

// ─────────────────────────────────────────────────────────────
// Redis Subscriber & Socket.io Bridge
// ─────────────────────────────────────────────────────────────

export const initRedisSubscriber = async (): Promise<void> => {
  try {
    if (!redisSubClient.isOpen) {
      return;
    }

    // Subscribe to all 4 channels
    await redisSubClient.subscribe(
      [
        REDIS_CHANNELS.TELEMETRY,
        REDIS_CHANNELS.ALERTS,
        REDIS_CHANNELS.DRIVERS,
        REDIS_CHANNELS.VEHICLES,
      ],
      (message: string | Buffer, channel: string) => {
        if (!isSocketRunning()) return;
        const io = getIo();

        try {
          switch (channel) {
            case REDIS_CHANNELS.TELEMETRY: {
              // Binary Buffer payload or JSON String payload
              let vehicleId = 'unknown';
              let payloadToEmit: Buffer | string | Record<string, unknown> = message;

              if (Buffer.isBuffer(message)) {
                try {
                  const decoded = decodeTelemetryFromBinary(message);
                  vehicleId = decoded.vehicleId;
                } catch (e) {
                  // Fallback
                }
              } else if (typeof message === 'string') {
                try {
                  const parsed = JSON.parse(message);
                  vehicleId = parsed.vehicleId || 'unknown';
                  payloadToEmit = parsed;
                } catch (e) {
                  payloadToEmit = message;
                }
              }

              // Broadcast ArrayBuffer / Buffer / JSON over Socket.io
              io.to(SOCKET_ROOMS.DASHBOARD).emit(SOCKET_EVENTS.TELEMETRY_UPDATE, payloadToEmit);
              if (vehicleId !== 'unknown') {
                io.to(SOCKET_ROOMS.getVehicleRoom(vehicleId)).emit(
                  SOCKET_EVENTS.TELEMETRY_UPDATE,
                  payloadToEmit
                );
              }
              break;
            }

            case REDIS_CHANNELS.ALERTS: {
              const alertData = typeof message === 'string' ? JSON.parse(message) : message;
              io.to(SOCKET_ROOMS.DASHBOARD).emit(SOCKET_EVENTS.ALERT_NEW, alertData);
              if (alertData.vehicle) {
                const vehicleId = typeof alertData.vehicle === 'object' ? alertData.vehicle._id : alertData.vehicle;
                io.to(SOCKET_ROOMS.getVehicleRoom(String(vehicleId))).emit(SOCKET_EVENTS.ALERT_NEW, alertData);
              }
              break;
            }

            case REDIS_CHANNELS.DRIVERS: {
              const driverData = typeof message === 'string' ? JSON.parse(message) : message;
              io.to(SOCKET_ROOMS.DASHBOARD).emit(SOCKET_EVENTS.DRIVER_UPDATE, driverData);
              break;
            }

            case REDIS_CHANNELS.VEHICLES: {
              const vehicleData = typeof message === 'string' ? JSON.parse(message) : message;
              io.to(SOCKET_ROOMS.DASHBOARD).emit(SOCKET_EVENTS.VEHICLE_UPDATE, vehicleData);
              break;
            }

            default:
              break;
          }
        } catch (err) {
          console.error(`❌  Error bridging Redis channel [${channel}] to Socket.io:`, err);
        }
      }
    );

    console.log('📡  Redis Subscriber listening on channels: telemetry, alerts, drivers, vehicles');
  } catch (error) {
    console.error('❌  Failed to initialize Redis subscriber:', error);
  }
};
