import { Socket, Server } from 'socket.io';
import { SOCKET_EVENTS } from './socket.events';
import { SOCKET_ROOMS } from './socket.rooms';

// ─────────────────────────────────────────────────────────────
// Connection & Room Handlers
// ─────────────────────────────────────────────────────────────

export const registerSocketHandlers = (io: Server, socket: Socket): void => {
  console.log(`🔌  Socket Client connected: [${socket.id}]`);

  // Default join to dashboard room
  socket.join(SOCKET_ROOMS.DASHBOARD);

  // Client requests to join specific room (vehicle, driver, etc.)
  socket.on(SOCKET_EVENTS.JOIN_ROOM, (roomName: string) => {
    if (typeof roomName === 'string' && roomName.trim().length > 0) {
      socket.join(roomName);
      console.log(`📡  Socket [${socket.id}] joined room: ${roomName}`);
      socket.emit('joined:room', { room: roomName, status: 'success' });
    }
  });

  // Client requests to leave specific room
  socket.on(SOCKET_EVENTS.LEAVE_ROOM, (roomName: string) => {
    if (typeof roomName === 'string' && roomName.trim().length > 0) {
      socket.leave(roomName);
      console.log(`🚪  Socket [${socket.id}] left room: ${roomName}`);
      socket.emit('left:room', { room: roomName, status: 'success' });
    }
  });

  // Disconnect handler
  socket.on('disconnect', (reason) => {
    console.log(`🔌  Socket Client disconnected: [${socket.id}] (Reason: ${reason})`);
  });
};
