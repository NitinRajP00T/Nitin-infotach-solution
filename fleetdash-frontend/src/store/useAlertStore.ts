import { create } from 'zustand';
import { Alert } from '../types/alert.types';
import { alertService } from '../services/alert.service';
import toast from 'react-hot-toast';

interface AlertState {
  alerts: Alert[];
  total: number;
  unreadCount: number;
  loading: boolean;
  fetchAlerts: () => Promise<void>;
  addAlert: (alert: Alert) => void;
  markResolved: (id: string) => Promise<void>;
}

export const useAlertStore = create<AlertState>((set, get) => ({
  alerts: [],
  total: 0,
  unreadCount: 0,
  loading: false,

  fetchAlerts: async () => {
    set({ loading: true });
    try {
      const data = await alertService.getAlerts({ limit: 100 });
      const list: Alert[] = data.results || [];
      const unread = list.filter((a) => a.status === 'active').length;
      set({ alerts: list, total: data.total || 0, unreadCount: unread, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addAlert: (alert) => {
    if (!alert || !alert._id) return;
    const current = get().alerts;
    if (current.some((a) => a._id === alert._id)) return;

    toast.error(`⚠️ Alert (${alert.severity?.toUpperCase()}): ${alert.title}`, {
      duration: 5000,
    });

    set({
      alerts: [alert, ...current],
      total: get().total + 1,
      unreadCount: get().unreadCount + 1,
    });
  },

  markResolved: async (id) => {
    try {
      const updated = await alertService.resolveAlert(id);
      const list = get().alerts.map((a) => (a._id === id ? updated : a));
      const unread = list.filter((a) => a.status === 'active').length;
      set({ alerts: list, unreadCount: unread });
      toast.success('Alert resolved');
    } catch {
      // Toast handled by API interceptor
    }
  },
}));
