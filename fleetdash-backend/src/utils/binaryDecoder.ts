import { ProcessedTelemetry } from '../workers/parser.worker';

// ─────────────────────────────────────────────────────────────
// Binary Telemetry Decoder
// ─────────────────────────────────────────────────────────────

/**
 * Decodes binary Buffer / ArrayBuffer back into ProcessedTelemetry object.
 */
export const decodeTelemetryFromBinary = (bufferInput: Buffer | ArrayBuffer | Uint8Array): ProcessedTelemetry => {
  const buffer = Buffer.isBuffer(bufferInput)
    ? bufferInput
    : Buffer.from(bufferInput as ArrayBuffer);

  if (buffer.length < 44) {
    throw new Error(`Invalid binary telemetry buffer length: ${buffer.length}. Expected >= 44 bytes.`);
  }

  // Validate magic header
  const magic1 = buffer.readUInt8(0);
  const magic2 = buffer.readUInt8(1);
  if (magic1 !== 0x46 || magic2 !== 0x44) {
    throw new Error(`Invalid magic bytes: [${magic1}, ${magic2}]. Expected [0x46, 0x44]`);
  }

  const timestampMs = Number(buffer.readBigUInt64BE(2));
  const latitude = Number(buffer.readDoubleBE(10).toFixed(6));
  const longitude = Number(buffer.readDoubleBE(18).toFixed(6));
  const speed = Number(buffer.readFloatBE(26).toFixed(2));
  const heading = Number(buffer.readFloatBE(30).toFixed(2));
  const altitude = Number(buffer.readFloatBE(34).toFixed(2));
  const distanceKm = Number(buffer.readFloatBE(38).toFixed(4));

  const vehicleIdLen = buffer.readUInt16BE(42);
  const vehicleId = buffer.toString('utf-8', 44, 44 + vehicleIdLen);

  return {
    vehicleId,
    latitude,
    longitude,
    speed,
    heading,
    altitude,
    distanceKm,
    timestamp: new Date(timestampMs),
    metadata: {},
    isValid: true,
  };
};
