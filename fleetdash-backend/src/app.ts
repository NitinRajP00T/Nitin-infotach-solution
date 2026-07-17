import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import { env } from './config/env';
import apiRouter from './routes/index';
import { errorMiddleware } from './middleware/error.middleware';

// ─────────────────────────────────────────────────────────────
// Initialize Express Application
// ─────────────────────────────────────────────────────────────

const app: Application = express();

// ─────────────────────────────────────────────────────────────
// Security Middlewares
// ─────────────────────────────────────────────────────────────

// Set security-related HTTP headers
app.use(helmet());

// Enable Cross-Origin Resource Sharing
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─────────────────────────────────────────────────────────────
// Request Parsing Middlewares
// ─────────────────────────────────────────────────────────────

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ─────────────────────────────────────────────────────────────
// Logging Middleware (skip in test environment)
// ─────────────────────────────────────────────────────────────

if (env.NODE_ENV !== 'test') {
  app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// ─────────────────────────────────────────────────────────────
// Health Check Endpoint
// ─────────────────────────────────────────────────────────────

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'FleetDash API is running',
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─────────────────────────────────────────────────────────────
// API Routes
// ─────────────────────────────────────────────────────────────

app.use('/api/v1', apiRouter);

// ─────────────────────────────────────────────────────────────
// 404 Handler — catch unmatched routes
// ─────────────────────────────────────────────────────────────

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    statusCode: 404,
  });
});

// ─────────────────────────────────────────────────────────────
// Global Error Handler (must be last middleware)
// ─────────────────────────────────────────────────────────────

app.use(errorMiddleware);

export default app;
