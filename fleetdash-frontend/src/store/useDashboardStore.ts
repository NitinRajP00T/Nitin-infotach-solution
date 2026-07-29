import { create } from 'zustand';
import { DashboardKPIs, LiveSummary } from '../types/dashboard.types';
import { dashboardService } from '../services/dashboard.service';

interface DashboardState {
  kpis: DashboardKPIs | null;
  recentAlerts: any[];
  recentTrips: any[];
  liveSummary: LiveSummary | null;
  loading: boolean;
  fetchOverview: () => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  kpis: null,
  recentAlerts: [],
  recentTrips: [],
  liveSummary: null,
  loading: false,

  fetchOverview: async () => {
    set({ loading: true });
    try {
      const data = await dashboardService.getOverview();
      set({
        kpis: data.kpis,
        recentAlerts: data.recentAlerts?.alerts || [],
        recentTrips: data.recentTrips?.trips || [],
        liveSummary: data.liveSummary,
        loading: false,
      });
    } catch {
      set({ loading: false });
    }
  },
}));
