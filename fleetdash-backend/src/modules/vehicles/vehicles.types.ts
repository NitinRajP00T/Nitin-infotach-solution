export interface CreateVehicleBody {
  vin?: string;
  make?: string;
  model?: string;
  year?: number;
  licensePlate?: string;
}

export interface UpdateVehicleBody extends CreateVehicleBody {
  status?: 'active' | 'inactive' | 'maintenance';
}

export interface AssignDriverBody {
  driverId: string;
}

export interface UpdateStatusBody {
  status: 'active' | 'inactive' | 'maintenance';
}
