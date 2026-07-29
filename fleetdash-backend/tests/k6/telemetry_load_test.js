import http from 'k6/http';
import { check, sleep } from 'k6';

/**
 * k6 Load Test — FleetDash Telemetry API (2000 req/sec target load)
 *
 * Command to run:
 * k6 run tests/k6/telemetry_load_test.js
 */

export const options = {
  scenarios: {
    telemetry_high_throughput: {
      executor: 'ramping-arrival-rate',
      startRate: 100,
      timeUnit: '1s',
      preAllocatedVUs: 200,
      maxVUs: 2000,
      stages: [
        { duration: '30s', target: 500 },  // Ramp up to 500 req/sec
        { duration: '1m', target: 2000 },  // Ramp up to 2000 req/sec peak
        { duration: '2m', target: 2000 },  // Sustain 2000 req/sec for 2 mins
        { duration: '30s', target: 0 },    // Ramp down to 0
      ],
    },
  },
  thresholds: {
    // Measure Latency (P95 < 200ms, Avg < 50ms)
    http_req_duration: ['p(95)<200', 'avg<50'],
    // Measure Dropped Requests (< 1% failed requests)
    http_req_failed: ['rate<0.01'],
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000/api/v1';

// Sample Vehicle IDs for randomized load distribution
const VEHICLES = [
  'vh_001_truck',
  'vh_002_van',
  'vh_003_sedan',
  'vh_004_bus',
  'vh_005_trailer',
];

export default function () {
  const vehicleId = VEHICLES[Math.floor(Math.random() * VEHICLES.length)];
  const lat = 37.7749 + (Math.random() - 0.5) * 0.05;
  const lon = -122.4194 + (Math.random() - 0.5) * 0.05;
  const speed = Math.floor(Math.random() * 80) + 20;

  const payload = JSON.stringify({
    vehicleId: vehicleId,
    latitude: lat,
    longitude: lon,
    speed: speed,
    heading: Math.floor(Math.random() * 360),
    altitude: 15,
    timestamp: new Date().toISOString(),
    metadata: {
      fuelLevel: Math.floor(Math.random() * 100),
      engineTemp: 90,
    },
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: '5s',
  };

  const res = http.post(`${BASE_URL}/telemetry`, payload, params);

  check(res, {
    'status is 201': (r) => r.status === 201,
    'response has telemetry object': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.success === true && body.data !== undefined;
      } catch (e) {
        return false;
      }
    },
  });
}
