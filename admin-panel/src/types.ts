export type VehicleStatus =
  | 'running'
  | 'idle'
  | 'stopped'
  | 'inactive'
  | 'expired'
  | 'no_data';

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface Vehicle {
  id: string;
  user_id: string;
  imei?: string;
  device_model?: string;
  sim_number?: string;
  plate: string;
  driver_name: string;
  model_label: string;
  company_tag: string;
  status: VehicleStatus;
  online: boolean;
  speed_kmh: number;
  speed_limit_kmh: number;
  ignition: boolean;
  today_distance_km: number;
  total_distance_km: number;
  car_voltage: number;
  device_voltage: number;
  amc_days_installed: number;
  amc_days_left: number;
  amc_due_rs: number;
  address: string;
  short_area: string;
  latitude: number;
  longitude: number;
  heading: number;
  fuel_today_l: number;
  route_history: LatLng[];
  last_updated_iso: string;
}

export interface Profile {
  id: string;
  name: string;
  username: string;
  password_hash?: string;
  email: string;
  avatar_letter: string;
}

export interface Geofence {
  id: string;
  user_id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius_meters: number;
  active: boolean;
  alert_on_enter: boolean;
  alert_on_exit: boolean;
}

export interface AlertItem {
  id: string;
  user_id: string;
  vehicle_plate: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  timestamp_iso: string;
}

export interface OilChangeRecord {
  id: string;
  user_id: string;
  vehicle_id: string;
  date: string;
  odometer_km: number;
  next_due_km: number;
  oil_brand: string;
  cost_rs: number;
  notes: string;
}

export interface FuelPrice {
  id: string;
  petrol_pkr: number;
  diesel_pkr: number;
  updated_at: string;
}
