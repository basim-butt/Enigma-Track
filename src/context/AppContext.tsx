import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AlertItem,
  AlertSettings,
  FuelPrices,
  Geofence,
  OilChangeRecord,
  UnitSettings,
  Vehicle,
  WeatherDay,
} from '../types';
import {
  INITIAL_ALERTS,
  INITIAL_FUEL_PRICES,
  INITIAL_GEOFENCES,
  INITIAL_OIL_CHANGES,
  INITIAL_VEHICLES,
  INITIAL_WEATHER,
  getNextSimulatedStep,
} from '../services/telemetryService';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  AuthUserProfile,
  authenticateUserInSupabase,
  fetchInitialSupabaseState,
  insertGeofenceToSupabase,
  insertOilChangeToSupabase,
  markAllAlertsReadInSupabase,
  subscribeToRealtimeSync,
  syncSettingsToSupabase,
  syncVehicleToSupabase,
  updateGeofenceActiveInSupabase,
} from '../services/supabaseSyncService';

export type SyncStatus = 'local' | 'connecting' | 'synced' | 'error';

const AUTH_STORAGE_KEY = '@enigma_track_user';

interface AppContextValue {
  user: AuthUserProfile;
  isAuthenticated: boolean;
  isAuthReady: boolean;
  signIn: (username: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  syncStatus: SyncStatus;
  vehicles: Vehicle[];
  selectedVehicle: Vehicle;
  selectVehicle: (id: string) => void;
  unitSettings: UnitSettings;
  updateUnitSettings: (partial: Partial<UnitSettings>) => void;
  alertSettings: AlertSettings;
  updateAlertSettings: (partial: Partial<AlertSettings>) => void;
  alerts: AlertItem[];
  unreadAlertCount: number;
  markAllAlertsRead: () => void;
  geofences: Geofence[];
  addGeofence: (geo: Omit<Geofence, 'id'>) => void;
  toggleGeofence: (id: string) => void;
  oilChanges: OilChangeRecord[];
  addOilChange: (record: Omit<OilChangeRecord, 'id'>) => void;
  weather: WeatherDay[];
  fuelPrices: FuelPrices;
  updateSpeedLimit: (vehicleId: string, limitKmh: number) => void;
  isSimulating: boolean;
  toggleSimulation: () => void;
  isRefreshing: boolean;
  refreshTelemetry: () => Promise<void>;
  fleetCounts: {
    total: number;
    online: number;
    offline: number;
    running: number;
    idle: number;
    stopped: number;
    inactive: number;
    expired: number;
    noData: number;
  };
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const FALLBACK_USER: AuthUserProfile = {
  id: 'umer138',
  name: 'UMER',
  username: 'umer138',
  email: 'support@enigmatrack.com',
  avatarLetter: 'U',
};

const EMPTY_VEHICLE_PLACEHOLDER: Vehicle = {
  id: 'empty-placeholder',
  plate: 'No Vehicle',
  driverName: '',
  modelLabel: 'GPS Tracker',
  companyTag: 'Co.',
  status: 'no_data',
  online: false,
  speedKmh: 0,
  speedLimitKmh: 110,
  ignition: false,
  todayDistanceKm: 0,
  totalDistanceKm: 0,
  carVoltage: 0,
  deviceVoltage: 0,
  amcDaysInstalled: 0,
  amcDaysLeft: 0,
  amcDueRs: 0,
  address: 'No GPS device assigned yet',
  shortArea: 'Minchinabad Tehsil',
  latitude: 30.1636,
  longitude: 73.5685,
  heading: 0,
  lastUpdatedIso: new Date().toISOString(),
  fuelTodayL: 0,
  parkedDurationMinutes: 0,
  todayPlaces: [],
  yesterdayPlaces: [],
  routeHistory: [],
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<AuthUserProfile | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    isSupabaseConfigured ? 'connecting' : 'local',
  );
  const [vehicles, setVehicles] = useState<Vehicle[]>(
    isSupabaseConfigured ? [] : INITIAL_VEHICLES,
  );
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    isSupabaseConfigured ? '' : INITIAL_VEHICLES[0].id,
  );
  const [unitSettings, setUnitSettings] = useState<UnitSettings>({
    speedUnit: 'km/h',
    distanceUnit: 'km',
    timeFormat: '12h',
    speedometer: 'digital',
  });
  const [alertSettings, setAlertSettings] = useState<AlertSettings>({
    notificationsEnabled: true,
    notificationSound: 'Device Default',
    notificationLanguage: 'ur',
    voiceNotificationsEnabled: true,
    voiceAlertTriggers: {
      ignitionOn: true,
      ignitionOff: true,
      overspeed: true,
      geofence: true,
      lowBattery: false,
    },
  });
  const [alerts, setAlerts] = useState<AlertItem[]>(
    isSupabaseConfigured ? [] : INITIAL_ALERTS,
  );
  const [geofences, setGeofences] = useState<Geofence[]>(
    isSupabaseConfigured ? [] : INITIAL_GEOFENCES,
  );
  const [oilChanges, setOilChanges] = useState<OilChangeRecord[]>(
    isSupabaseConfigured ? [] : INITIAL_OIL_CHANGES,
  );
  const [weather] = useState<WeatherDay[]>(INITIAL_WEATHER);
  const [fuelPrices, setFuelPrices] = useState<FuelPrices>(INITIAL_FUEL_PRICES);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const simStepRef = useRef(0);
  const unitRef = useRef(unitSettings);
  const alertSettingsRef = useRef(alertSettings);

