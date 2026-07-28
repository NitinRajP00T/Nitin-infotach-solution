export interface TelemetryPayload {
  vehicleId: string;
  latitude: number;
  longitude: number;
  speed?: number;
  heading?: number;
  altitude?: number;
  timestamp?: Date | string;
  metadata?: Record<string, unknown>;
}

export interface TelemetryQuery {
  page?: number;
  limit?: number;
}
