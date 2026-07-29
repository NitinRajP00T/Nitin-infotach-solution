import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';

import { env } from './config/env';
import apiRouter from './routes/index';
import { errorMiddleware } from './middleware/error.middleware';
import { rateLimiter } from './middleware/rateLimit.middleware';
import { isRedisConnected } from './config/redis';
import { isSocketRunning } from './socket/socket.server';
import { telemetryWorkerManager } from './workers/telemetry.worker';

// ─────────────────────────────────────────────────────────────
// Initialize Express Application
// ─────────────────────────────────────────────────────────────

const app: Application = express();

// Disable x-powered-by header
app.disable('x-powered-by');

// ─────────────────────────────────────────────────────────────
// Security & Performance Middlewares (TASK 9)
// ─────────────────────────────────────────────────────────────

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL || '*',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Global API rate limiting
app.use(rateLimiter(60000, 1000));

// ─────────────────────────────────────────────────────────────
// Request Parsing Middlewares
// ─────────────────────────────────────────────────────────────

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ─────────────────────────────────────────────────────────────
// Logging Middleware
// ─────────────────────────────────────────────────────────────

if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ─────────────────────────────────────────────────────────────
// Health Monitoring Endpoint (TASK 10)
// ─────────────────────────────────────────────────────────────

app.get('/health', (_req: Request, res: Response) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  const redisStatus = isRedisConnected() ? 'connected' : 'disconnected';
  const socketStatus = isSocketRunning() ? 'connected' : 'disconnected';
  const workerStatus = telemetryWorkerManager.getStatus().status;

  const isHealthy = mongoStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'OK' : 'DEGRADED',
    mongodb: mongoStatus,
    redis: redisStatus,
    workerThreads: workerStatus,
    socket: socketStatus,
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────────────────────
// API Routes
// ─────────────────────────────────────────────────────────────

app.use('/api/v1', apiRouter);

// ─────────────────────────────────────────────────────────────
// 404 Handler
// ─────────────────────────────────────────────────────────────

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    statusCode: 404,
  });
});

// ─────────────────────────────────────────────────────────────
// Global Error Handler
// ─────────────────────────────────────────────────────────────

app.use(errorMiddleware);

export default app;
