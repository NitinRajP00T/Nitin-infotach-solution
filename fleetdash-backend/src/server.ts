import http from 'http';
import app from './app';
import { env } from './config/env';
import { connectDatabase } from './config/database';
import { connectRedis, disconnectRedis } from './config/redis';
import { initSocketServer } from './socket/socket.server';
import { initRedisSubscriber } from './redis/subscriber';

// Create HTTP Server for Express & Socket.io integration
const server = http.createServer(app);

// ─────────────────────────────────────────────────────────────
// Graceful Shutdown Handler
// ─────────────────────────────────────────────────────────────

const gracefulShutdown = (signal: string) => {
  return async () => {
    console.log(`\n📴  ${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectRedis();
      console.log('🛑  HTTP Server & background connections closed.');
      process.exit(0);
    });
  };
};

process.on('SIGTERM', gracefulShutdown('SIGTERM'));
process.on('SIGINT', gracefulShutdown('SIGINT'));

// ─────────────────────────────────────────────────────────────
// Unhandled Errors
// ─────────────────────────────────────────────────────────────

process.on('unhandledRejection', (reason: unknown) => {
  console.error('❌  Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (error: Error) => {
  console.error('❌  Uncaught Exception:', error);
  process.exit(1);
});

// ─────────────────────────────────────────────────────────────
// Bootstrap Server
// ─────────────────────────────────────────────────────────────

const bootstrap = async (): Promise<void> => {
  try {
    // 1. Connect to MongoDB
    await connectDatabase();

    // 2. Connect to Redis (Publisher & Subscriber)
    await connectRedis();

    // 3. Initialize Socket.io Server
    initSocketServer(server);

    // 4. Initialize Redis Subscriber Bridge to Socket.io
    await initRedisSubscriber();

    // 5. Start HTTP server
    server.listen(env.PORT, () => {
      console.log('');
      console.log('🚀  FleetDash Backend Server (Week 2 Architecture Ready)');
      console.log(`📌  Environment     : ${env.NODE_ENV}`);
      console.log(`🌐  Server URL      : http://localhost:${env.PORT}`);
      console.log(`🔌  API Base        : http://localhost:${env.PORT}/api/v1`);
      console.log(`🏥  Health Check    : http://localhost:${env.PORT}/health`);
      console.log('⚡  Socket.io       : Enabled');
      console.log('📦  Redis Pub/Sub   : Active');
      console.log('🧵  Worker Threads  : Ready');
      console.log('');
    });

    server.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`❌  Port ${env.PORT} is already in use`);
      } else {
        console.error('❌  Server error:', error);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error('❌  Failed to start server:', error);
    process.exit(1);
  }
};

bootstrap();
