import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bell,
  Car,
  Fuel,
  Key,
  LogOut,
  MapPin,
  Navigation,
  Play,
  Plus,
  Radio,
  RefreshCw,
  Route,
  ShieldCheck,
  Square,
  Trash2,
  Users,
  Wrench,
} from 'lucide-react';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { FleetMap } from './components/FleetMap';
import {
  AlertItem,
  FuelPrice,
  Geofence,
  OilChangeRecord,
  Profile,
  Vehicle,
  VehicleStatus,
} from './types';

type AdminTab =
  | 'monitor'
  | 'vehicles'
  | 'users'
  | 'alerts'
  | 'geofences'
  | 'reports'
  | 'fuel';

const ADMIN_EMAIL = 'shahidhussain1000@gmail.com';
const ADMIN_PASS = '03150000123#';

export function App() {
  const [authedEmail, setAuthedEmail] = useState<string | null>(() =>
    localStorage.getItem('enigma_admin_email'),
  );
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('monitor');
  const [syncState, setSyncState] = useState<'local' | 'connecting' | 'synced' | 'error'>(
    isSupabaseConfigured ? 'connecting' : 'local',
  );

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [oilChanges, setOilChanges] = useState<OilChangeRecord[]>([]);
  const [fuelPrice, setFuelPrice] = useState<FuelPrice>({
    id: 'pk-default',
    petrol_pkr: 252.1,
    diesel_pkr: 258.43,
    updated_at: new Date().toISOString(),
  });

  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);
  const [showRoutes, setShowRoutes] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const simStepRef = useRef(0);

  // Forms
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [addModalTab, setAddModalTab] = useState<'required' | 'extra'>('required');
  const [newPlate, setNewPlate] = useState('');
  const [newImei, setNewImei] = useState('');
  const [newDeviceModel, setNewDeviceModel] = useState('GT06N');
  const [newSimNumber, setNewSimNumber] = useState('');
  const [newDriver, setNewDriver] = useState('');
  const [newAssignedUserId, setNewAssignedUserId] = useState('umer138');
  const [newLimit, setNewLimit] = useState('110');
  const [newArea, setNewArea] = useState('Minchinabad Tehsil');

  const [newUserName, setNewUserName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');

  const [alertVehicleId, setAlertVehicleId] = useState('');
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('system');

  const [geoName, setGeoName] = useState('');
  const [geoRadius, setGeoRadius] = useState('500');
  const [geoUserId, setGeoUserId] = useState('umer138');

  const [oilVehicleId, setOilVehicleId] = useState('');
  const [oilBrand, setOilBrand] = useState('');
  const [oilOdo, setOilOdo] = useState('');
  const [oilCost, setOilCost] = useState('6800');

  const [petrolInput, setPetrolInput] = useState('252.10');
  const [dieselInput, setDieselInput] = useState('258.43');
  const [fuelSavedMsg, setFuelSavedMsg] = useState('');
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'error' | 'success';
    text: string;
  } | null>(null);

  const showError = useCallback((text: string) => {
    setActionFeedback({ type: 'error', text });
  }, []);

  const showSuccess = useCallback((text: string) => {
    setActionFeedback({ type: 'success', text });
    setTimeout(() => setActionFeedback(null), 3500);
  }, []);

  const loadAll = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    const [vRes, pRes, aRes, gRes, oRes, fRes] = await Promise.all([
      supabase.from('vehicles').select('*').order('plate', { ascending: true }),
      supabase.from('profiles').select('*').order('name', { ascending: true }),
      supabase.from('alerts').select('*').order('timestamp_iso', { ascending: false }),
      supabase.from('geofences').select('*').order('created_at', { ascending: true }),
      supabase.from('oil_changes').select('*').order('created_at', { ascending: false }),
      supabase.from('fuel_prices').select('*').limit(1).maybeSingle(),
    ]);

    const firstErr =
      vRes.error || pRes.error || aRes.error || gRes.error || oRes.error || fRes.error;
    if (firstErr) {
      showError(
        `Supabase database error: ${firstErr.message}. Run supabase/schema.sql in Supabase SQL Editor.`,
      );
      return;
    }

    if (vRes.data) {
      const list = vRes.data as Vehicle[];
      setVehicles(list);
      if (list[0]) {
        setSelectedVehicleId((prev) => prev ?? list[0].id);
        setAlertVehicleId((prev) => prev || list[0].id);
        setOilVehicleId((prev) => prev || list[0].id);
      }
    }
    if (pRes.data) {
      const pList = pRes.data as Profile[];
      setProfiles(pList);
      if (pList[0]) {
        setNewAssignedUserId((prev) =>
          pList.some((p) => p.id === prev) ? prev : pList[0].id,
        );
        setGeoUserId((prev) =>
          pList.some((p) => p.id === prev) ? prev : pList[0].id,
        );
      }
    }
    if (aRes.data) setAlerts(aRes.data as AlertItem[]);
    if (gRes.data) setGeofences(gRes.data as Geofence[]);
    if (oRes.data) setOilChanges(oRes.data as OilChangeRecord[]);
    if (fRes.data) {
      const f = fRes.data as FuelPrice;
      setFuelPrice(f);
      setPetrolInput(String(f.petrol_pkr));
      setDieselInput(String(f.diesel_pkr));
    }
  }, [showError]);

  useEffect(() => {
    if (!authedEmail || !isSupabaseConfigured || !supabase) return;

    void loadAll();

    const channel = supabase
      .channel('enigma-admin-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'vehicles' }, () => {
        void loadAll();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        void loadAll();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, () => {
        void loadAll();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'geofences' }, () => {
        void loadAll();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'oil_changes' }, () => {
        void loadAll();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fuel_prices' }, () => {
        void loadAll();
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setSyncState('synced');
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') setSyncState('error');
      });

    return () => {
      if (supabase) {
        void supabase.removeChannel(channel);
      }
    };
  }, [authedEmail, loadAll]);

  // Live GPS Simulation from Admin Panel -> broadcasts via Supabase Realtime to mobile app
  useEffect(() => {
    if (!simulating) return;
    const timer = setInterval(async () => {
      const target = vehicles.find((v) => v.id === selectedVehicleId) ?? vehicles[0];
      if (!target) return;
      simStepRef.current += 1;
      const angle = (simStepRef.current * 0.35) % (Math.PI * 2);
      const dLat = Math.cos(angle) * 0.00042;
      const dLng = Math.sin(angle) * 0.00038;
      const nextLat = Number((target.latitude + dLat).toFixed(6));
      const nextLng = Number((target.longitude + dLng).toFixed(6));
      const heading = Math.round(((Math.atan2(dLng, dLat) * 180) / Math.PI + 360) % 360);
      const speed = 38 + Math.round(Math.abs(Math.sin(angle)) * 28);
      const nextToday = Number((Number(target.today_distance_km) + 0.08).toFixed(2));
      const nextTotal = Number((Number(target.total_distance_km) + 0.08).toFixed(2));
      const nextRoute = [
        ...(Array.isArray(target.route_history) ? target.route_history.slice(-39) : []),
        { latitude: nextLat, longitude: nextLng },
      ];

      if (supabase) {
        await supabase
          .from('vehicles')
          .update({
            status: 'running',
            online: true,
            ignition: true,
            speed_kmh: speed,
            latitude: nextLat,
            longitude: nextLng,
            heading,
            today_distance_km: nextToday,
            total_distance_km: nextTotal,
            fuel_today_l: Number((nextToday * 0.085).toFixed(2)),
            route_history: nextRoute,
            last_updated_iso: new Date().toISOString(),
          })
          .eq('id', target.id);
      }
    }, 2000);

    return () => clearInterval(timer);
  }, [simulating, vehicles, selectedVehicleId]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);

    const email = emailInput.trim().toLowerCase();
    const pass = passwordInput;

    try {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase
          .from('admin_users')
          .select('email, password_hash')
          .eq('email', email)
          .maybeSingle();

        if (data && data.password_hash === pass) {
          localStorage.setItem('enigma_admin_email', email);
          setAuthedEmail(email);
          setLoggingIn(false);
          return;
        }
      }

      if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
        localStorage.setItem('enigma_admin_email', email);
        setAuthedEmail(email);
      } else {
        setLoginError('Invalid administrator email or password.');
      }
    } catch {
      if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
        localStorage.setItem('enigma_admin_email', email);
        setAuthedEmail(email);
      } else {
        setLoginError('Unable to verify credentials.');
      }
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('enigma_admin_email');
    setAuthedEmail(null);
    setSimulating(false);
  };

  const toggleVehicleIgnition = async (veh: Vehicle) => {
    if (!supabase) {
      showError('Supabase is not connected. Add env vars in Vercel and Redeploy.');
      return;
    }
    const nextIgn = !veh.ignition;
    const nextStatus: VehicleStatus = nextIgn ? 'running' : 'stopped';
    const { error } = await supabase
      .from('vehicles')
      .update({
        ignition: nextIgn,
        status: nextStatus,
        speed_kmh: nextIgn ? 42 : 0,
        last_updated_iso: new Date().toISOString(),
      })
      .eq('id', veh.id);
    if (error) showError(`Ignition update failed: ${error.message}`);
    else {
      showSuccess(`${veh.plate} ignition turned ${nextIgn ? 'ON' : 'OFF'}.`);
      void loadAll();
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      showError(
        'Supabase is not connected. Add EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_ANON_KEY in Vercel and Redeploy.',
      );
      return;
    }
    if (!newPlate.trim() || !newImei.trim()) {
      showError('Please enter both Name/Plate and Identifier (IMEI).');
      return;
    }
    if (profiles.length === 0) {
      showError('Create at least one user account first (or run supabase/schema.sql).');
      return;
    }
    const id = `veh-${newPlate.trim().toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`;
    const targetUserId = profiles.some((p) => p.id === newAssignedUserId)
      ? newAssignedUserId
      : profiles[0].id;
    const assignedProfile = profiles.find((p) => p.id === targetUserId);
    const { error } = await supabase.from('vehicles').insert({
      id,
      user_id: targetUserId,
      imei: newImei.trim(),
      device_model: newDeviceModel.trim() || 'GT06N',
      sim_number: newSimNumber.trim(),
      plate: newPlate.trim().toUpperCase(),
      driver_name:
        newDriver.trim().toUpperCase() || assignedProfile?.name || 'DRIVER',
      model_label: 'Sedan Tracker',
      company_tag: 'Co.',
      status: 'stopped',
      online: true,
      speed_kmh: 0,
      speed_limit_kmh: parseInt(newLimit, 10) || 110,
      ignition: false,
      today_distance_km: 0,
      total_distance_km: 0,
      car_voltage: 12.6,
      device_voltage: 3.98,
      amc_days_installed: 1,
      amc_days_left: 364,
      amc_due_rs: 0,
      address: `${newArea.trim()}, Punjab`,
      short_area: newArea.trim() || 'Minchinabad Tehsil',
      latitude: 30.1636 + (Math.random() - 0.5) * 0.01,
      longitude: 73.5685 + (Math.random() - 0.5) * 0.01,
      heading: 0,
      fuel_today_l: 0,
      parked_duration_minutes: 0,
      today_places: [],
      yesterday_places: [],
      route_history: [],
    });
    if (error) {
      showError(`Could not add vehicle: ${error.message}`);
      return;
    }
    setNewPlate('');
    setNewImei('');
    setNewSimNumber('');
    setNewDriver('');
    setAddModalTab('required');
    setShowAddVehicle(false);
    showSuccess('Device added and synced to Supabase!');
    void loadAll();
  };

  const handleDeleteVehicle = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('vehicles').delete().eq('id', id);
    if (error) showError(`Delete failed: ${error.message}`);
    else {
      showSuccess('Vehicle deleted.');
      void loadAll();
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      showError(
        'Supabase is not connected. Add EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_ANON_KEY in Vercel and Redeploy.',
      );
      return;
    }
    if (!newUserName.trim() || !newUsername.trim() || !newUserPassword.trim()) {
      showError('Please enter Name, Username, and Password.');
      return;
    }
    const cleanUsername = newUsername.trim().toLowerCase().replace(/\s+/g, '');
    const { error } = await supabase.from('profiles').insert({
      id: cleanUsername,
      name: newUserName.trim().toUpperCase(),
      username: cleanUsername,
      password_hash: newUserPassword,
      email: newUserEmail.trim() || `${cleanUsername}@enigmatrack.com`,
      avatar_letter: newUserName.trim()[0].toUpperCase(),
    });
    if (error) {
      showError(`Could not create user: ${error.message}`);
      return;
    }
    const { error: settingsErr } = await supabase
      .from('user_settings')
      .upsert({ user_id: cleanUsername });
    if (settingsErr) {
      showError(`User created, but settings failed: ${settingsErr.message}`);
      return;
    }
    setNewUserName('');
    setNewUsername('');
    setNewUserPassword('');
    setNewUserEmail('');
    showSuccess(`User @${cleanUsername} created and synced!`);
    void loadAll();
  };

  const handleDeleteUser = async (id: string) => {
    if (!supabase || id === 'umer138') return;
    const { error } = await supabase.from('profiles').delete().eq('id', id);
    if (error) showError(`Delete user failed: ${error.message}`);
    else {
      showSuccess(`User @${id} removed.`);
      void loadAll();
    }
  };

  const handleBroadcastAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      showError('Supabase is not connected.');
      return;
    }
    if (!alertTitle.trim() || !alertMsg.trim()) return;
    const targetVeh = vehicles.find((v) => v.id === alertVehicleId) ?? vehicles[0];
    const targetUserId = targetVeh?.user_id ?? profiles[0]?.id;
    if (!targetUserId) {
      showError('No user account found to receive alert.');
      return;
    }
    const { error } = await supabase.from('alerts').insert({
      id: `alt-${Date.now()}`,
      user_id: targetUserId,
      vehicle_plate: targetVeh?.plate ?? 'SYSTEM',
      title: alertTitle.trim(),
      message: alertMsg.trim(),
      type: alertType,
      read: false,
      timestamp_iso: new Date().toISOString(),
    });
    if (error) showError(`Alert failed: ${error.message}`);
    else {
      setAlertTitle('');
      setAlertMsg('');
      showSuccess('Alert sent to mobile app!');
      void loadAll();
    }
  };

  const handleMarkAlertRead = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('alerts').update({ read: true }).eq('id', id);
    if (error) showError(`Mark read failed: ${error.message}`);
    else void loadAll();
  };

  const handleDeleteAlert = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('alerts').delete().eq('id', id);
    if (error) showError(`Delete alert failed: ${error.message}`);
    else void loadAll();
  };

  const handleAddGeofence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      showError('Supabase is not connected.');
      return;
    }
    if (!geoName.trim()) return;
    const targetUserId = profiles.some((p) => p.id === geoUserId)
      ? geoUserId
      : profiles[0]?.id;
    if (!targetUserId) {
      showError('Create a user account first.');
      return;
    }
    const veh = vehicles.find((v) => v.user_id === targetUserId) ?? vehicles[0];
    const { error } = await supabase.from('geofences').insert({
      id: `geo-${Date.now()}`,
      user_id: targetUserId,
      name: geoName.trim(),
      latitude: veh?.latitude ?? 30.1636,
      longitude: veh?.longitude ?? 73.5685,
      radius_meters: Math.max(100, parseInt(geoRadius, 10) || 500),
      active: true,
      alert_on_enter: true,
      alert_on_exit: true,
    });
    if (error) showError(`Could not create geofence: ${error.message}`);
    else {
      setGeoName('');
      showSuccess('Geofence created and synced!');
      void loadAll();
    }
  };

  const handleAddOilChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      showError('Supabase is not connected.');
      return;
    }
    if (!oilBrand.trim()) return;
    const targetVeh = vehicles.find((v) => v.id === oilVehicleId) ?? vehicles[0];
    if (!targetVeh) {
      showError('Add a vehicle first before logging oil changes.');
      return;
    }
    const odo = parseFloat(oilOdo) || Number(targetVeh.total_distance_km) || 0;
    const { error } = await supabase.from('oil_changes').insert({
      id: `oil-${Date.now()}`,
      user_id: targetVeh.user_id,
      vehicle_id: targetVeh.id,
      date: new Date().toISOString().slice(0, 10),
      odometer_km: Math.round(odo),
      next_due_km: Math.round(odo + 3000),
      oil_brand: oilBrand.trim(),
      cost_rs: parseInt(oilCost, 10) || 6800,
      notes: 'Added from Admin Portal.',
    });
    if (error) showError(`Oil log failed: ${error.message}`);
    else {
      setOilBrand('');
      setOilOdo('');
      showSuccess('Oil change logged and synced!');
      void loadAll();
    }
  };

  const handleToggleGeofence = async (geo: Geofence) => {
    if (!supabase) return;
    const { error } = await supabase
      .from('geofences')
      .update({ active: !geo.active })
      .eq('id', geo.id);
    if (error) showError(`Toggle failed: ${error.message}`);
    else void loadAll();
  };

  const handleDeleteGeofence = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from('geofences').delete().eq('id', id);
    if (error) showError(`Delete geofence failed: ${error.message}`);
    else void loadAll();
  };

  const handleSaveFuelPrices = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      showError('Supabase is not connected.');
      return;
    }
    const { error } = await supabase.from('fuel_prices').upsert({
      id: fuelPrice.id || 'pk-default',
      petrol_pkr: parseFloat(petrolInput) || 252.1,
      diesel_pkr: parseFloat(dieselInput) || 258.43,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      showError(`Fuel price update failed: ${error.message}`);
    } else {
      setFuelSavedMsg('Updated & synced to all mobile apps!');
      showSuccess('Fuel prices synced!');
      setTimeout(() => setFuelSavedMsg(''), 3000);
      void loadAll();
    }
  };

  const stats = useMemo(() => {
    return {
      total: vehicles.length,
      online: vehicles.filter((v) => v.online).length,
      running: vehicles.filter((v) => v.status === 'running').length,
      stopped: vehicles.filter((v) => v.status === 'stopped').length,
      unreadAlerts: alerts.filter((a) => !a.read).length,
    };
  }, [vehicles, alerts]);

  const statusBadgeClass = (status: VehicleStatus) => {
    if (status === 'running') return 'badge-running';
    if (status === 'idle') return 'badge-idle';
    return 'badge-stopped';
  };

  if (!authedEmail) {
    return (
      <div className="login-shell">
        <form className="login-card" onSubmit={handleLogin}>
          <div className="brand-mark">
            <div className="brand-icon">
              <MapPin size={24} />
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>Enigma Track</div>
              <div style={{ fontSize: 12, color: '#6B7280' }}>
                Fleet Management &amp; GPS Admin Portal
              </div>
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
              Admin Email
            </label>
            <input
              type="email"
              className="input"
              placeholder="shahidhussain1000@gmail.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
            />
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
              Password
            </label>
            <input
              type="password"
              className="input"
              placeholder="••••••••••••"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              required
            />
          </div>

          {loginError && (
            <div
              style={{
                background: '#FEF2F2',
                color: '#DC2626',
                fontSize: 13,
                padding: '9px 12px',
                borderRadius: 10,
                marginBottom: 14,
              }}
            >
              {loginError}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px 16px', fontSize: 14 }}
            disabled={loggingIn}
          >
            {loggingIn ? 'Signing in...' : 'Sign In to Admin Portal'}
          </button>

          <div style={{ marginTop: 16, fontSize: 12, color: '#9CA3AF', textAlign: 'center' }}>
            Synced with Supabase Realtime · Enigma Track v1.0.0
          </div>
        </form>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'monitor', label: 'Live Monitor', icon: <Activity size={18} /> },
    { id: 'vehicles', label: 'Vehicles & Devices', icon: <Car size={18} /> },
    { id: 'users', label: 'Users & Accounts', icon: <Users size={18} /> },
    { id: 'alerts', label: `Alerts (${stats.unreadAlerts})`, icon: <Bell size={18} /> },
    { id: 'geofences', label: 'Geofences', icon: <MapPin size={18} /> },
    { id: 'reports', label: 'Reports & Oil', icon: <Wrench size={18} /> },
    { id: 'fuel', label: 'Fuel Prices (PKR)', icon: <Fuel size={18} /> },
  ];

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '4px 8px' }}>
          <div className="brand-icon" style={{ width: 38, height: 38, borderRadius: 11 }}>
            <MapPin size={20} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>Enigma Track</div>
            <div style={{ fontSize: 11, color: '#9CA3AF' }}>Admin Console</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid #1F2937', paddingTop: 14, fontSize: 12, color: '#9CA3AF' }}>
          <div style={{ marginBottom: 8, wordBreak: 'break-all' }}>{authedEmail}</div>
          <button
            className="btn btn-secondary"
            style={{ width: '100%', background: '#1F2937', color: '#F9FAFB', borderColor: '#374151' }}
            onClick={handleLogout}
          >
            <LogOut size={15} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
              {navItems.find((n) => n.id === activeTab)?.label}
            </h2>
            <span
              className={`badge ${
                syncState === 'synced'
                  ? 'badge-running'
                  : syncState === 'error'
                  ? 'badge-stopped'
                  : 'badge-idle'
              }`}
            >
              <Radio size={12} />
              {syncState === 'synced'
                ? 'Supabase Realtime Synced'
                : syncState === 'local'
                ? 'Local Mode'
                : syncState === 'error'
                ? 'Sync Error'
                : 'Connecting...'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              className={`btn ${simulating ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setSimulating((s) => !s)}
            >
              {simulating ? <Square size={14} /> : <Play size={14} />}
              {simulating ? 'Stop Live GPS Sim' : 'Simulate Live GPS'}
            </button>
            <button className="btn btn-secondary" onClick={() => void loadAll()}>
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>
        </header>

        <main className="content">
          {actionFeedback && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontWeight: 600,
                fontSize: 13,
                background: actionFeedback.type === 'error' ? '#FEF2F2' : '#ECFDF5',
                color: actionFeedback.type === 'error' ? '#DC2626' : '#16A34A',
                border: `1px solid ${actionFeedback.type === 'error' ? '#FECACA' : '#BBF7D0'}`,
              }}
            >
              <span>{actionFeedback.text}</span>
              <button
                onClick={() => setActionFeedback(null)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontSize: 16,
                  color: 'inherit',
                }}
              >
                ×
              </button>
            </div>
          )}

          {/* Stats Strip */}
          <div className="stats-grid">
            <div className="card">
              <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>Total Fleet</div>
              <div style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>{stats.total}</div>
            </div>
            <div className="card">
              <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>Online Devices</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#2563EB', marginTop: 4 }}>
                {stats.online}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>Running</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#16A34A', marginTop: 4 }}>
                {stats.running}
              </div>
            </div>
            <div className="card">
              <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>Stopped</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#DC2626', marginTop: 4 }}>
                {stats.stopped}
              </div>
            </div>
          </div>

          {activeTab === 'monitor' && (
            <div className="monitor-grid">
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 15 }}>Active Vehicles</strong>
                  <button
                    className="btn btn-secondary"
                    style={{ padding: '6px 10px', fontSize: 12 }}
                    onClick={() => setShowRoutes((r) => !r)}
                  >
                    <Route size={13} />
                    {showRoutes ? 'Hide Route' : 'Show Route'}
                  </button>
                </div>

                {vehicles.length === 0 ? (
                  <div style={{ fontSize: 13, color: '#6B7280', padding: '12px 0' }}>
                    No vehicles loaded yet. Add a device in Vehicles &amp; Devices.
                  </div>
                ) : (
                  vehicles.map((veh) => (
                    <div
                      key={veh.id}
                      onClick={() => setSelectedVehicleId(veh.id)}
                      style={{
                        padding: 12,
                        borderRadius: 12,
                        border:
                          selectedVehicleId === veh.id
                            ? '2px solid #D92B3A'
                            : '1px solid #E5E7EB',
                        cursor: 'pointer',
                        background: selectedVehicleId === veh.id ? '#FFFBFB' : '#fff',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong>{veh.plate}</strong>
                        <span className={`badge ${statusBadgeClass(veh.status)}`}>
                          {veh.status.toUpperCase()}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                        Driver: {veh.driver_name} · {veh.speed_kmh} km/h · Ign:{' '}
                        {veh.ignition ? 'ON' : 'OFF'}
                      </div>
                      <div style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>
                        {veh.address}
                      </div>
                      <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-secondary"
                          style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            void toggleVehicleIgnition(veh);
                          }}
                        >
                          <Key size={13} />
                          {veh.ignition ? 'Turn OFF' : 'Turn ON'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="card" style={{ padding: 10, minHeight: 500 }}>
                <FleetMap
                  vehicles={vehicles}
                  geofences={geofences}
                  selectedVehicleId={selectedVehicleId}
                  onSelectVehicle={setSelectedVehicleId}
                  showRoutes={showRoutes}
                />
              </div>
            </div>
          )}

          {activeTab === 'vehicles' && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <strong style={{ fontSize: 16 }}>Fleet Vehicles &amp; GPS Devices ({vehicles.length})</strong>
                <button className="btn btn-primary" onClick={() => setShowAddVehicle(true)}>
                  <Plus size={15} />
                  Add Device
                </button>
              </div>

              {showAddVehicle && (
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: 16,
                  }}
                >
                  <form
                    onSubmit={handleAddVehicle}
                    style={{
                      width: '100%',
                      maxWidth: 520,
                      background: '#fff',
                      borderRadius: 16,
                      boxShadow: '0 20px 50px rgba(15, 23, 42, 0.2)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '18px 22px',
                        borderBottom: '1px solid #E5E7EB',
                      }}
                    >
                      <strong style={{ fontSize: 17 }}>Add Device</strong>
                      <button
                        type="button"
                        onClick={() => setShowAddVehicle(false)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          fontSize: 20,
                          cursor: 'pointer',
                          color: '#6B7280',
                        }}
                      >
                        ×
                      </button>
                    </div>

                    <div style={{ display: 'flex', borderBottom: '1px solid #E5E7EB', padding: '0 22px', gap: 20 }}>
                      <button
                        type="button"
                        onClick={() => setAddModalTab('required')}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          padding: '12px 4px',
                          fontWeight: 700,
                          fontSize: 14,
                          cursor: 'pointer',
                          color: addModalTab === 'required' ? '#2563EB' : '#6B7280',
                          borderBottom:
                            addModalTab === 'required' ? '2px solid #2563EB' : '2px solid transparent',
                        }}
                      >
                        Required
                      </button>
                      <button
                        type="button"
                        onClick={() => setAddModalTab('extra')}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          padding: '12px 4px',
                          fontWeight: 700,
                          fontSize: 14,
                          cursor: 'pointer',
                          color: addModalTab === 'extra' ? '#2563EB' : '#6B7280',
                          borderBottom:
                            addModalTab === 'extra' ? '2px solid #2563EB' : '2px solid transparent',
                        }}
                      >
                        Extra
                      </button>
                    </div>

                    <div style={{ padding: 22, display: 'grid', gap: 14 }}>
                      {addModalTab === 'required' ? (
                        <>
                          <div>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                              Name <span style={{ color: '#DC2626' }}>*</span>
                            </label>
                            <input
                              className="input"
                              placeholder="e.g. Truck 01 or AYV-138"
                              value={newPlate}
                              onChange={(e) => setNewPlate(e.target.value)}
                              required
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                              Identifier <span style={{ color: '#DC2626' }}>*</span>
                            </label>
                            <input
                              className="input"
                              placeholder="Unique ID or 15-digit IMEI"
                              value={newImei}
                              onChange={(e) => setNewImei(e.target.value)}
                              required
                            />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                              Assign to User Account
                            </label>
                            <select
                              className="input"
                              value={newAssignedUserId}
                              onChange={(e) => setNewAssignedUserId(e.target.value)}
                            >
                              {profiles.length === 0 ? (
                                <option value="">No users yet — create a user first</option>
                              ) : (
                                profiles.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name} (@{p.username})
                                  </option>
                                ))
                              )}
                            </select>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                              Driver / Owner Name
                            </label>
                            <input
                              className="input"
                              placeholder="e.g. UMER"
                              value={newDriver}
                              onChange={(e) => setNewDriver(e.target.value)}
                            />
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            <div>
                              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                Tracker Model
                              </label>
                              <select
                                className="input"
                                value={newDeviceModel}
                                onChange={(e) => setNewDeviceModel(e.target.value)}
                              >
                                <option value="GT06N">GT06N / Concox</option>
                                <option value="Teltonika FMB920">Teltonika FMB920</option>
                                <option value="Coban TK103">Coban TK103</option>
                                <option value="Sinotrack ST-901">Sinotrack ST-901</option>
                              </select>
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                SIM Number
                              </label>
                              <input
                                className="input"
                                placeholder="+923001234567"
                                value={newSimNumber}
                                onChange={(e) => setNewSimNumber(e.target.value)}
                              />
                            </div>
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                            <div>
                              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                Speed Limit (km/h)
                              </label>
                              <input
                                className="input"
                                type="number"
                                value={newLimit}
                                onChange={(e) => setNewLimit(e.target.value)}
                              />
                            </div>
                            <div>
                              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6 }}>
                                City / Tehsil
                              </label>
                              <input
                                className="input"
                                value={newArea}
                                onChange={(e) => setNewArea(e.target.value)}
                              />
                            </div>
                          </div>
                        </>
                      )}
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-end',
                        gap: 10,
                        padding: '14px 22px',
                        borderTop: '1px solid #E5E7EB',
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowAddVehicle(false)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary" style={{ background: '#2563EB' }}>
                        Save Device
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Plate / Name</th>
                      <th>IMEI</th>
                      <th>Model</th>
                      <th>Owner</th>
                      <th>Status</th>
                      <th>Speed / Limit</th>
                      <th>Ignition</th>
                      <th>Odometer</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {vehicles.map((v) => (
                      <tr key={v.id}>
                        <td><strong>{v.plate}</strong></td>
                        <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{v.imei ?? '—'}</td>
                        <td>{v.device_model ?? 'GT06N'}</td>
                        <td>{v.driver_name} (@{v.user_id})</td>
                        <td>
                          <span className={`badge ${statusBadgeClass(v.status)}`}>
                            {v.status.toUpperCase()}
                          </span>
                        </td>
                        <td>{v.speed_kmh} / {v.speed_limit_kmh} km/h</td>
                        <td>{v.ignition ? 'ON' : 'OFF'}</td>
                        <td>{Number(v.total_distance_km).toFixed(2)} km</td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '5px 10px', fontSize: 12 }}
                            onClick={() => void toggleVehicleIgnition(v)}
                          >
                            <Navigation size={12} />
                            {v.ignition ? 'Stop' : 'Start'}
                          </button>
                          <button
                            className="btn btn-danger"
                            style={{ padding: '5px 10px', fontSize: 12 }}
                            onClick={() => void handleDeleteVehicle(v.id)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div style={{ display: 'grid', gap: 16 }}>
              <form
                onSubmit={handleAddUser}
                className="card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: 10,
                  alignItems: 'center',
                }}
              >
                <input
                  className="input"
                  placeholder="Full Name (e.g. ALI KHAN)"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  required
                />
                <input
                  className="input"
                  placeholder="Username (e.g. ali402)"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  required
                />
                <input
                  className="input"
                  placeholder="App Password"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  required
                />
                <input
                  className="input"
                  placeholder="Email (optional)"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  <Plus size={15} /> Create User
                </button>
              </form>

              <div className="card table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Username</th>
                      <th>App Password</th>
                      <th>Email</th>
                      <th>Vehicles</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profiles.map((p) => {
                      const count = vehicles.filter((v) => v.user_id === p.id).length;
                      return (
                        <tr key={p.id}>
                          <td><strong>{p.name}</strong></td>
                          <td>@{p.username}</td>
                          <td style={{ fontFamily: 'monospace', fontSize: 12 }}>
                            {p.password_hash ?? '123456'}
                          </td>
                          <td>{p.email}</td>
                          <td><span className="badge badge-running">{count} devices</span></td>
                          <td>
                            {p.id !== 'umer138' && (
                              <button
                                className="btn btn-danger"
                                style={{ padding: '5px 10px', fontSize: 12 }}
                                onClick={() => void handleDeleteUser(p.id)}
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'alerts' && (
            <div style={{ display: 'grid', gap: 16 }}>
              <form
                onSubmit={handleBroadcastAlert}
                className="card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: 10,
                }}
              >
                <select
                  className="input"
                  value={alertVehicleId}
                  onChange={(e) => setAlertVehicleId(e.target.value)}
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plate} (@{v.user_id})
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  placeholder="Alert Title"
                  value={alertTitle}
                  onChange={(e) => setAlertTitle(e.target.value)}
                  required
                />
                <input
                  className="input"
                  placeholder="Alert message (pushes live to mobile app)"
                  value={alertMsg}
                  onChange={(e) => setAlertMsg(e.target.value)}
                  required
                />
                <select
                  className="input"
                  value={alertType}
                  onChange={(e) => setAlertType(e.target.value)}
                >
                  <option value="system">System</option>
                  <option value="ignition">Ignition</option>
                  <option value="speed">Overspeed</option>
                  <option value="geofence">Geofence</option>
                  <option value="battery">Battery</option>
                </select>
                <button type="submit" className="btn btn-primary">
                  Send Alert
                </button>
              </form>

              <div className="card table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      <th>Title</th>
                      <th>Message</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {alerts.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.vehicle_plate}</strong></td>
                        <td>{a.title}</td>
                        <td>{a.message}</td>
                        <td>{a.type}</td>
                        <td>
                          <span className={`badge ${a.read ? 'badge-inactive' : 'badge-stopped'}`}>
                            {a.read ? 'Read' : 'Unread'}
                          </span>
                        </td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          {!a.read && (
                            <button
                              className="btn btn-secondary"
                              style={{ padding: '5px 10px', fontSize: 12 }}
                              onClick={() => void handleMarkAlertRead(a.id)}
                            >
                              Mark Read
                            </button>
                          )}
                          <button
                            className="btn btn-danger"
                            style={{ padding: '5px 10px', fontSize: 12 }}
                            onClick={() => void handleDeleteAlert(a.id)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'geofences' && (
            <div style={{ display: 'grid', gap: 16 }}>
              <form
                onSubmit={handleAddGeofence}
                className="card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: 10,
                }}
              >
                <select
                  className="input"
                  value={geoUserId}
                  onChange={(e) => setGeoUserId(e.target.value)}
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (@{p.username})
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  placeholder="Geofence Zone Name"
                  value={geoName}
                  onChange={(e) => setGeoName(e.target.value)}
                  required
                />
                <input
                  className="input"
                  type="number"
                  placeholder="Radius (meters)"
                  value={geoRadius}
                  onChange={(e) => setGeoRadius(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  <Plus size={15} /> Create Geofence
                </button>
              </form>

              <div className="card table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Zone Name</th>
                      <th>User</th>
                      <th>Coordinates</th>
                      <th>Radius</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {geofences.map((g) => (
                      <tr key={g.id}>
                        <td><strong>{g.name}</strong></td>
                        <td>@{g.user_id}</td>
                        <td>{g.latitude.toFixed(4)}, {g.longitude.toFixed(4)}</td>
                        <td>{g.radius_meters} m</td>
                        <td>
                          <span className={`badge ${g.active ? 'badge-running' : 'badge-stopped'}`}>
                            {g.active ? 'Active' : 'Disabled'}
                          </span>
                        </td>
                        <td style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '5px 10px', fontSize: 12 }}
                            onClick={() => void handleToggleGeofence(g)}
                          >
                            {g.active ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            className="btn btn-danger"
                            style={{ padding: '5px 10px', fontSize: 12 }}
                            onClick={() => void handleDeleteGeofence(g.id)}
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div style={{ display: 'grid', gap: 16 }}>
              <form
                onSubmit={handleAddOilChange}
                className="card"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                  gap: 10,
                }}
              >
                <select
                  className="input"
                  value={oilVehicleId}
                  onChange={(e) => setOilVehicleId(e.target.value)}
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.plate} ({v.driver_name})
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  placeholder="Oil Brand (e.g. Shell Helix 10W-40)"
                  value={oilBrand}
                  onChange={(e) => setOilBrand(e.target.value)}
                  required
                />
                <input
                  className="input"
                  type="number"
                  placeholder="Odometer (km)"
                  value={oilOdo}
                  onChange={(e) => setOilOdo(e.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  placeholder="Cost (PKR)"
                  value={oilCost}
                  onChange={(e) => setOilCost(e.target.value)}
                />
                <button type="submit" className="btn btn-primary">
                  <Plus size={15} /> Log Oil Change
                </button>
              </form>

              <div className="card table-wrap">
                <strong style={{ display: 'block', marginBottom: 14, fontSize: 16 }}>
                  Oil Change &amp; Maintenance Logs ({oilChanges.length})
                </strong>
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Vehicle ID</th>
                      <th>Oil Brand</th>
                      <th>Odometer</th>
                      <th>Next Due</th>
                      <th>Cost (PKR)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {oilChanges.map((o) => (
                      <tr key={o.id}>
                        <td>{o.date}</td>
                        <td>{o.vehicle_id}</td>
                        <td><strong>{o.oil_brand}</strong></td>
                        <td>{o.odometer_km} km</td>
                        <td>{o.next_due_km} km</td>
                        <td>Rs {o.cost_rs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'fuel' && (
            <form onSubmit={handleSaveFuelPrices} className="card" style={{ maxWidth: 520 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <ShieldCheck size={20} color="#D92B3A" />
                <strong style={{ fontSize: 16 }}>
                  Fuel Prices (PKR) — Synced to Mobile Dashboard
                </strong>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                  Petrol / Liter (Rs)
                </label>
                <input
                  className="input"
                  type="number"
                  step="0.01"
                  value={petrolInput}
                  onChange={(e) => setPetrolInput(e.target.value)}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                  Diesel / Liter (Rs)
                </label>
                <input
                  className="input"
                  type="number"
                  step="0.01"
                  value={dieselInput}
                  onChange={(e) => setDieselInput(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Update &amp; Sync Fuel Prices
              </button>

              {fuelSavedMsg && (
                <div style={{ marginTop: 12, color: '#16A34A', fontSize: 13, fontWeight: 600 }}>
                  {fuelSavedMsg}
                </div>
              )}
            </form>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
