export type GasStatus = 'normal' | 'warning' | 'danger';

export interface Profile {
  id: string;
  full_name: string;
  phone: string;
  address: string;
  emergency_contact: string;
  created_at: string;
  updated_at: string;
}

export interface GasSensor {
  id: string;
  user_id: string;
  name: string;
  location: string;
  gas_type: string;
  threshold_warning: number;
  threshold_danger: number;
  is_active: boolean;
  created_at: string;
  currentValue?: number;
  status?: GasStatus;
}

export interface GasReading {
  id: string;
  sensor_id: string;
  user_id: string;
  value: number;
  status: GasStatus;
  recorded_at: string;
}

export interface GasAlert {
  id: string;
  sensor_id: string;
  user_id: string;
  sensor_name: string;
  gas_type: string;
  value: number;
  level: 'warning' | 'danger';
  acknowledged: boolean;
  acknowledged_at: string | null;
  created_at: string;
}

export type Page = 'home' | 'login' | 'register' | 'dashboard' | 'alerts' | 'history' | 'settings';
