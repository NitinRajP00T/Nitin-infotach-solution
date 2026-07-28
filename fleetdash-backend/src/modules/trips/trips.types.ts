export interface CreateTripBody {
  tripNumber?: string;
  title?: string;
  description?: string;
  driverId?: string;
  vehicleId?: string;
  startTime?: string;
  endTime?: string;
}

export interface UpdateTripBody extends CreateTripBody {
  status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
}

export interface AssignDriverBody {
  driverId: string;
}

export interface AssignVehicleBody {
  vehicleId: string;
}

export interface UpdateTripStatusBody {
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
}
