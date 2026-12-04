import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootEnvPath = path.resolve(__dirname, '..', '.env');

function loadRootEnv() {
  if (!fs.existsSync(rootEnvPath)) return;
  const lines = fs.readFileSync(rootEnvPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadRootEnv();

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
const SUPABASE_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
const HTTP_PORT = Number(process.env.GPS_HTTP_PORT || 8099);
const GT06_PORT = Number(process.env.GPS_TCP_PORT || 5023);
const ENABLE_DIRECT_GT06 = process.env.ENABLE_DIRECT_GT06 === 'true';

const TRACCAR_URL = (process.env.TRACCAR_URL || 'http://127.0.0.1:8082').replace(/\/$/, '');
const TRACCAR_USER = process.env.TRACCAR_USER || '';
const TRACCAR_PASSWORD = process.env.TRACCAR_PASSWORD || '';

if (!SUPABASE_URL || !SUPABASE_KEY || SUPABASE_URL.includes('YOUR_PROJECT_REF')) {
  console.error(
    '[Gateway] Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY in ../.env',
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  realtime: { params: { eventsPerSecond: 10 } },
});

// ---------------------------------------------------------------------------
// Supabase RPC Forwarders
// ---------------------------------------------------------------------------
async function forwardPingToSupabase({
  imei,
  lat,
  lng,
  speedKmh = 0,
  heading = 0,
  ignition = false,
  carVoltage = 12.6,
  deviceVoltage = 3.94,
  address = null,
}) {
  if (!imei || Number.isNaN(lat) || Number.isNaN(lng)) return;

  const { error } = await supabase.rpc('ingest_gps_ping', {
    p_imei: String(imei),
    p_lat: Number(lat),
    p_lng: Number(lng),
    p_speed_kmh: Math.round(Number(speedKmh) || 0),
    p_heading: Math.round(Number(heading) || 0),
    p_ignition: Boolean(ignition),
    p_car_voltage: Number(carVoltage) || 12.6,
    p_device_voltage: Number(deviceVoltage) || 3.94,
    p_address: address ? String(address) : null,
  });

  if (error) {
    console.error(`[Supabase Error] IMEI=${imei}: ${error.message}`);
  } else {
    console.log(
      `[GPS -> Supabase] IMEI=${imei} lat=${Number(lat).toFixed(5)} lng=${Number(lng).toFixed(5)} speed=${Math.round(speedKmh)}km/h ign=${ignition}`,
    );
  }
}

async function forwardEventToSupabase({ imei, title, message, type = 'system', online = true }) {
  if (!imei) return;
  const { error } = await supabase.rpc('ingest_traccar_event', {
    p_imei: String(imei),
    p_title: String(title),
    p_message: String(message),
    p_type: String(type),
    p_online: Boolean(online),
  });

  if (error) {
    console.error(`[Supabase Event Error] IMEI=${imei}: ${error.message}`);
  } else {
    console.log(`[Traccar Event -> Supabase] IMEI=${imei} ${title}: ${message}`);
  }
}

// ---------------------------------------------------------------------------
// Traccar REST API Device Auto-Sync (Supabase vehicles <-> Traccar /api/devices)
// ---------------------------------------------------------------------------
function getTraccarAuthHeader() {
  if (!TRACCAR_USER || !TRACCAR_PASSWORD) return null;
  const token = Buffer.from(`${TRACCAR_USER}:${TRACCAR_PASSWORD}`).toString('base64');
  return `Basic ${token}`;
}

async function syncDevicesToTraccar() {
  const authHeader = getTraccarAuthHeader();
  if (!authHeader) return;

  try {
    const { data: supaVehicles, error: supaErr } = await supabase
      .from('vehicles')
      .select('id, plate, imei, sim_number, device_model');

    if (supaErr || !supaVehicles) return;

    const traccarRes = await fetch(`${TRACCAR_URL}/api/devices`, {
      headers: { Authorization: authHeader, Accept: 'application/json' },
    });

    if (!traccarRes.ok) {
      console.warn(`[Traccar Sync] ${TRACCAR_URL}/api/devices returned HTTP ${traccarRes.status}`);
      return;
    }

    const traccarDevices = await traccarRes.json();
    const traccarByUniqueId = new Map(
      traccarDevices.map((d) => [String(d.uniqueId).trim(), d]),
    );

    const activeImeis = new Set();
    for (const veh of supaVehicles) {
      const imei = veh.imei ? String(veh.imei).trim() : '';
      if (!imei) continue;
      activeImeis.add(imei);

      if (!traccarByUniqueId.has(imei)) {
        const createRes = await fetch(`${TRACCAR_URL}/api/devices`, {
          method: 'POST',
          headers: {
            Authorization: authHeader,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: veh.plate,
            uniqueId: imei,
            phone: veh.sim_number || undefined,
            model: veh.device_model || undefined,
          }),
        });
        if (createRes.ok) {
          console.log(`[Supabase -> Traccar] Auto-registered ${veh.plate} (IMEI=${imei})`);
        } else {
          const text = await createRes.text();
          console.warn(`[Traccar Create Failed] IMEI=${imei}: ${text}`);
        }
      }
    }

    // Remove devices from Traccar if deleted from Enigma Track Admin Portal
    for (const [uniqueId, dev] of traccarByUniqueId.entries()) {
      if (!activeImeis.has(uniqueId)) {
        const delRes = await fetch(`${TRACCAR_URL}/api/devices/${dev.id}`, {
          method: 'DELETE',
          headers: { Authorization: authHeader },
        });
        if (delRes.ok) {
          console.log(`[Supabase -> Traccar] Removed deleted device IMEI=${uniqueId}`);
        }
      }
    }
  } catch (err) {
    console.warn(`[Traccar Sync] Waiting for Traccar at ${TRACCAR_URL} (${err.message})`);
  }
}

function startTraccarDeviceSync() {
  if (!TRACCAR_USER || !TRACCAR_PASSWORD) {
    console.log(
      '[Traccar Sync] Disabled (set TRACCAR_USER & TRACCAR_PASSWORD in ../.env to auto-register IMEIs in Traccar)',
    );
    return;
  }

  console.log(`[Traccar Sync] Watching Supabase vehicles -> ${TRACCAR_URL}`);
  void syncDevicesToTraccar();

  supabase
    .channel('gateway-traccar-device-sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'vehicles' }, () => {
      void syncDevicesToTraccar();
    })
    .subscribe();

  // Periodic reconciliation fallback every 20s
  setInterval(() => {
    void syncDevicesToTraccar();
  }, 20000);
}

