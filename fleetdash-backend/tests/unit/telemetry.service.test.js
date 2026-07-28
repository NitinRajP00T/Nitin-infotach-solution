const test = require('node:test');
const assert = require('node:assert/strict');

const { calculateDistanceKm } = require('../../dist/modules/telemetry/telemetry.service');

test('calculateDistanceKm returns the approximate distance between two coordinate points', () => {
  const distance = calculateDistanceKm([
    { latitude: 0, longitude: 0 },
    { latitude: 0, longitude: 1 },
  ]);

  assert.ok(distance > 100 && distance < 120, `Expected ~111km, received ${distance}`);
});
