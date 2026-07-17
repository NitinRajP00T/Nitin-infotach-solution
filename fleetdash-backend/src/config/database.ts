import mongoose from 'mongoose';
import { env } from './env';

/**
 * Connects to MongoDB using the URI from environment variables.
 * Retries on failure are handled by Mongoose's built-in reconnect logic.
 */
export const connectDatabase = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      // Recommended options for Mongoose 7+
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(`✅  MongoDB connected: ${mongoose.connection.host}`);

    // Connection event listeners
    mongoose.connection.on('error', (err) => {
      console.error('❌  MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️   MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄  MongoDB reconnected');
    });
  } catch (error) {
    console.error('❌  Failed to connect to MongoDB:', error);
    process.exit(1);
  }
};

/**
 * Gracefully closes the MongoDB connection.
 */
export const disconnectDatabase = async (): Promise<void> => {
  await mongoose.connection.close();
  console.log('🔌  MongoDB connection closed');
};
