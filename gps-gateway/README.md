# Enigma Track — Traccar & GPS Bridge

Connects your local **Traccar Server** (supporting 200+ GPS tracker protocols) to **Supabase Realtime**, so adding an IMEI in the Enigma Track Admin Portal automatically registers the device in Traccar and streams live GPS locations, distance, battery voltage, ignition, and alerts to both your **Vercel Admin Portal** and **Enigma Track Mobile App**.

---

## Step 1: Configure `traccar.xml`
Open `C:\Program Files\Traccar\conf\traccar.xml` (as Administrator) and add these lines inside `<properties>`:

```xml
<entry key='forward.enable'>true</entry>
<entry key='forward.json'>true</entry>
<entry key='forward.url'>http://127.0.0.1:8099/traccar/position</entry>

<entry key='event.forward.enable'>true</entry>
<entry key='event.forward.url'>http://127.0.0.1:8099/traccar/event</entry>
```

Then restart the **Traccar** Windows service (`Services` → `Traccar` → `Restart`).

---

## Step 2: Add Traccar Login to Root `.env`
Add your Traccar web UI credentials to `../.env` so the bridge can auto-register IMEIs whenever you add a device in the Enigma Track Admin Portal:

```env
TRACCAR_URL=http://127.0.0.1:8082
TRACCAR_USER=your-traccar-email@example.com
TRACCAR_PASSWORD=your-traccar-password
```

---

## Step 3: Install & Start the Bridge
```powershell
cd gps-gateway
npm install
npm start
```

### What Happens Automatically
1. **Add Device (IMEI)** in your **Enigma Track Admin Portal** → saved in Supabase → bridge automatically registers it in **Traccar** (`POST /api/devices`).
2. **Physical tracker or Traccar Client** sends a ping to **Traccar** (`5023` for GT06, `5055` for OsmAnd) → Traccar forwards position & events to port `8099` → bridge calls `ingest_gps_ping` / `ingest_traccar_event` in **Supabase** → **Admin Portal** & **Mobile App** update live in real time.
