import { AlertType, AlertSeverity } from '../../database/models/Alert.model';

// ─────────────────────────────────────────────────────────────
// Request Body Interfaces
// ─────────────────────────────────────────────────────────────

export interface CreateAlertBody {
  type: AlertType;
  severity?: AlertSeverity;
  title: string;
  message: string;
  vehicle?: string;
  driver?: string;
  trip?: string;
  metadata?: Record<string, unknown>;
}

// ─────────────────────────────────────────────────────────────
// Query Interfaces
// ─────────────────────────────────────────────────────────────

export interface ListAlertsQuery {
  page?: number;
  limit?: number;
  status?: 'active' | 'read' | 'resolved';
  type?: AlertType;
  severity?: AlertSeverity;
  vehicle?: string;
  driver?: string;
}
