import { redisClient, isRedisConnected } from '../config/redis';

// ─────────────────────────────────────────────────────────────
// Redis Caching Utility
// ─────────────────────────────────────────────────────────────

/**
 * Retrieves cached data by key.
 */
export const getCache = async <T>(key: string): Promise<T | null> => {
  if (!isRedisConnected()) return null;
  try {
    const data = await redisClient.get(key);
    if (!data) return null;
    return JSON.parse(data) as T;
  } catch (error) {
    console.error(`⚠️  Cache read error for key [${key}]:`, error);
    return null;
  }
};

/**
 * Sets value in Redis cache with an optional expiration time in seconds (default 300s / 5m).
 */
export const setCache = async <T>(
  key: string,
  value: T,
  ttlSeconds = 300
): Promise<void> => {
  if (!isRedisConnected()) return;
  try {
    const data = JSON.stringify(value);
    await redisClient.set(key, data, { EX: ttlSeconds });
  } catch (error) {
    console.error(`⚠️  Cache write error for key [${key}]:`, error);
  }
};

/**
 * Deletes key from Redis cache.
 */
export const delCache = async (key: string): Promise<void> => {
  if (!isRedisConnected()) return;
  try {
    await redisClient.del(key);
  } catch (error) {
    console.error(`⚠️  Cache delete error for key [${key}]:`, error);
  }
};
