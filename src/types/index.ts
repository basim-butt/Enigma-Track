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
  imei?: string;
  deviceModel?: string;
  simNumber?: string;
  plate: string;
  driverName: string;
  modelLabel: string;
  companyTag: string;
  status: VehicleStatus;
  online: boolean;
  speedKmh: number;
  speedLimitKmh: number;
  ignition: boolean;
  todayDistanceKm: number;
  totalDistanceKm: number;
  carVoltage: number;
  deviceVoltage: number;
  amcDaysInstalled: number;
  amcDaysLeft: number;
  amcDueRs: number;
  address: string;
  shortArea: string;
  latitude: number;
  longitude: number;
  heading: number;
  lastUpdatedIso: string;
  fuelTodayL: number;
  parkedDurationMinutes: number;
  todayPlaces: string[];
  yesterdayPlaces: string[];
  routeHistory: LatLng[];
}

export type SpeedUnit = 'km/h' | 'mph';
export type DistanceUnit = 'km' | 'mi';
export type TimeFormat = '12h' | '24h';
export type SpeedometerType = 'digital' | 'analog';
export type NotificationLanguage = 'ur' | 'en';

export interface UnitSettings {
  speedUnit: SpeedUnit;
  distanceUnit: DistanceUnit;
  timeFormat: TimeFormat;
  speedometer: SpeedometerType;
}

export interface VoiceAlertTriggers {
  ignitionOn: boolean;
  ignitionOff: boolean;
  overspeed: boolean;
  geofence: boolean;
  lowBattery: boolean;
}

export interface AlertSettings {
  notificationsEnabled: boolean;
  notificationSound: string;
  notificationLanguage: NotificationLanguage;
  voiceNotificationsEnabled: boolean;
  voiceAlertTriggers: VoiceAlertTriggers;
}

export interface Geofence {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  active: boolean;
  alertOnEnter: boolean;
  alertOnExit: boolean;
}

export interface AlertItem {
  id: string;
  title: string;
  message: string;
  vehiclePlate: string;
  type: 'ignition' | 'speed' | 'geofence' | 'battery' | 'system';
  timestampIso: string;
  read: boolean;
}

export interface OilChangeRecord {
  id: string;
  vehicleId: string;
  date: string;
  odometerKm: number;
  nextDueKm: number;
  oilBrand: string;
  costRs: number;
  notes: string;
}

export interface WeatherDay {
  day: string;
  highC: number;
  lowC: number;
  icon: 'partly-sunny' | 'cloudy' | 'sunny' | 'rainy';
  condition: string;
}

export interface FuelPrices {
  petrolPkr: number;
  dieselPkr: number;
  updatedAt: string;
}

export type ReportType =
  | 'history_pdf'
  | 'trip'
  | 'stoppage'
  | 'summary'
  | 'event'
  | 'ignition'
  | 'overspeed'
  | 'geofence'
  | 'daily'
  | 'fuel'
  | 'oil_change';

export interface ReportDefinition {
  id: ReportType;
  title: string;
  subtitle: string;
  iconName: string;
  iconColor: string;
  bgColor: string;
}

export interface ReportRow {
  id: string;
  col1: string;
  col2: string;
  col3: string;
  col4?: string;
}

export interface QueryAnswer {
  id: string;
  question: string;
  urduAnswer: string;
  englishSummary: string;
  metrics?: { label: string; value: string }[];
  timestamp: string;
}
