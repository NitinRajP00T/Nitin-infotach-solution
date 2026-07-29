import { createClient, RedisClientType } from 'redis';
import { env } from './env';

// ─────────────────────────────────────────────────────────────
// Redis Client Instances (Main/Publisher & Subscriber)
// ─────────────────────────────────────────────────────────────

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const redisClient: RedisClientType = createClient({
  url: redisUrl,
  socket: {
    reconnectStrategy: (retries: number) => {
      if (retries > 10) {
        console.error('❌  Redis: Exceeded max reconnect attempts.');
        return new Error('Redis max retries reached');
      }
      const delay = Math.min(retries * 500, 3000);
      console.log(`🔄  Redis reconnecting in ${delay}ms (Attempt ${retries})...`);
      return delay;
    },
  },
});

export const redisSubClient: RedisClientType = redisClient.duplicate();

let isConnected = false;

// ─────────────────────────────────────────────────────────────
// Event Listeners & Error Handling
// ─────────────────────────────────────────────────────────────

redisClient.on('connect', () => {
  console.log('✅  Redis Main Client connected');
  isConnected = true;
});

redisClient.on('error', (err) => {
  console.error('❌  Redis Main Client Error:', err.message);
  isConnected = false;
});

redisSubClient.on('connect', () => {
  console.log('✅  Redis Subscriber Client connected');
});

redisSubClient.on('error', (err) => {
  console.error('❌  Redis Subscriber Client Error:', err.message);
});

// ─────────────────────────────────────────────────────────────
// Connection Functions
// ─────────────────────────────────────────────────────────────

export const connectRedis = async (): Promise<void> => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }
    if (!redisSubClient.isOpen) {
      await redisSubClient.connect();
    }
  } catch (error) {
    console.error('⚠️  Redis connection failed (will run in offline fallback mode if unavailable):', error);
  }
};

export const disconnectRedis = async (): Promise<void> => {
  try {
    if (redisClient.isOpen) await redisClient.disconnect();
    if (redisSubClient.isOpen) await redisSubClient.disconnect();
    console.log('🔌  Redis disconnected');
  } catch (error) {
    console.error('❌  Error disconnecting Redis:', error);
  }
};

export const isRedisConnected = (): boolean => {
  return isConnected && redisClient.isOpen;
};
