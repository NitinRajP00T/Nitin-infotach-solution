import { alertsRepository } from './alerts.repository';
import { CreateAlertBody, ListAlertsQuery } from './alerts.types';

// ─────────────────────────────────────────────────────────────
// Service Functions
// ─────────────────────────────────────────────────────────────

const listAlerts = async (query: ListAlertsQuery) => {
  return alertsRepository.getAlerts(query);
};

const getAlert = async (id: string) => {
  return alertsRepository.getAlertById(id);
};

const createAlert = async (payload: CreateAlertBody) => {
  return alertsRepository.createAlert(payload);
};

const readAlert = async (id: string) => {
  return alertsRepository.markAsRead(id);
};

const resolveAlert = async (id: string, resolvedById: string) => {
  return alertsRepository.markAsResolved(id, resolvedById);
};

const deleteAlert = async (id: string) => {
  return alertsRepository.deleteAlert(id);
};

// ─────────────────────────────────────────────────────────────
// Exports
// ─────────────────────────────────────────────────────────────

export const alertsService = {
  listAlerts,
  getAlert,
  createAlert,
  readAlert,
  resolveAlert,
  deleteAlert,
};
