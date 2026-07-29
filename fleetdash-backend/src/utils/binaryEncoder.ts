import { ProcessedTelemetry } from '../workers/parser.worker';

// ─────────────────────────────────────────────────────────────
// Binary Telemetry Encoder
// ─────────────────────────────────────────────────────────────

/**
 * Binary Packet Layout:
 * [0..1]   - Magic Header (0x46, 0x44 -> 'FD' for FleetDash)
 * [2..9]   - Timestamp in ms (BigInt Uint64)
 * [10..17] - Latitude (Float64)
 * [18..25] - Longitude (Float64)
 * [26..29] - Speed in km/h (Float32)
 * [30..33] - Heading in deg (Float32)
 * [34..37] - Altitude in meters (Float32)
 * [38..41] - Distance in km (Float32)
 * [42..43] - Vehicle ID String Length (Uint16)
 * [44..N]  - Vehicle ID (UTF-8 bytes)
 */
export const encodeTelemetryToBinary = (telemetry: ProcessedTelemetry): Buffer => {
  const vehicleIdBytes = Buffer.from(telemetry.vehicleId || 'unknown', 'utf-8');
  const payloadSize = 44 + vehicleIdBytes.length;

  const buffer = Buffer.allocUnsafe(payloadSize);

  // Magic header
  buffer.writeUInt8(0x46, 0); // 'F'
  buffer.writeUInt8(0x44, 1); // 'D'

  // Timestamp ms as 64-bit int
  const tsMs = BigInt(new Date(telemetry.timestamp).getTime());
  buffer.writeBigUInt64BE(tsMs, 2);

  // Lat, Lon (Float64)
  buffer.writeDoubleBE(telemetry.latitude, 10);
  buffer.writeDoubleBE(telemetry.longitude, 18);

  // Speed, Heading, Altitude, Distance (Float32)
  buffer.writeFloatBE(telemetry.speed || 0, 26);
  buffer.writeFloatBE(telemetry.heading || 0, 30);
  buffer.writeFloatBE(telemetry.altitude || 0, 34);
  buffer.writeFloatBE(telemetry.distanceKm || 0, 38);

  // Vehicle ID String
  buffer.writeUInt16BE(vehicleIdBytes.length, 42);
  vehicleIdBytes.copy(buffer, 44);

  return buffer;
};
