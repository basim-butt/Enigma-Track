import { RealtimeChannel } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AlertItem,
  AlertSettings,
  FuelPrices,
  Geofence,
  OilChangeRecord,
  UnitSettings,
  Vehicle,
} from '../types';

export const DEFAULT_USER_ID = 'umer138';

export interface AuthUserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  avatarLetter: string;
}

export async function authenticateUserInSupabase(
  username: string,
  password: string,
): Promise<{ user: AuthUserProfile | null; error: string | null }> {
  const cleanUser = username.trim().toLowerCase();

  if (!isSupabaseConfigured || !supabase) {
    if (cleanUser === 'umer138' && password === '123456') {
      return {
        user: {
          id: 'umer138',
          name: 'UMER',
          username: 'umer138',
          email: 'support@enigmatrack.com',
          avatarLetter: 'U',
        },
        error: null,
      };
    }
    return { user: null, error: 'Invalid username or password (Local Mode).' };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('id, name, username, password_hash, email, avatar_letter')
    .eq('username', cleanUser)
    .maybeSingle();

  if (error) {
    return { user: null, error: error.message };
  }
  if (!data || data.password_hash !== password) {
    return { user: null, error: 'Invalid username or password.' };
  }

  return {
    user: {
      id: String(data.id),
      name: String(data.name),
      username: String(data.username),
      email: String(data.email),
      avatarLetter: String(data.avatar_letter || data.name?.[0] || 'U'),
    },
    error: null,
  };
}

export interface HydratedSnapshot {
  vehicles: Vehicle[];
  alerts: AlertItem[];
  geofences: Geofence[];
  oilChanges: OilChangeRecord[];
  fuelPrices: FuelPrices | null;
  unitSettings: Partial<UnitSettings> | null;
  alertSettings: Partial<AlertSettings> | null;
}

function mapVehicleRow(r: Record<string, any>): Vehicle {
  return {
    id: String(r.id),
    imei: r.imei ? String(r.imei) : undefined,
    deviceModel: r.device_model ? String(r.device_model) : undefined,
    simNumber: r.sim_number ? String(r.sim_number) : undefined,
    plate: String(r.plate),
    driverName: String(r.driver_name),
    modelLabel: String(r.model_label ?? 'Sedan Tracker'),
    companyTag: String(r.company_tag ?? 'Co.'),
    status: r.status,
    online: Boolean(r.online),
    speedKmh: Number(r.speed_kmh ?? 0),
    speedLimitKmh: Number(r.speed_limit_kmh ?? 110),
    ignition: Boolean(r.ignition),
    todayDistanceKm: Number(r.today_distance_km ?? 0),
    totalDistanceKm: Number(r.total_distance_km ?? 0),
    carVoltage: Number(r.car_voltage ?? 12.6),
    deviceVoltage: Number(r.device_voltage ?? 3.94),
    amcDaysInstalled: Number(r.amc_days_installed ?? 0),
    amcDaysLeft: Number(r.amc_days_left ?? 365),
    amcDueRs: Number(r.amc_due_rs ?? 0),
    address: String(r.address ?? ''),
    shortArea: String(r.short_area ?? ''),
    latitude: Number(r.latitude ?? 30.1636),
    longitude: Number(r.longitude ?? 73.5685),
    heading: Number(r.heading ?? 0),
    lastUpdatedIso: String(r.last_updated_iso ?? new Date().toISOString()),
    fuelTodayL: Number(r.fuel_today_l ?? 0),
    parkedDurationMinutes: Number(r.parked_duration_minutes ?? 0),
    todayPlaces: Array.isArray(r.today_places) ? r.today_places : [],
    yesterdayPlaces: Array.isArray(r.yesterday_places) ? r.yesterday_places : [],
    routeHistory: Array.isArray(r.route_history) ? r.route_history : [],
  };
}

function mapGeofenceRow(r: Record<string, any>): Geofence {
  return {
    id: String(r.id),
    name: String(r.name),
    latitude: Number(r.latitude),
    longitude: Number(r.longitude),
    radiusMeters: Number(r.radius_meters ?? 500),
    active: Boolean(r.active),
    alertOnEnter: Boolean(r.alert_on_enter),
    alertOnExit: Boolean(r.alert_on_exit),
  };
}

function mapAlertRow(r: Record<string, any>): AlertItem {
  return {
    id: String(r.id),
    title: String(r.title),
    message: String(r.message),
    vehiclePlate: String(r.vehicle_plate),
    type: r.type,
    timestampIso: String(r.timestamp_iso),
    read: Boolean(r.read),
  };
}

function mapOilChangeRow(r: Record<string, any>): OilChangeRecord {
  return {
    id: String(r.id),
    vehicleId: String(r.vehicle_id),
    date: String(r.date),
    odometerKm: Number(r.odometer_km),
    nextDueKm: Number(r.next_due_km),
    oilBrand: String(r.oil_brand),
    costRs: Number(r.cost_rs ?? 0),
    notes: String(r.notes ?? ''),
  };
}

export async function fetchInitialSupabaseState(
  userId: string = DEFAULT_USER_ID,
): Promise<HydratedSnapshot | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  const [vehRes, alertRes, geoRes, oilRes, fuelRes, settingsRes] =
    await Promise.all([
      supabase.from('vehicles').select('*').eq('user_id', userId),
      supabase
        .from('alerts')
        .select('*')
        .eq('user_id', userId)
        .order('timestamp_iso', { ascending: false }),
      supabase
        .from('geofences')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true }),
      supabase
        .from('oil_changes')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false }),
      supabase.from('fuel_prices').select('*').limit(1).maybeSingle(),
      supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle(),
    ]);

  const s = settingsRes.data;
  const f = fuelRes.data;

  return {
    vehicles: (vehRes.data ?? []).map(mapVehicleRow),
    alerts: (alertRes.data ?? []).map(mapAlertRow),
    geofences: (geoRes.data ?? []).map(mapGeofenceRow),
    oilChanges: (oilRes.data ?? []).map(mapOilChangeRow),
    fuelPrices: f
      ? {
          petrolPkr: Number(f.petrol_pkr),
          dieselPkr: Number(f.diesel_pkr),
          updatedAt: String(f.updated_at).slice(0, 19).replace('T', ' '),
        }
      : null,
    unitSettings: s
      ? {
          speedUnit: s.speed_unit,
          distanceUnit: s.distance_unit,
          timeFormat: s.time_format,
          speedometer: s.speedometer,
        }
      : null,
    alertSettings: s
      ? {
          notificationsEnabled: Boolean(s.notifications_enabled),
          notificationSound: String(s.notification_sound),
          notificationLanguage: s.notification_language,
          voiceNotificationsEnabled: Boolean(s.voice_notifications_enabled),
          voiceAlertTriggers: s.voice_alert_triggers,
        }
      : null,
  };
}

