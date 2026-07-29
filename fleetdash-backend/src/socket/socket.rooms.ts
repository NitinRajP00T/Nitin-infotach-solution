// ─────────────────────────────────────────────────────────────
// Socket.io Room Helper Utilities & Constants
// ─────────────────────────────────────────────────────────────

export const SOCKET_ROOMS = {
  DASHBOARD: 'room:dashboard',
  getVehicleRoom: (vehicleId: string) => `room:vehicle:${vehicleId}`,
  getDriverRoom: (driverId: string) => `room:driver:${driverId}`,
} as const;
