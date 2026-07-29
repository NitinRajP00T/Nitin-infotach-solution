import { Server as HttpServer } from 'http';
import { Server, ServerOptions } from 'socket.io';
import { env } from '../config/env';
import { registerSocketHandlers } from './socket.handlers';

let ioInstance: Server | null = null;

// ─────────────────────────────────────────────────────────────
// Socket.io Server Singleton
// ─────────────────────────────────────────────────────────────

export const initSocketServer = (httpServer: HttpServer): Server => {
  const options: Partial<ServerOptions> = {
    cors: {
      origin: env.CLIENT_URL || '*',
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 20000,
    pingInterval: 10000,
  };

  ioInstance = new Server(httpServer, options);

  ioInstance.on('connection', (socket) => {
    registerSocketHandlers(ioInstance!, socket);
  });

  console.log('⚡  Socket.io Server initialized');
  return ioInstance;
};

export const getIo = (): Server => {
  if (!ioInstance) {
    throw new Error('Socket.io instance has not been initialized yet!');
  }
  return ioInstance;
};

export const isSocketRunning = (): boolean => {
  return ioInstance !== null;
};
