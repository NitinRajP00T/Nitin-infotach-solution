import { create } from 'zustand';
import { Trip } from '../types/trip.types';
import { tripService } from '../services/trip.service';

interface TripState {
  trips: Trip[];
  total: number;
  loading: boolean;
  selectedTrip: Trip | null;
  fetchTrips: () => Promise<void>;
  setSelectedTrip: (trip: Trip | null) => void;
  upsertTrip: (trip: Trip) => void;
}

export const useTripStore = create<TripState>((set, get) => ({
  trips: [],
  total: 0,
  loading: false,
  selectedTrip: null,

  fetchTrips: async () => {
    set({ loading: true });
    try {
      const data = await tripService.getTrips({ limit: 100 });
      set({ trips: data.results || [], total: data.total || 0, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  setSelectedTrip: (trip) => set({ selectedTrip: trip }),

  upsertTrip: (trip) => {
    const list = get().trips;
    const index = list.findIndex((t) => t._id === trip._id);
    if (index >= 0) {
      const updated = [...list];
      updated[index] = { ...updated[index], ...trip };
      set({ trips: updated });
    } else {
      set({ trips: [trip, ...list], total: get().total + 1 });
    }
  },
}));
