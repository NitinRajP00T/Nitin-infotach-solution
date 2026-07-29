import { create } from 'zustand';
import { Driver } from '../types/driver.types';
import { driverService } from '../services/driver.service';

interface DriverState {
  drivers: Driver[];
  total: number;
  loading: boolean;
  selectedDriver: Driver | null;
  fetchDrivers: () => Promise<void>;
  setSelectedDriver: (driver: Driver | null) => void;
  upsertDriver: (driver: Driver) => void;
}

export const useDriverStore = create<DriverState>((set, get) => ({
  drivers: [],
  total: 0,
  loading: false,
  selectedDriver: null,

  fetchDrivers: async () => {
    set({ loading: true });
    try {
      const data = await driverService.getDrivers({ limit: 100 });
      set({ drivers: data.results || [], total: data.total || 0, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  setSelectedDriver: (driver) => set({ selectedDriver: driver }),

  upsertDriver: (driver) => {
    const list = get().drivers;
    const index = list.findIndex((d) => d._id === driver._id);
    if (index >= 0) {
      const updated = [...list];
      updated[index] = { ...updated[index], ...driver };
      set({ drivers: updated });
    } else {
      set({ drivers: [driver, ...list], total: get().total + 1 });
    }
  },
}));
