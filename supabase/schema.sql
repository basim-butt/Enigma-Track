-- Enigma Track — Supabase PostgreSQL + Realtime Schema
-- Run this entire script in your Supabase Dashboard -> SQL Editor.

create extension if not exists "pgcrypto";

-- 1. Profiles
create table if not exists public.profiles (
  id text primary key,
  name text not null,
  username text not null unique,
  password_hash text not null default '123456',
  email text not null,
  avatar_letter text not null default 'U',
  updated_at timestamptz not null default now()
);
alter table public.profiles add column if not exists password_hash text not null default '123456';

-- 2. User Settings (synced across devices in realtime)
create table if not exists public.user_settings (
  user_id text primary key references public.profiles(id) on delete cascade,
  speed_unit text not null default 'km/h',
  distance_unit text not null default 'km',
  time_format text not null default '12h',
  speedometer text not null default 'digital',
  notifications_enabled boolean not null default true,
  notification_sound text not null default 'Device Default',
  notification_language text not null default 'ur',
  voice_notifications_enabled boolean not null default true,
  voice_alert_triggers jsonb not null default '{"ignitionOn":true,"ignitionOff":true,"overspeed":true,"geofence":true,"lowBattery":false}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Vehicles (live GPS telemetry + route history)
create table if not exists public.vehicles (
  id text primary key,
  user_id text not null references public.profiles(id) on delete cascade,
  imei text unique,
  device_model text not null default 'GT06',
  sim_number text not null default '',
  plate text not null,
  driver_name text not null,
  model_label text not null default 'Sedan Tracker',
  company_tag text not null default 'Co.',
  status text not null default 'stopped',
  online boolean not null default true,
  speed_kmh numeric not null default 0,
  speed_limit_kmh numeric not null default 110,
  ignition boolean not null default false,
  today_distance_km numeric not null default 0,
  total_distance_km numeric not null default 173.25,
  car_voltage numeric not null default 12.6,
  device_voltage numeric not null default 3.94,
  amc_days_installed integer not null default 2,
  amc_days_left integer not null default 363,
  amc_due_rs numeric not null default 0,
  address text not null,
  short_area text not null,
  latitude double precision not null,
  longitude double precision not null,
  heading integer not null default 0,
  fuel_today_l numeric not null default 0,
  parked_duration_minutes integer not null default 0,
  today_places jsonb not null default '[]'::jsonb,
  yesterday_places jsonb not null default '[]'::jsonb,
  route_history jsonb not null default '[]'::jsonb,
  last_updated_iso timestamptz not null default now()
);
alter table public.vehicles add column if not exists imei text;
create unique index if not exists vehicles_imei_unique_idx on public.vehicles (imei) where imei is not null;
alter table public.vehicles add column if not exists device_model text not null default 'GT06';
alter table public.vehicles add column if not exists sim_number text not null default '';

-- 4. Geofences
create table if not exists public.geofences (
  id text primary key,
  user_id text not null references public.profiles(id) on delete cascade,
  name text not null,
  latitude double precision not null,
  longitude double precision not null,
  radius_meters integer not null default 500,
  active boolean not null default true,
  alert_on_enter boolean not null default true,
  alert_on_exit boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Alerts
create table if not exists public.alerts (
  id text primary key,
  user_id text not null references public.profiles(id) on delete cascade,
  vehicle_plate text not null,
  title text not null,
  message text not null,
  type text not null default 'system',
  read boolean not null default false,
  timestamp_iso timestamptz not null default now()
);

-- 6. Oil Changes
create table if not exists public.oil_changes (
  id text primary key,
  user_id text not null references public.profiles(id) on delete cascade,
  vehicle_id text not null references public.vehicles(id) on delete cascade,
  date text not null,
  odometer_km numeric not null,
  next_due_km numeric not null,
  oil_brand text not null,
  cost_rs numeric not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- 7. Fuel Prices (PKR)
create table if not exists public.fuel_prices (
  id text primary key,
  petrol_pkr numeric not null,
  diesel_pkr numeric not null,
  updated_at timestamptz not null default now()
);

-- 8. Admin Portal Users
create table if not exists public.admin_users (
  email text primary key,
  password_hash text not null,
  full_name text not null default 'Fleet Administrator',
  role text not null default 'superadmin',
  created_at timestamptz not null default now()
);

-- Grant table & sequence access to anon and authenticated roles (required by PostgREST / Supabase API)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;

-- Enable Row Level Security (permissive starter policies; tighten with auth.uid() when adding Supabase Auth login)
alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.vehicles enable row level security;
alter table public.geofences enable row level security;
alter table public.alerts enable row level security;
alter table public.oil_changes enable row level security;
alter table public.fuel_prices enable row level security;
alter table public.admin_users enable row level security;

do $$
declare
  tbl text;
begin
  foreach tbl in array array['profiles','user_settings','vehicles','geofences','alerts','oil_changes','fuel_prices','admin_users']
  loop
    execute format('alter table public.%I replica identity full', tbl);
    execute format('drop policy if exists "Allow anon all %I" on public.%I', tbl, tbl);
    execute format('create policy "Allow anon all %I" on public.%I for all to anon, authenticated using (true) with check (true)', tbl, tbl);
  end loop;
end $$;

-- Enable Supabase Realtime for every table (idempotent)
do $$
declare
  tbl text;
begin
  foreach tbl in array array['profiles','user_settings','vehicles','geofences','alerts','oil_changes','fuel_prices']
  loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    exception when duplicate_object then
      null;
    end;
  end loop;
end $$;

-- Seed Initial Data (UMER + AYV-138)
insert into public.profiles (id, name, username, password_hash, email, avatar_letter)
values ('umer138', 'UMER', 'umer138', '123456', 'support@enigmatrack.com', 'U')
on conflict (id) do nothing;

insert into public.user_settings (user_id)
values ('umer138')
on conflict (user_id) do nothing;

insert into public.vehicles (
  id, user_id, imei, device_model, sim_number, plate, driver_name, model_label, company_tag, status, online,
  speed_kmh, speed_limit_kmh, ignition, today_distance_km, total_distance_km,
  car_voltage, device_voltage, amc_days_installed, amc_days_left, amc_due_rs,
  address, short_area, latitude, longitude, heading, fuel_today_l, parked_duration_minutes,
  today_places, yesterday_places, route_history
) values (
  'veh-ayv-138', 'umer138', '356824110098765', 'GT06N', '+923001234567', 'AYV-138', 'UMER', 'Sedan Tracker', 'Co.', 'stopped', true,
  0, 110, false, 0.00, 173.25,
  12.6, 3.94, 2, 363, 0,
  'Tabqara, Minchinabad Tehsil, Bahawalnagar District, Punjab',
  'Minchinabad Tehsil',
  30.1636, 73.5685, 180, 0.00, 318,
  '["Tabqara, Minchinabad Tehsil","Jorki Sikhan Road, Minchinabad"]'::jsonb,
  '["Minchinabad City Bazaar","Bahawalnagar Link Road","Tabqara, Minchinabad Tehsil"]'::jsonb,
  '[{"latitude":30.1592,"longitude":73.5621},{"latitude":30.1605,"longitude":73.5639},{"latitude":30.1618,"longitude":73.5658},{"latitude":30.1627,"longitude":73.5671},{"latitude":30.1636,"longitude":73.5685}]'::jsonb
)
on conflict (id) do nothing;

insert into public.geofences (id, user_id, name, latitude, longitude, radius_meters, active, alert_on_enter, alert_on_exit)
values
  ('geo-1', 'umer138', 'Home Zone — Tabqara', 30.1636, 73.5685, 400, true, true, true),
  ('geo-2', 'umer138', 'Minchinabad Main Chowk', 30.1695, 73.5732, 600, true, false, true)
on conflict (id) do nothing;

insert into public.alerts (id, user_id, vehicle_plate, title, message, type, read, timestamp_iso)
values
  ('alt-1', 'umer138', 'AYV-138', 'Ignition OFF', 'AYV-138 engine turned OFF at Tabqara, Minchinabad Tehsil.', 'ignition', false, '2026-12-03T18:41:10Z'),
  ('alt-2', 'umer138', 'AYV-138', 'Geofence Entered', 'AYV-138 entered Home Zone (Minchinabad Tehsil).', 'geofence', false, '2026-12-03T18:38:04Z'),
  ('alt-3', 'umer138', 'AYV-138', 'Device Battery Healthy', 'Car battery 12.6V, backup tracker battery 3.94V.', 'battery', true, '2026-12-03T14:15:00Z')
on conflict (id) do nothing;

insert into public.oil_changes (id, user_id, vehicle_id, date, odometer_km, next_due_km, oil_brand, cost_rs, notes)
values (
  'oil-1', 'umer138', 'veh-ayv-138', '2026-12-01', 120, 3120,
  'Shell Helix HX7 10W-40', 6800, 'Oil filter replaced during tracker installation checkup.'
)
on conflict (id) do nothing;

insert into public.fuel_prices (id, petrol_pkr, diesel_pkr)
values ('pk-default', 252.10, 258.43)
on conflict (id) do nothing;

insert into public.admin_users (email, password_hash, full_name, role)
values ('shahidhussain1000@gmail.com', '03150000123#', 'Shahid Hussain', 'superadmin')
on conflict (email) do nothing;

-- RPC function for physical GPS hardware gateways (GT06 / Teltonika / Traccar forwarder)
-- Call via Supabase REST: POST /rest/v1/rpc/ingest_gps_ping
drop function if exists public.ingest_gps_ping(text, double precision, double precision, numeric, integer, boolean, numeric, numeric);
create or replace function public.ingest_gps_ping(
  p_imei text,
  p_lat double precision,
  p_lng double precision,
  p_speed_kmh numeric default 0,
  p_heading integer default 0,
  p_ignition boolean default false,
  p_car_voltage numeric default 12.6,
  p_device_voltage numeric default 3.94,
  p_address text default null
)
returns void
language plpgsql
security definer
as $$
declare
  v_status text;
  v_old_lat double precision;
  v_old_lng double precision;
  v_delta_km numeric := 0;
begin
  if p_ignition and p_speed_kmh > 2 then
    v_status := 'running';
  elsif p_ignition then
    v_status := 'idle';
  else
    v_status := 'stopped';
  end if;

  select latitude, longitude
  into v_old_lat, v_old_lng
  from public.vehicles
  where imei = p_imei
  limit 1;

  if v_old_lat is not null and v_old_lng is not null then
    v_delta_km := round(
      (6371 * acos(
        least(1.0, greatest(-1.0,
          cos(radians(v_old_lat)) * cos(radians(p_lat)) *
          cos(radians(p_lng) - radians(v_old_lng)) +
          sin(radians(v_old_lat)) * sin(radians(p_lat))
        ))
      ))::numeric,
      3
    );
    -- Ignore tiny GPS drift (< 15m) or impossible jumps (> 50km)
    if v_delta_km < 0.015 or v_delta_km > 50 then
      v_delta_km := 0;
    end if;
  end if;

  update public.vehicles
  set
    latitude = p_lat,
    longitude = p_lng,
    speed_kmh = p_speed_kmh,
    heading = p_heading,
    ignition = p_ignition,
    status = v_status,
    online = true,
    today_distance_km = round((coalesce(today_distance_km, 0) + v_delta_km)::numeric, 2),
    total_distance_km = round((coalesce(total_distance_km, 0) + v_delta_km)::numeric, 2),
    fuel_today_l = round(((coalesce(today_distance_km, 0) + v_delta_km) * 0.085)::numeric, 2),
    car_voltage = coalesce(p_car_voltage, car_voltage),
    device_voltage = coalesce(p_device_voltage, device_voltage),
    address = coalesce(nullif(p_address, ''), address),
    route_history = (
      select coalesce(jsonb_agg(elem), '[]'::jsonb)
      from (
        select elem
        from jsonb_array_elements(
          coalesce(route_history, '[]'::jsonb) || jsonb_build_array(jsonb_build_object('latitude', p_lat, 'longitude', p_lng))
        ) with ordinality as t(elem, ord)
        order by ord desc
        limit 40
      ) sub
    ),
    last_updated_iso = now()
  where imei = p_imei;
end;
$$;

grant execute on function public.ingest_gps_ping(text, double precision, double precision, numeric, integer, boolean, numeric, numeric, text) to anon, authenticated;

-- RPC function for Traccar event forwarding (ignition, overspeed, geofence, offline)
create or replace function public.ingest_traccar_event(
  p_imei text,
  p_title text,
  p_message text,
  p_type text default 'system',
  p_online boolean default true
)
returns void
language plpgsql
security definer
as $$
declare
  v_veh record;
begin
  select id, user_id, plate
  into v_veh
  from public.vehicles
  where imei = p_imei
  limit 1;

  if v_veh.id is null then
    return;
  end if;

  update public.vehicles
  set online = p_online,
      last_updated_iso = now()
  where id = v_veh.id;

  insert into public.alerts (
    id, user_id, vehicle_plate, title, message, type, read, timestamp_iso
  ) values (
    'alt-' || extract(epoch from clock_timestamp())::bigint::text || '-' || floor(random() * 1000)::int::text,
    v_veh.user_id,
    v_veh.plate,
    p_title,
    p_message,
    p_type,
    false,
    now()
  );
end;
$$;

grant execute on function public.ingest_traccar_event(text, text, text, text, boolean) to anon, authenticated;
