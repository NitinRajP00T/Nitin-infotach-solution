// ─────────────────────────────────────────────────────────────
// Socket.io Event Name Constants
// ─────────────────────────────────────────────────────────────

export const SOCKET_EVENTS = {
  // Client -> Server
  JOIN_ROOM: 'join:room',
  LEAVE_ROOM: 'leave:room',

  // Server -> Client Broadcasts
  TELEMETRY_UPDATE: 'telemetry:update',
  VEHICLE_UPDATE: 'vehicle:update',
  DRIVER_UPDATE: 'driver:update',
  TRIP_UPDATE: 'trip:update',
  ALERT_NEW: 'alert:new',
} as const;
