import { create } from 'zustand';
import { Vehicle } from '../types/vehicle.types';
import { vehicleService } from '../services/vehicle.service';

interface VehicleState {
  vehicles: Vehicle[];
  total: number;
  loading: boolean;
  selectedVehicle: Vehicle | null;
  fetchVehicles: () => Promise<void>;
  setSelectedVehicle: (vehicle: Vehicle | null) => void;
  upsertVehicle: (vehicle: Vehicle) => void;
}

export const useVehicleStore = create<VehicleState>((set, get) => ({
  vehicles: [],
  total: 0,
  loading: false,
  selectedVehicle: null,

  fetchVehicles: async () => {
    set({ loading: true });
    try {
      const data = await vehicleService.getVehicles({ limit: 100 });
      set({ vehicles: data.results || [], total: data.total || 0, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  setSelectedVehicle: (vehicle) => set({ selectedVehicle: vehicle }),

  upsertVehicle: (vehicle) => {
    const list = get().vehicles;
    const index = list.findIndex((v) => v._id === vehicle._id);
    if (index >= 0) {
      const updated = [...list];
      updated[index] = { ...updated[index], ...vehicle };
      set({ vehicles: updated });
    } else {
      set({ vehicles: [vehicle, ...list], total: get().total + 1 });
    }
  },
}));