// ---------------------------------------------------------------------------
// 1. HTTP Listener (Port 5055)
//    - Traccar Position Forwarding: POST /traccar/position (JSON or query)
//    - Traccar Event Forwarding:    POST /traccar/event
//    - OsmAnd / Traccar Client App: GET/POST /?id=IMEI&lat=...&lon=...
//    - Direct JSON webhook:         POST /ping
// ---------------------------------------------------------------------------
async function readJsonBody(req) {
  let body = '';
  for await (const chunk of req) body += chunk;
  return body ? JSON.parse(body) : {};
}

function mapTraccarEventType(rawType, deviceName) {
  switch (rawType) {
    case 'ignitionOn':
      return { title: 'Ignition ON', message: `${deviceName} engine turned ON.`, type: 'ignition', online: true };
    case 'ignitionOff':
      return { title: 'Ignition OFF', message: `${deviceName} engine turned OFF.`, type: 'ignition', online: true };
    case 'deviceOverspeed':
      return { title: 'Overspeed Alert', message: `${deviceName} exceeded the speed limit.`, type: 'speed', online: true };
    case 'geofenceEnter':
      return { title: 'Geofence Entered', message: `${deviceName} entered a geofence zone.`, type: 'geofence', online: true };
    case 'geofenceExit':
      return { title: 'Geofence Exited', message: `${deviceName} exited a geofence zone.`, type: 'geofence', online: true };
    case 'deviceOffline':
      return { title: 'Device Offline', message: `${deviceName} went offline.`, type: 'system', online: false };
    case 'deviceOnline':
      return { title: 'Device Online', message: `${deviceName} is back online.`, type: 'system', online: true };
    default:
      return { title: rawType || 'Device Event', message: `${deviceName}: ${rawType}`, type: 'system', online: true };
  }
}

