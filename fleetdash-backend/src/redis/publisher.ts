import { redisClient, isRedisConnected } from '../config/redis';
import { REDIS_CHANNELS, RedisChannel } from './channels';

// ─────────────────────────────────────────────────────────────
// Publisher Functions
// ─────────────────────────────────────────────────────────────

/**
 * Generic helper to publish message (string or Buffer) to a Redis channel.
 */
export const publishMessage = async (
  channel: RedisChannel,
  payload: string | Buffer | Record<string, unknown>
): Promise<number> => {
  if (!isRedisConnected()) {
    return 0; // Graceful skip if Redis is offline
  }

  try {
    let data: string | Buffer;
    if (Buffer.isBuffer(payload)) {
      data = payload;
    } else if (typeof payload === 'string') {
      data = payload;
    } else {
      data = JSON.stringify(payload);
    }

    return await redisClient.publish(channel, data);
  } catch (error) {
    console.error(`❌  Redis Publish Error on channel [${channel}]:`, error);
    return 0;
  }
};

/**
 * Publishes processed telemetry (Buffer binary or JSON object).
 */
export const publishTelemetry = async (payload: Buffer | Record<string, unknown>): Promise<number> => {
  return publishMessage(REDIS_CHANNELS.TELEMETRY, payload);
};

/**
 * Publishes new alert notification.
 */
export const publishAlert = async (alert: Record<string, unknown>): Promise<number> => {
  return publishMessage(REDIS_CHANNELS.ALERTS, alert);
};

/**
 * Publishes driver update notification.
 */
export const publishDriverUpdate = async (driverUpdate: Record<string, unknown>): Promise<number> => {
  return publishMessage(REDIS_CHANNELS.DRIVERS, driverUpdate);
};

/**
 * Publishes vehicle status update notification.
 */
export const publishVehicleUpdate = async (vehicleUpdate: Record<string, unknown>): Promise<number> => {
  return publishMessage(REDIS_CHANNELS.VEHICLES, vehicleUpdate);
};
