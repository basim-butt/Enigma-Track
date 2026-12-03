# Enigma Track GPS Gateway

Receives live GPS coordinates from physical **GT06 / Concox** trackers (TCP port `5023`) and **Traccar Client / OsmAnd** phone apps (HTTP port `5055`), and forwards them directly to Supabase `ingest_gps_ping` by **IMEI**.

## Run Locally or on Any VPS

```bash
cd gps-gateway
npm start
```

It automatically reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from the root `../.env` file.

## Device Setup

1. Add your device in **Enigma Track Admin Portal → Vehicles & Devices → Add Device** with its **IMEI**.
2. Point your device to this gateway:
   - **GT06 / Concox Car Tracker (SMS)**: `SERVER,1,YOUR_PUBLIC_IP,5023,0#`
   - **Phone (Traccar Client App)**:
     - **Device Identifier**: the same IMEI/ID you entered in Add Device
     - **Server URL**: `http://YOUR_PUBLIC_IP:5055`