  useEffect(() => {
    unitRef.current = unitSettings;
  }, [unitSettings]);

  useEffect(() => {
    alertSettingsRef.current = alertSettings;
  }, [alertSettings]);

  // Restore persisted session on app launch
  useEffect(() => {
    AsyncStorage.getItem(AUTH_STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          setAuthUser(JSON.parse(raw) as AuthUserProfile);
        }
      })
      .finally(() => setIsAuthReady(true));
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    const res = await authenticateUserInSupabase(username, password);
    if (res.user) {
      setAuthUser(res.user);
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(res.user));
      return null;
    }
    return res.error ?? 'Invalid credentials.';
  }, []);

  const signOut = useCallback(async () => {
    setIsSimulating(false);
    setAuthUser(null);
    if (isSupabaseConfigured) {
      setVehicles([]);
      setAlerts([]);
      setGeofences([]);
      setOilChanges([]);
      setSelectedVehicleId('');
    }
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
  }, []);

  // Hydrate initial state from Supabase & subscribe to Realtime updates for the logged-in user
  useEffect(() => {
    if (!authUser || !isSupabaseConfigured) return;

    let active = true;
    const uid = authUser.id;
    setSyncStatus('connecting');

    fetchInitialSupabaseState(uid)
      .then((snapshot) => {
        if (!active || !snapshot) return;
        setVehicles(snapshot.vehicles);
        if (snapshot.vehicles[0]) {
          setSelectedVehicleId(snapshot.vehicles[0].id);
        }
        setAlerts(snapshot.alerts);
        setGeofences(snapshot.geofences);
        setOilChanges(snapshot.oilChanges);
        if (snapshot.fuelPrices) setFuelPrices(snapshot.fuelPrices);
        if (snapshot.unitSettings) {
          setUnitSettings((prev) => ({ ...prev, ...snapshot.unitSettings }));
        }
        if (snapshot.alertSettings) {
          setAlertSettings((prev) => ({ ...prev, ...snapshot.alertSettings }));
        }
      })
      .catch(() => {
        if (active) setSyncStatus('error');
      });

    const channel = subscribeToRealtimeSync(
      {
        onVehicleChange: (veh, eventType) => {
          setVehicles((prev) => {
            if (eventType === 'DELETE') return prev.filter((v) => v.id !== veh.id);
            const exists = prev.some((v) => v.id === veh.id);
            return exists ? prev.map((v) => (v.id === veh.id ? veh : v)) : [...prev, veh];
          });
        },
        onAlertChange: (alert, eventType) => {
          setAlerts((prev) => {
            if (eventType === 'DELETE') return prev.filter((a) => a.id !== alert.id);
            const exists = prev.some((a) => a.id === alert.id);
            return exists
              ? prev.map((a) => (a.id === alert.id ? alert : a))
              : [alert, ...prev];
          });
        },
        onGeofenceChange: (geo, eventType) => {
          setGeofences((prev) => {
            if (eventType === 'DELETE') return prev.filter((g) => g.id !== geo.id);
            const exists = prev.some((g) => g.id === geo.id);
            return exists ? prev.map((g) => (g.id === geo.id ? geo : g)) : [...prev, geo];
          });
        },
        onOilChange: (rec, eventType) => {
          setOilChanges((prev) => {
            if (eventType === 'DELETE') return prev.filter((o) => o.id !== rec.id);
            const exists = prev.some((o) => o.id === rec.id);
            return exists ? prev.map((o) => (o.id === rec.id ? rec : o)) : [rec, ...prev];
          });
        },
        onSettingsChange: (units, alrt) => {
          setUnitSettings((prev) => ({ ...prev, ...units }));
          setAlertSettings((prev) => ({ ...prev, ...alrt }));
        },
        onFuelPricesChange: (prices) => {
          setFuelPrices(prices);
        },
        onStatusChange: (status) => {
          if (!active) return;
          if (status === 'SUBSCRIBED') setSyncStatus('synced');
          else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setSyncStatus('error');
        },
      },
      uid,
    );

    return () => {
      active = false;
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [authUser]);

  // Live GPS simulation tick (persists to Supabase when configured so all clients update in realtime)
  useEffect(() => {
    if (!isSimulating) return;
    const timer = setInterval(() => {
      simStepRef.current += 1;
      setVehicles((prev) =>
        prev.map((v, idx) => {
          if (idx !== 0) return v;
          const next = getNextSimulatedStep(v, simStepRef.current);
          void syncVehicleToSupabase(next);
          return next;
        }),
      );
    }, 2000);
    return () => clearInterval(timer);
  }, [isSimulating]);

  const toggleSimulation = useCallback(() => {
    setIsSimulating((prev) => {
      const next = !prev;
      if (!next) {
        setVehicles((curr) =>
          curr.map((v, idx) => {
            if (idx !== 0) return v;
            const stoppedVeh: Vehicle = {
              ...v,
              status: 'stopped',
              speedKmh: 0,
              ignition: false,
              lastUpdatedIso: new Date().toISOString(),
            };
            void syncVehicleToSupabase(stoppedVeh);
            return stoppedVeh;
          }),
        );
      }
      return next;
    });
  }, []);

  const refreshTelemetry = useCallback(async () => {
    setIsRefreshing(true);
    const uid = authUser?.id ?? FALLBACK_USER.id;
    const snapshot = await fetchInitialSupabaseState(uid).catch(() => null);
    if (snapshot) {
      setVehicles(snapshot.vehicles);
      setAlerts(snapshot.alerts);
      setGeofences(snapshot.geofences);
      setOilChanges(snapshot.oilChanges);
      if (snapshot.fuelPrices) setFuelPrices(snapshot.fuelPrices);
    } else {
      await new Promise((resolve) => setTimeout(resolve, 500));
      setVehicles((prev) =>
        prev.map((v) => ({
          ...v,
          lastUpdatedIso: new Date().toISOString(),
        })),
      );
    }
    setIsRefreshing(false);
  }, [authUser]);

  const selectVehicle = useCallback((id: string) => {
    setSelectedVehicleId(id);
  }, []);

  const updateUnitSettings = useCallback(
    (partial: Partial<UnitSettings>) => {
      const uid = authUser?.id ?? FALLBACK_USER.id;
      setUnitSettings((prev) => {
        const next = { ...prev, ...partial };
        void syncSettingsToSupabase(next, alertSettingsRef.current, uid);
        return next;
      });
    },
    [authUser],
  );

  const updateAlertSettings = useCallback(
    (partial: Partial<AlertSettings>) => {
      const uid = authUser?.id ?? FALLBACK_USER.id;
      setAlertSettings((prev) => {
        const next = { ...prev, ...partial };
        void syncSettingsToSupabase(unitRef.current, next, uid);
        return next;
      });
    },
    [authUser],
  );

  const markAllAlertsRead = useCallback(() => {
    const uid = authUser?.id ?? FALLBACK_USER.id;
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
    void markAllAlertsReadInSupabase(uid);
  }, [authUser]);

  const addGeofence = useCallback(
    (geo: Omit<Geofence, 'id'>) => {
      const uid = authUser?.id ?? FALLBACK_USER.id;
      const newGeo: Geofence = { ...geo, id: `geo-${Date.now()}` };
      setGeofences((prev) => [...prev, newGeo]);
      void insertGeofenceToSupabase(newGeo, uid);
    },
    [authUser],
  );

  const toggleGeofence = useCallback((id: string) => {
    setGeofences((prev) =>
      prev.map((g) => {
        if (g.id !== id) return g;
        const nextActive = !g.active;
        void updateGeofenceActiveInSupabase(id, nextActive);
        return { ...g, active: nextActive };
      }),
    );
  }, []);

  const addOilChange = useCallback(
    (record: Omit<OilChangeRecord, 'id'>) => {
      const uid = authUser?.id ?? FALLBACK_USER.id;
      const newRec: OilChangeRecord = { ...record, id: `oil-${Date.now()}` };
      setOilChanges((prev) => [newRec, ...prev]);
      void insertOilChangeToSupabase(newRec, uid);
    },
    [authUser],
  );

  const updateSpeedLimit = useCallback((vehicleId: string, limitKmh: number) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        const nextVeh = { ...v, speedLimitKmh: limitKmh };
        void syncVehicleToSupabase(nextVeh);
        return nextVeh;
      }),
    );
  }, []);

  const selectedVehicle = useMemo(
    () =>
      vehicles.find((v) => v.id === selectedVehicleId) ??
      vehicles[0] ?? {
        ...EMPTY_VEHICLE_PLACEHOLDER,
        driverName: authUser?.name ?? '',
      },
    [vehicles, selectedVehicleId, authUser],
  );

  const unreadAlertCount = useMemo(
    () => alerts.filter((a) => !a.read).length,
    [alerts],
  );

  const fleetCounts = useMemo(() => {
    const counts = {
      total: vehicles.length,
      online: 0,
      offline: 0,
      running: 0,
      idle: 0,
      stopped: 0,
      inactive: 0,
      expired: 0,
      noData: 0,
    };
    for (const v of vehicles) {
      if (v.online) counts.online += 1;
      else counts.offline += 1;
      if (v.status === 'running') counts.running += 1;
      else if (v.status === 'idle') counts.idle += 1;
      else if (v.status === 'stopped') counts.stopped += 1;
      else if (v.status === 'inactive') counts.inactive += 1;
      else if (v.status === 'expired') counts.expired += 1;
      else if (v.status === 'no_data') counts.noData += 1;
    }
    return counts;
  }, [vehicles]);

  const value = useMemo<AppContextValue>(
    () => ({
      user: authUser ?? FALLBACK_USER,
      isAuthenticated: authUser !== null,
      isAuthReady,
      signIn,
      signOut,
      syncStatus,
      vehicles,
      selectedVehicle,
      selectVehicle,
      unitSettings,
      updateUnitSettings,
      alertSettings,
      updateAlertSettings,
      alerts,
      unreadAlertCount,
      markAllAlertsRead,
      geofences,
      addGeofence,
      toggleGeofence,
      oilChanges,
      addOilChange,
      weather,
      fuelPrices,
      updateSpeedLimit,
      isSimulating,
      toggleSimulation,
      isRefreshing,
      refreshTelemetry,
      fleetCounts,
    }),
    [
      authUser,
      isAuthReady,
      signIn,
      signOut,
      syncStatus,
      vehicles,
      selectedVehicle,
      selectVehicle,
      unitSettings,
      updateUnitSettings,
      alertSettings,
      updateAlertSettings,
      alerts,
      unreadAlertCount,
      markAllAlertsRead,
      geofences,
      addGeofence,
      toggleGeofence,
      oilChanges,
      addOilChange,
      weather,
      fuelPrices,
      updateSpeedLimit,
      isSimulating,
      toggleSimulation,
      isRefreshing,
      refreshTelemetry,
      fleetCounts,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
