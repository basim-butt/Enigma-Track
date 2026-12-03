import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
const HTTP_PORT = Number(process.env.GPS_HTTP_PORT || 5055);
const GT06_PORT = Number(process.env.GPS_TCP_PORT || 5023);

if (!SUPABASE_URL || !SUPABASE_KEY || SUPABASE_URL.includes('YOUR_PROJECT_REF')) {
  console.error(
    '[Gateway] Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY in ../.env',
  );
  process.exit(1);
}

async function forwardPingToSupabase({
  imei,
  lat,
  lng,
  speedKmh = 0,
  heading = 0,
  ignition = false,
  carVoltage = 12.6,
  deviceVoltage = 3.94,
}) {
  if (!imei || Number.isNaN(lat) || Number.isNaN(lng)) return;

  const url = `${SUPABASE_URL.replace(/\/$/, '')}/rest/v1/rpc/ingest_gps_ping`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      p_imei: String(imei),
      p_lat: Number(lat),
      p_lng: Number(lng),
      p_speed_kmh: Math.round(Number(speedKmh) || 0),
      p_heading: Math.round(Number(heading) || 0),
      p_ignition: Boolean(ignition),
      p_car_voltage: Number(carVoltage) || 12.6,
      p_device_voltage: Number(deviceVoltage) || 3.94,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    console.error(`[Supabase Error] IMEI=${imei} status=${res.status}: ${errText}`);
  } else {
    console.log(
      `[GPS -> Supabase] IMEI=${imei} lat=${lat.toFixed(5)} lng=${lng.toFixed(5)} speed=${Math.round(speedKmh)}km/h ign=${ignition}`,
    );
  }
}

// ---------------------------------------------------------------------------
// 1. HTTP Listener (Port 5055) — OsmAnd / Traccar Client App + JSON /ping
// ---------------------------------------------------------------------------
const httpServer = http.createServer(async (req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://localhost:${HTTP_PORT}`);

    // OsmAnd / Traccar Client sends GET or POST with query params:
    // ?id=356824110098765&lat=30.1636&lon=73.5685&speed=25&bearing=180&batt=85
    if (req.method === 'GET' || req.method === 'POST') {
      const q = reqUrl.searchParams;
      if (q.has('id') && q.has('lat') && (q.has('lon') || q.has('lng'))) {
        const imei = q.get('id');
        const lat = parseFloat(q.get('lat') || '');
        const lng = parseFloat(q.get('lon') || q.get('lng') || '');
        const rawSpeed = parseFloat(q.get('speed') || '0');
        // OsmAnd speed is often in knots or m/s; if < 120 treat as km/h if already km/h, else convert knots->km/h
        const speedKmh = rawSpeed > 0 ? rawSpeed * 1.852 : 0;
        const heading = parseFloat(q.get('bearing') || q.get('heading') || '0');
        const ignition = q.get('ignition') === 'true' || speedKmh > 2;

        await forwardPingToSupabase({ imei, lat, lng, speedKmh, heading, ignition });
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('OK');
        return;
      }

      if (req.method === 'POST' && reqUrl.pathname === '/ping') {
        let body = '';
        for await (const chunk of req) body += chunk;
        const data = JSON.parse(body || '{}');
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
    }

    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('Enigma Track GPS Gateway Running');
  } catch (err) {
    console.error('[HTTP Error]', err);
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('Bad Request');
  }
});

// ---------------------------------------------------------------------------
// 2. GT06 / Concox TCP Listener (Port 5023) — Physical Car GPS Trackers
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
      // Standard GT06 frame starts with 0x78 0x78
      if (buf.length < 10 || buf[0] !== 0x78 || buf[1] !== 0x78) return;
      const len = buf[2];
      const protocol = buf[3];
      const serialBytes = buf.subarray(len - 1, len + 1);

      // 0x01: Login Packet (contains 8-byte BCD IMEI)
      if (protocol === 0x01 && buf.length >= 12) {
        socketImei = decodeBcdImei(buf.subarray(4, 12));
        console.log(`[GT06 Login] IMEI=${socketImei} from ${socket.remoteAddress}`);
        socket.write(buildGt06Ack(0x01, serialBytes));
        return;
      }

      // 0x12 or 0x22: GPS Location Packet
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

      // 0x13: Heartbeat Packet
      if (protocol === 0x13) {
        socket.write(buildGt06Ack(0x13, serialBytes));
      }
    } catch (err) {
      console.error('[GT06 Parse Error]', err);
    }
  });

  socket.on('error', () => {});
});

httpServer.listen(HTTP_PORT, '0.0.0.0', () => {
  console.log(`[Gateway] HTTP (OsmAnd/Traccar Client) listening on port ${HTTP_PORT}`);
});

tcpServer.listen(GT06_PORT, '0.0.0.0', () => {
  console.log(`[Gateway] TCP (GT06/Concox Trackers) listening on port ${GT06_PORT}`);
});
