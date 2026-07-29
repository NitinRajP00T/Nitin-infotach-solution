import { create } from 'zustand';
import { TelemetryPoint } from '../types/telemetry.types';
import { telemetryService } from '../services/telemetry.service';

interface TelemetryState {
  telemetryPoints: TelemetryPoint[];
  latestMap: Record<string, TelemetryPoint>; // vehicleId -> latest point
  loading: boolean;
  fetchTelemetry: () => Promise<void>;
  addTelemetryPoint: (point: TelemetryPoint) => void;
}

export const useTelemetryStore = create<TelemetryState>((set, get) => ({
  telemetryPoints: [],
  latestMap: {},
  loading: false,

  fetchTelemetry: async () => {
    set({ loading: true });
    try {
      const data = await telemetryService.getTelemetryList({ limit: 50 });
      const points: TelemetryPoint[] = [];
      const map: Record<string, TelemetryPoint> = {};

      (data.results || []).forEach((item) => {
        if (item.latestPoint) {
          points.push(item.latestPoint);
          map[item.latestPoint.vehicleId] = item.latestPoint;
        }
      });

      set({ telemetryPoints: points, latestMap: map, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addTelemetryPoint: (point) => {
    if (!point || !point.vehicleId) return;
    const currentList = get().telemetryPoints;
    const currentMap = { ...get().latestMap, [point.vehicleId]: point };
    set({
      telemetryPoints: [point, ...currentList.slice(0, 99)],
      latestMap: currentMap,
    });
  },
}));
