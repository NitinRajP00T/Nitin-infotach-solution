import app from './app';
import { env } from './config/env';
import { connectDatabase } from './config/database';

// ─────────────────────────────────────────────────────────────
// Graceful Shutdown Handler
// ─────────────────────────────────────────────────────────────

const gracefulShutdown = (signal: string) => {
  return () => {
    console.log(`\n📴  ${signal} received. Shutting down gracefully...`);
    process.exit(0);
  };
};

process.on('SIGTERM', gracefulShutdown('SIGTERM'));
process.on('SIGINT', gracefulShutdown('SIGINT'));

// ─────────────────────────────────────────────────────────────
// Unhandled Errors
// ─────────────────────────────────────────────────────────────

process.on('unhandledRejection', (reason: unknown) => {
  console.error('❌  Unhandled Promise Rejection:', reason);
  process.exit(1);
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

    // 2. Start HTTP server
    const server = app.listen(env.PORT, () => {
      console.log('');
      console.log('🚀  FleetDash Backend Server');
      console.log(`📌  Environment : ${env.NODE_ENV}`);
      console.log(`🌐  Server URL  : http://localhost:${env.PORT}`);
      console.log(`🔌  API Base    : http://localhost:${env.PORT}/api/v1`);
      console.log(`🏥  Health      : http://localhost:${env.PORT}/health`);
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