export interface RealtimeHandlers {
  onVehicleChange: (vehicle: Vehicle, eventType: 'INSERT' | 'UPDATE' | 'DELETE') => void;
  onAlertChange: (alert: AlertItem, eventType: 'INSERT' | 'UPDATE' | 'DELETE') => void;
  onGeofenceChange: (geo: Geofence, eventType: 'INSERT' | 'UPDATE' | 'DELETE') => void;
  onOilChange: (record: OilChangeRecord, eventType: 'INSERT' | 'UPDATE' | 'DELETE') => void;
  onSettingsChange: (units: Partial<UnitSettings>, alerts: Partial<AlertSettings>) => void;
  onFuelPricesChange: (prices: FuelPrices) => void;
  onStatusChange: (status: 'SUBSCRIBED' | 'CLOSED' | 'CHANNEL_ERROR' | 'TIMED_OUT') => void;
}

export function subscribeToRealtimeSync(
  handlers: RealtimeHandlers,
  userId: string = DEFAULT_USER_ID,
): RealtimeChannel | null {
  if (!isSupabaseConfigured || !supabase) return null;

  const channel = supabase
    .channel(`enigma-track-sync-${userId}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'vehicles', filter: `user_id=eq.${userId}` },
      (payload) => {
        const row = (payload.eventType === 'DELETE' ? payload.old : payload.new) as Record<
          string,
          any
        >;
        if (row?.id) {
          handlers.onVehicleChange(mapVehicleRow(row), payload.eventType);
        }
      },
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'alerts', filter: `user_id=eq.${userId}` },
      (payload) => {
        const row = (payload.eventType === 'DELETE' ? payload.old : payload.new) as Record<
          string,
          any
        >;
        if (row?.id) {
          handlers.onAlertChange(mapAlertRow(row), payload.eventType);
        }
      },
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'geofences', filter: `user_id=eq.${userId}` },
      (payload) => {
        const row = (payload.eventType === 'DELETE' ? payload.old : payload.new) as Record<
          string,
          any
        >;
        if (row?.id) {
          handlers.onGeofenceChange(mapGeofenceRow(row), payload.eventType);
        }
      },
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'oil_changes', filter: `user_id=eq.${userId}` },
      (payload) => {
        const row = (payload.eventType === 'DELETE' ? payload.old : payload.new) as Record<
          string,
          any
        >;
        if (row?.id) {
          handlers.onOilChange(mapOilChangeRow(row), payload.eventType);
        }
      },
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'user_settings',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => {
        const s = payload.new as Record<string, any>;
        if (s?.user_id) {
          handlers.onSettingsChange(
            {
              speedUnit: s.speed_unit,
              distanceUnit: s.distance_unit,
              timeFormat: s.time_format,
              speedometer: s.speedometer,
            },
            {
              notificationsEnabled: Boolean(s.notifications_enabled),
              notificationSound: String(s.notification_sound),
              notificationLanguage: s.notification_language,
              voiceNotificationsEnabled: Boolean(s.voice_notifications_enabled),
              voiceAlertTriggers: s.voice_alert_triggers,
            },
          );
        }
      },
    )
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'fuel_prices' },
      (payload) => {
        const f = payload.new as Record<string, any>;
        if (f?.petrol_pkr !== undefined) {
          handlers.onFuelPricesChange({
            petrolPkr: Number(f.petrol_pkr),
            dieselPkr: Number(f.diesel_pkr),
            updatedAt: String(f.updated_at).slice(0, 19).replace('T', ' '),
          });
        }
      },
    )
    .subscribe((status) => {
      if (
        status === 'SUBSCRIBED' ||
        status === 'CLOSED' ||
        status === 'CHANNEL_ERROR' ||
        status === 'TIMED_OUT'
      ) {
        handlers.onStatusChange(status);
      }
    });

  return channel;
}

export async function syncVehicleToSupabase(vehicle: Vehicle): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase
    .from('vehicles')
    .update({
      status: vehicle.status,
      online: vehicle.online,
      speed_kmh: vehicle.speedKmh,
      speed_limit_kmh: vehicle.speedLimitKmh,
      ignition: vehicle.ignition,
      today_distance_km: vehicle.todayDistanceKm,
      total_distance_km: vehicle.totalDistanceKm,
      latitude: vehicle.latitude,
      longitude: vehicle.longitude,
      heading: vehicle.heading,
      fuel_today_l: vehicle.fuelTodayL,
      route_history: vehicle.routeHistory,
      last_updated_iso: vehicle.lastUpdatedIso,
    })
    .eq('id', vehicle.id);
}

export async function syncSettingsToSupabase(
  unitSettings: UnitSettings,
  alertSettings: AlertSettings,
  userId: string = DEFAULT_USER_ID,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('user_settings').upsert({
    user_id: userId,
    speed_unit: unitSettings.speedUnit,
    distance_unit: unitSettings.distanceUnit,
    time_format: unitSettings.timeFormat,
    speedometer: unitSettings.speedometer,
    notifications_enabled: alertSettings.notificationsEnabled,
    notification_sound: alertSettings.notificationSound,
    notification_language: alertSettings.notificationLanguage,
    voice_notifications_enabled: alertSettings.voiceNotificationsEnabled,
    voice_alert_triggers: alertSettings.voiceAlertTriggers,
    updated_at: new Date().toISOString(),
  });
}

export async function insertGeofenceToSupabase(
  geo: Geofence,
  userId: string = DEFAULT_USER_ID,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('geofences').insert({
    id: geo.id,
    user_id: userId,
    name: geo.name,
    latitude: geo.latitude,
    longitude: geo.longitude,
    radius_meters: geo.radiusMeters,
    active: geo.active,
    alert_on_enter: geo.alertOnEnter,
    alert_on_exit: geo.alertOnExit,
  });
}

export async function updateGeofenceActiveInSupabase(
  id: string,
  active: boolean,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('geofences').update({ active }).eq('id', id);
}

export async function insertOilChangeToSupabase(
  record: OilChangeRecord,
  userId: string = DEFAULT_USER_ID,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('oil_changes').insert({
    id: record.id,
    user_id: userId,
    vehicle_id: record.vehicleId,
    date: record.date,
    odometer_km: record.odometerKm,
    next_due_km: record.nextDueKm,
    oil_brand: record.oilBrand,
    cost_rs: record.costRs,
    notes: record.notes,
  });
}

export async function markAllAlertsReadInSupabase(
  userId: string = DEFAULT_USER_ID,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase
    .from('alerts')
    .update({ read: true })
    .eq('user_id', userId)
    .eq('read', false);
}

export async function insertAlertToSupabase(
  alert: AlertItem,
  userId: string = DEFAULT_USER_ID,
): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  await supabase.from('alerts').insert({
    id: alert.id,
    user_id: userId,
    vehicle_plate: alert.vehiclePlate,
    title: alert.title,
    message: alert.message,
    type: alert.type,
    read: alert.read,
    timestamp_iso: alert.timestampIso,
  });
}