const httpServer = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://localhost:${HTTP_PORT}`);
    const q = reqUrl.searchParams;

    // A. Traccar Position Forwarding (JSON or query string)
    if (reqUrl.pathname === '/traccar/position') {
      if (q.has('uniqueId') || q.has('id')) {
        const imei = q.get('uniqueId') || q.get('id');
        const lat = parseFloat(q.get('lat') || q.get('latitude') || '');
        const lng = parseFloat(q.get('lon') || q.get('lng') || q.get('longitude') || '');
        const speedKnots = parseFloat(q.get('speed') || '0');
        const speedKmh = speedKnots > 0 ? speedKnots * 1.852 : 0;
        const heading = parseFloat(q.get('course') || q.get('bearing') || '0');
        const ignition = q.get('ignition') === 'true' || speedKmh > 2;

        await forwardPingToSupabase({ imei, lat, lng, speedKmh, heading, ignition });
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('OK');
        return;
      }

      if (req.method === 'POST') {
        const data = await readJsonBody(req);
        const pos = data.position || data;
        const dev = data.device || {};
        const attrs = pos.attributes || {};
        const imei = dev.uniqueId || data.uniqueId || data.deviceId || data.imei;
        const lat = Number(pos.latitude ?? pos.lat);
        const lng = Number(pos.longitude ?? pos.lng ?? pos.lon);
        const speedKnots = Number(pos.speed ?? 0);
        const speedKmh = speedKnots > 0 ? speedKnots * 1.852 : 0;
        const heading = Number(pos.course ?? pos.heading ?? 0);
        const ignition =
          typeof attrs.ignition === 'boolean' ? attrs.ignition : speedKmh > 2;
        const carVoltage =
          attrs.power !== undefined ? Number(attrs.power) : 12.6;
        const deviceVoltage =
          attrs.battery !== undefined ? Number(attrs.battery) : 3.94;

        await forwardPingToSupabase({
          imei,
          lat,
          lng,
          speedKmh,
          heading,
          ignition,
          carVoltage,
          deviceVoltage,
          address: pos.address || null,
        });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true }));
        return;
      }
    }

    // B. Traccar Event Forwarding (POST /traccar/event)
    if (reqUrl.pathname === '/traccar/event' && req.method === 'POST') {
      const data = await readJsonBody(req);
      const evt = data.event || {};
      const dev = data.device || {};
      const imei = dev.uniqueId || data.uniqueId || data.imei;
      const mapped = mapTraccarEventType(evt.type, dev.name || imei || 'Vehicle');

      await forwardEventToSupabase({ imei, ...mapped });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    // C. OsmAnd / Traccar Client App (GET/POST /?id=IMEI&lat=...&lon=...)
    if (q.has('id') && q.has('lat') && (q.has('lon') || q.has('lng'))) {
      const imei = q.get('id');
      const lat = parseFloat(q.get('lat') || '');
      const lng = parseFloat(q.get('lon') || q.get('lng') || '');
      const rawSpeed = parseFloat(q.get('speed') || '0');
      const speedKmh = rawSpeed > 0 ? rawSpeed * 1.852 : 0;
      const heading = parseFloat(q.get('bearing') || q.get('heading') || '0');
      const ignition = q.get('ignition') === 'true' || speedKmh > 2;

      await forwardPingToSupabase({ imei, lat, lng, speedKmh, heading, ignition });
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('OK');
      return;
    }

    // D. Direct JSON Webhook (POST /ping)
    if (req.method === 'POST' && reqUrl.pathname === '/ping') {
      const data = await readJsonBody(req);
      await forwardPingToSupabase({
        imei: data.imei || data.id,
        lat: Number(data.lat ?? data.latitude),
        lng: Number(data.lng ?? data.lon ?? data.longitude),
        speedKmh: Number(data.speedKmh ?? data.speed ?? 0),
        heading: Number(data.heading ?? data.bearing ?? 0),
        ignition: Boolean(data.ignition ?? false),
        carVoltage: Number(data.carVoltage ?? 12.6),
        deviceVoltage: Number(data.deviceVoltage ?? 3.94),
      });
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Enigma Track GPS & Traccar Bridge Running');
  } catch (err) {
    console.error('[HTTP Error]', err);
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad Request');
  }
});

