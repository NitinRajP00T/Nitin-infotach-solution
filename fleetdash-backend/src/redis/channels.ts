// ─────────────────────────────────────────────────────────────
// Redis Pub/Sub Channel Definitions
// ─────────────────────────────────────────────────────────────

export const REDIS_CHANNELS = {
  TELEMETRY: 'telemetry',
  ALERTS: 'alerts',
  DRIVERS: 'drivers',
  VEHICLES: 'vehicles',
} as const;

export type RedisChannel = (typeof REDIS_CHANNELS)[keyof typeof REDIS_CHANNELS];
