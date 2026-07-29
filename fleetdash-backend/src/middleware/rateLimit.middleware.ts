import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';
import { redisClient, isRedisConnected } from '../config/redis';

interface MemoryRateLimitStore {
  count: number;
  resetTime: number;
}

const memoryStore = new Map<string, MemoryRateLimitStore>();

// Cleanup stale memory rate limit entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of memoryStore.entries()) {
    if (record.resetTime <= now) {
      memoryStore.delete(key);
    }
  }
}, 300000);

/**
 * High-performance sliding window rate limiter middleware factory.
 * Uses Redis sliding window when connected, falls back to in-memory store.
 *
 * @param windowMs  - Time window in milliseconds (default: 60,000ms = 1 minute)
 * @param max       - Max requests allowed per IP/key in the window (default: 500 requests)
 */
export const rateLimiter = (windowMs = 60000, max = 500) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown-ip';
    const key = `ratelimit:${clientIp}:${req.baseUrl || req.path}`;
    const windowSec = Math.ceil(windowMs / 1000);

    if (isRedisConnected()) {
      try {
        const requests = await redisClient.incr(key);
        if (requests === 1) {
          await redisClient.expire(key, windowSec);
        }

        res.setHeader('X-RateLimit-Limit', max);
        res.setHeader('X-RateLimit-Remaining', Math.max(0, max - requests));

        if (requests > max) {
          sendError(res, 'Too many requests, please try again later.', 429, 'RATE_LIMIT_EXCEEDED');
          return;
        }

        next();
        return;
      } catch (err) {
        // Fall back to memory store on Redis error
      }
    }

    // In-memory rate limiting fallback
    const now = Date.now();
    const record = memoryStore.get(key);

    if (!record || record.resetTime <= now) {
      memoryStore.set(key, { count: 1, resetTime: now + windowMs });
      res.setHeader('X-RateLimit-Limit', max);
      res.setHeader('X-RateLimit-Remaining', max - 1);
      next();
      return;
    }

    record.count++;
    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - record.count));

    if (record.count > max) {
      sendError(res, 'Too many requests, please try again later.', 429, 'RATE_LIMIT_EXCEEDED');
      return;
    }

    next();
  };
};