// ---------------------------------------------------------------------------
// 2. GT06 / Concox Direct TCP Listener (Port 5023)
// ---------------------------------------------------------------------------
function crc16Ibm(buf) {
  let crc = 0xffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i] << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) !== 0 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return (~crc) & 0xffff;
}

function buildGt06Ack(protocolNumber, serialBytes) {
  const payload = Buffer.from([0x05, protocolNumber, serialBytes[0], serialBytes[1]]);
  const crc = crc16Ibm(payload);
  return Buffer.concat([
    Buffer.from([0x78, 0x78]),
    payload,
    Buffer.from([(crc >> 8) & 0xff, crc & 0xff, 0x0d, 0x0a]),
  ]);
}

function decodeBcdImei(bytes) {
  let out = '';
  for (const b of bytes) {
    out += ((b >> 4) & 0x0f).toString(10);
    out += (b & 0x0f).toString(10);
  }
  return out.replace(/^0+/, '');
}

const tcpServer = net.createServer((socket) => {
  let socketImei = null;

  socket.on('data', async (buf) => {
    try {
      if (buf.length < 10 || buf[0] !== 0x78 || buf[1] !== 0x78) return;
      const len = buf[2];
      const protocol = buf[3];
      const serialBytes = buf.subarray(len - 1, len + 1);

      if (protocol === 0x01 && buf.length >= 12) {
        socketImei = decodeBcdImei(buf.subarray(4, 12));
        console.log(`[GT06 Login] IMEI=${socketImei} from ${socket.remoteAddress}`);
        socket.write(buildGt06Ack(0x01, serialBytes));
        return;
      }

      if ((protocol === 0x12 || protocol === 0x22) && buf.length >= 24 && socketImei) {
        const rawLat = buf.readUInt32BE(11);
        const rawLng = buf.readUInt32BE(15);
        const speedKmh = buf[19];
        const courseStatus = buf.readUInt16BE(20);

        const latAbs = rawLat / 1800000;
        const lngAbs = rawLng / 1800000;
        const isNorth = (courseStatus & 0x0400) !== 0;
        const isWest = (courseStatus & 0x0800) !== 0;
        const lat = isNorth ? latAbs : -latAbs;
        const lng = isWest ? -lngAbs : lngAbs;
        const heading = courseStatus & 0x03ff;
        const ignition = speedKmh > 0;

        await forwardPingToSupabase({
          imei: socketImei,
          lat,
          lng,
          speedKmh,
          heading,
          ignition,
        });

        socket.write(buildGt06Ack(protocol, serialBytes));
        return;
      }

      if (protocol === 0x13) {
        socket.write(buildGt06Ack(0x13, serialBytes));
      }
    } catch (err) {
      console.error('[GT06 Parse Error]', err);
    }
  });

  socket.on('error', () => {});
});

httpServer.on('error', (err) => {
  console.error(`[Gateway HTTP Error] Could not bind port ${HTTP_PORT}: ${err.message}`);
  process.exit(1);
});

httpServer.listen(HTTP_PORT, '0.0.0.0', () => {
  console.log(`[Gateway] Traccar Forwarder & HTTP Bridge listening on port ${HTTP_PORT}`);
});

if (ENABLE_DIRECT_GT06) {
  tcpServer.listen(GT06_PORT, '0.0.0.0', () => {
    console.log(`[Gateway] TCP (GT06/Concox Direct) listening on port ${GT06_PORT}`);
  });
}

startTraccarDeviceSync();
