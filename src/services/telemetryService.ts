import {
  AlertItem,
  FuelPrices,
  Geofence,
  OilChangeRecord,
  QueryAnswer,
  ReportDefinition,
  ReportRow,
  ReportType,
  UnitSettings,
  Vehicle,
  WeatherDay,
} from '../types';
import {
  formatDistance,
  formatDurationMinutes,
  formatSpeed,
  formatTimestamp,
} from '../utils/formatters';
import { COLORS } from '../theme/theme';

// Minchinabad Tehsil, Bahawalnagar District coordinates matching screenshot map
const INITIAL_ROUTE = [
  { latitude: 30.1592, longitude: 73.5621 },
  { latitude: 30.1605, longitude: 73.5639 },
  { latitude: 30.1618, longitude: 73.5658 },
  { latitude: 30.1627, longitude: 73.5671 },
  { latitude: 30.1636, longitude: 73.5685 },
];

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: 'veh-ayv-138',
    plate: 'AYV-138',
    driverName: 'UMER',
    modelLabel: 'Sedan Tracker',
    companyTag: 'Co.',
    status: 'stopped',
    online: true,
    speedKmh: 0,
    speedLimitKmh: 110,
    ignition: false,
    todayDistanceKm: 0.0,
    totalDistanceKm: 173.25,
    carVoltage: 12.6,
    deviceVoltage: 3.94,
    amcDaysInstalled: 2,
    amcDaysLeft: 363,
    amcDueRs: 0,
    address: 'Tabqara, Minchinabad Tehsil, Bahawalnagar District, Punjab',
    shortArea: 'Minchinabad Tehsil',
    latitude: 30.1636,
    longitude: 73.5685,
    heading: 180,
    lastUpdatedIso: '2026-12-03T23:59:43',
    fuelTodayL: 0.0,
    parkedDurationMinutes: 318,
    todayPlaces: [
      'Tabqara, Minchinabad Tehsil',
      'Jorki Sikhan Road, Minchinabad',
    ],
    yesterdayPlaces: [
      'Minchinabad City Bazaar',
      'Bahawalnagar Link Road',
      'Tabqara, Minchinabad Tehsil',
    ],
    routeHistory: INITIAL_ROUTE,
  },
];

export const INITIAL_WEATHER: WeatherDay[] = [
  { day: 'Thu', highC: 25, lowC: 15, icon: 'partly-sunny', condition: 'Partly Cloudy' },
  { day: 'Fri', highC: 25, lowC: 15, icon: 'partly-sunny', condition: 'Partly Cloudy' },
  { day: 'Sat', highC: 24, lowC: 15, icon: 'partly-sunny', condition: 'Mild Breeze' },
  { day: 'Sun', highC: 25, lowC: 15, icon: 'partly-sunny', condition: 'Partly Cloudy' },
  { day: 'Mon', highC: 24, lowC: 14, icon: 'cloudy', condition: 'Clear & Cool' },
];

export const INITIAL_FUEL_PRICES: FuelPrices = {
  petrolPkr: 252.10,
  dieselPkr: 258.43,
  updatedAt: '2026-12-03 01:59:02',
};

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'alt-1',
    title: 'Ignition OFF',
    message: 'AYV-138 engine turned OFF at Tabqara, Minchinabad Tehsil.',
    vehiclePlate: 'AYV-138',
    type: 'ignition',
    timestampIso: '2026-12-03T18:41:10',
    read: false,
  },
  {
    id: 'alt-2',
    title: 'Geofence Entered',
    message: 'AYV-138 entered Home Zone (Minchinabad Tehsil).',
    vehiclePlate: 'AYV-138',
    type: 'geofence',
    timestampIso: '2026-12-03T18:38:04',
    read: false,
  },
  {
    id: 'alt-3',
    title: 'Device Battery Healthy',
    message: 'Car battery 12.6V, backup tracker battery 3.94V.',
    vehiclePlate: 'AYV-138',
    type: 'battery',
    timestampIso: '2026-12-03T14:15:00',
    read: true,
  },
];

export const INITIAL_GEOFENCES: Geofence[] = [
  {
    id: 'geo-1',
    name: 'Home Zone — Tabqara',
    latitude: 30.1636,
    longitude: 73.5685,
    radiusMeters: 400,
    active: true,
    alertOnEnter: true,
    alertOnExit: true,
  },
  {
    id: 'geo-2',
    name: 'Minchinabad Main Chowk',
    latitude: 30.1695,
    longitude: 73.5732,
    radiusMeters: 600,
    active: true,
    alertOnEnter: false,
    alertOnExit: true,
  },
];

export const INITIAL_OIL_CHANGES: OilChangeRecord[] = [
  {
    id: 'oil-1',
    vehicleId: 'veh-ayv-138',
    date: '2026-12-01',
    odometerKm: 120,
    nextDueKm: 3120,
    oilBrand: 'Shell Helix HX7 10W-40',
    costRs: 6800,
    notes: 'Oil filter replaced during tracker installation checkup.',
  },
];

export const REPORT_DEFINITIONS: ReportDefinition[] = [
  {
    id: 'history_pdf',
    title: 'History PDF',
    subtitle: 'Where the vehicle went, with map',
    iconName: 'map-outline',
    iconColor: COLORS.primary,
    bgColor: COLORS.primarySoft,
  },
  {
    id: 'trip',
    title: 'Trip Report',
    subtitle: 'View all journeys',
    iconName: 'navigate-outline',
    iconColor: COLORS.inactive,
    bgColor: COLORS.inactiveSoft,
  },
  {
    id: 'stoppage',
    title: 'Stoppage Report',
    subtitle: 'See all stop events',
    iconName: 'stop-circle-outline',
    iconColor: COLORS.stopped,
    bgColor: COLORS.stoppedSoft,
  },
  {
    id: 'summary',
    title: 'Summary Report',
    subtitle: 'Daily fleet summary',
    iconName: 'bar-chart-outline',
    iconColor: COLORS.purple,
    bgColor: COLORS.purpleSoft,
  },
  {
    id: 'event',
    title: 'Event Report',
    subtitle: 'All device events',
    iconName: 'flash-outline',
    iconColor: COLORS.idle,
    bgColor: COLORS.idleSoft,
  },
  {
    id: 'ignition',
    title: 'Ignition Report',
    subtitle: 'Engine on/off history',
    iconName: 'key-outline',
    iconColor: COLORS.idle,
    bgColor: COLORS.idleSoft,
  },
  {
    id: 'overspeed',
    title: 'Overspeed Report',
    subtitle: 'Speed violations',
    iconName: 'speedometer-outline',
    iconColor: COLORS.stopped,
    bgColor: COLORS.stoppedSoft,
  },
  {
    id: 'geofence',
    title: 'Geofence Report',
    subtitle: 'Entry/exit events',
    iconName: 'location-outline',
    iconColor: COLORS.running,
    bgColor: COLORS.runningSoft,
  },
  {
    id: 'daily',
    title: 'Daily Report',
    subtitle: 'Per-day breakdown',
    iconName: 'calendar-outline',
    iconColor: COLORS.purple,
    bgColor: COLORS.purpleSoft,
  },
  {
    id: 'fuel',
    title: 'Fuel Report',
    subtitle: 'Estimated fuel used',
    iconName: 'water-outline',
    iconColor: COLORS.cyan,
    bgColor: COLORS.cyanSoft,
  },
  {
    id: 'oil_change',
    title: 'Oil Change',
    subtitle: 'Odometer & service log',
    iconName: 'construct-outline',
    iconColor: COLORS.running,
    bgColor: COLORS.runningSoft,
  },
];

/**
 * Simulates one live GPS telemetry tick along the Minchinabad road network.
 * Swap this function with a WebSocket / REST polling handler for production GPS APIs.
 */
export function getNextSimulatedStep(vehicle: Vehicle, stepIndex: number): Vehicle {
  const angle = (stepIndex * 0.35) % (Math.PI * 2);
  const deltaLat = Math.cos(angle) * 0.00042;
  const deltaLng = Math.sin(angle) * 0.00038;
  const nextLat = Number((vehicle.latitude + deltaLat).toFixed(6));
  const nextLng = Number((vehicle.longitude + deltaLng).toFixed(6));

  const headingRad = Math.atan2(deltaLng, deltaLat);
  const headingDeg = Math.round(((headingRad * 180) / Math.PI + 360) % 360);

  const speedKmh = 36 + Math.round(Math.abs(Math.sin(angle)) * 28);
  const stepDistanceKm = 0.08;
  const nextTodayDist = Number((vehicle.todayDistanceKm + stepDistanceKm).toFixed(2));
  const nextTotalDist = Number((vehicle.totalDistanceKm + stepDistanceKm).toFixed(2));
  const nextFuel = Number((nextTodayDist * 0.085).toFixed(2));

  return {
    ...vehicle,
    status: 'running',
    online: true,
    ignition: true,
    speedKmh,
    latitude: nextLat,
    longitude: nextLng,
    heading: headingDeg,
    todayDistanceKm: nextTodayDist,
    totalDistanceKm: nextTotalDist,
    fuelTodayL: nextFuel,
    lastUpdatedIso: new Date().toISOString(),
    routeHistory: [...vehicle.routeHistory.slice(-39), { latitude: nextLat, longitude: nextLng }],
  };
}

export function generateReportData(
  reportType: ReportType,
  vehicle: Vehicle,
  dateFilter: 'Today' | 'Yesterday' | 'Last 7 Days',
  units: UnitSettings,
  oilChanges: OilChangeRecord[],
): { summary: { label: string; value: string }[]; headers: string[]; rows: ReportRow[] } {
  const distFactor = dateFilter === 'Today' ? 1 : dateFilter === 'Yesterday' ? 1.45 : 5.2;
  const baseDist = Math.max(vehicle.todayDistanceKm, 12.4) * distFactor;

  switch (reportType) {
    case 'history_pdf':
    case 'trip':
      return {
        summary: [
          { label: 'Total Distance', value: formatDistance(baseDist, units.distanceUnit) },
          { label: 'Trips', value: dateFilter === 'Last 7 Days' ? '14' : '2' },
          { label: 'Max Speed', value: formatSpeed(68, units.speedUnit) },
        ],
        headers: ['Start / End', 'Route', 'Distance'],
        rows: [
          {
            id: 'r1',
            col1: '09:12 AM → 09:38 AM',
            col2: 'Tabqara → Minchinabad Chowk',
            col3: formatDistance(6.8, units.distanceUnit),
          },
          {
            id: 'r2',
            col1: '05:55 PM → 06:41 PM',
            col2: 'Minchinabad → Tabqara',
            col3: formatDistance(7.2, units.distanceUnit),
          },
        ],
      };

    case 'stoppage':
      return {
        summary: [
          { label: 'Total Stops', value: '3' },
          { label: 'Longest Stop', value: formatDurationMinutes(vehicle.parkedDurationMinutes) },
          { label: 'Status', value: vehicle.status.toUpperCase() },
        ],
        headers: ['Location', 'Duration', 'Window'],
        rows: [
          {
            id: 's1',
            col1: 'Tabqara, Minchinabad',
            col2: formatDurationMinutes(vehicle.parkedDurationMinutes),
            col3: '06:41 PM – Now',
          },
          {
            id: 's2',
            col1: 'Minchinabad Bazaar',
            col2: '1h 15m',
            col3: '04:40 PM – 05:55 PM',
          },
        ],
      };

    case 'ignition':
      return {
        summary: [
          { label: 'Ignition Cycles', value: '4' },
          { label: 'Current State', value: vehicle.ignition ? 'ON' : 'OFF' },
          { label: 'Engine Hours', value: '1h 12m' },
        ],
        headers: ['Event', 'Time', 'Location'],
        rows: [
          {
            id: 'i1',
            col1: 'Ignition OFF',
            col2: formatTimestamp(vehicle.lastUpdatedIso, units.timeFormat).split(' ').slice(1).join(' '),
            col3: vehicle.shortArea,
          },
          {
            id: 'i2',
            col1: 'Ignition ON',
            col2: '05:55 PM',
            col3: 'Minchinabad Bazaar',
          },
          {
            id: 'i3',
            col1: 'Ignition OFF',
            col2: '09:38 AM',
            col3: 'Minchinabad Chowk',
          },
        ],
      };

    case 'overspeed':
      return {
        summary: [
          { label: 'Speed Limit', value: formatSpeed(vehicle.speedLimitKmh, units.speedUnit) },
          { label: 'Violations', value: '0' },
          { label: 'Peak Speed', value: formatSpeed(74, units.speedUnit) },
        ],
        headers: ['Time', 'Recorded Speed', 'Limit'],
        rows: [
          {
            id: 'o1',
            col1: 'No violations',
            col2: formatSpeed(vehicle.speedKmh, units.speedUnit),
            col3: formatSpeed(vehicle.speedLimitKmh, units.speedUnit),
          },
        ],
      };

    case 'geofence':
      return {
        summary: [
          { label: 'Active Zones', value: '2' },
          { label: 'Entries', value: '2' },
          { label: 'Exits', value: '1' },
        ],
        headers: ['Zone', 'Action', 'Time'],
        rows: [
          { id: 'g1', col1: 'Home Zone — Tabqara', col2: 'Entered', col3: '06:38 PM' },
          { id: 'g2', col1: 'Minchinabad Main Chowk', col2: 'Exited', col3: '05:57 PM' },
        ],
      };

    case 'fuel':
      return {
        summary: [
          { label: 'Fuel Today', value: `${vehicle.fuelTodayL.toFixed(2)} L` },
          { label: 'Est. Cost', value: `Rs ${Math.round(vehicle.fuelTodayL * 252.1)}` },
          { label: 'Avg Economy', value: '11.8 km/L' },
        ],
        headers: ['Period', 'Distance', 'Fuel Used'],
        rows: [
          {
            id: 'f1',
            col1: 'Today',
            col2: formatDistance(vehicle.todayDistanceKm, units.distanceUnit),
            col3: `${vehicle.fuelTodayL.toFixed(2)} L`,
          },
          {
            id: 'f2',
            col1: 'Total Tracked',
            col2: formatDistance(vehicle.totalDistanceKm, units.distanceUnit),
            col3: `${(vehicle.totalDistanceKm * 0.085).toFixed(2)} L`,
          },
        ],
      };

    case 'oil_change':
      return {
        summary: [
          { label: 'Current Odo', value: formatDistance(vehicle.totalDistanceKm, units.distanceUnit) },
          { label: 'Next Due', value: formatDistance(3120, units.distanceUnit) },
          { label: 'Records', value: String(oilChanges.length) },
        ],
        headers: ['Date', 'Oil / Service', 'Odometer'],
        rows: oilChanges.map((item) => ({
          id: item.id,
          col1: item.date,
          col2: item.oilBrand,
          col3: formatDistance(item.odometerKm, units.distanceUnit),
        })),
      };

    case 'daily':
    case 'summary':
    case 'event':
    default:
      return {
        summary: [
          { label: 'Distance', value: formatDistance(vehicle.todayDistanceKm, units.distanceUnit) },
          { label: 'Total GPS', value: formatDistance(vehicle.totalDistanceKm, units.distanceUnit) },
          { label: 'Battery', value: `${vehicle.carVoltage.toFixed(1)}V` },
        ],
        headers: ['Metric', 'Value', 'Status'],
        rows: [
          {
            id: 'd1',
            col1: 'Vehicle',
            col2: `${vehicle.plate} (${vehicle.driverName})`,
            col3: vehicle.status.toUpperCase(),
          },
          {
            id: 'd2',
            col1: 'Current Speed',
            col2: formatSpeed(vehicle.speedKmh, units.speedUnit),
            col3: vehicle.ignition ? 'Engine ON' : 'Engine OFF',
          },
          {
            id: 'd3',
            col1: 'Device Voltage',
            col2: `${vehicle.deviceVoltage.toFixed(2)}V`,
            col3: 'Normal',
          },
        ],
      };
  }
}

export function answerUrduVehicleQuery(
  rawQuery: string,
  vehicle: Vehicle,
  units: UnitSettings,
): QueryAnswer {
  const q = rawQuery.trim();
  const qLower = q.toLowerCase();
  const timeStr = formatTimestamp(vehicle.lastUpdatedIso, units.timeFormat);
  const speedStr = formatSpeed(vehicle.speedKmh, units.speedUnit);
  const todayDistStr = formatDistance(vehicle.todayDistanceKm, units.distanceUnit);
  const totalDistStr = formatDistance(vehicle.totalDistanceKm, units.distanceUnit);

  if (q.includes('کہاں ہے') || qLower.includes('where')) {
    return {
      id: `qa-${Date.now()}`,
      question: q,
      urduAnswer: `گاڑی ${vehicle.plate} اس وقت ${vehicle.address} پر موجود ہے۔`,
      englishSummary: `${vehicle.plate} is currently at ${vehicle.address}.`,
      metrics: [
        { label: 'Status', value: vehicle.status.toUpperCase() },
        { label: 'Updated', value: timeStr },
      ],
      timestamp: timeStr,
    };
  }

  if (q.includes('آج کہاں کہاں گئی') || qLower.includes('today places')) {
    return {
      id: `qa-${Date.now()}`,
      question: q,
      urduAnswer: `آج گاڑی ${vehicle.todayPlaces.join(' اور ')} کے اطراف میں رہی۔`,
      englishSummary: `Today's locations: ${vehicle.todayPlaces.join(' → ')}.`,
      metrics: [
        { label: "Today's Distance", value: todayDistStr },
        { label: 'Current Area', value: vehicle.shortArea },
      ],
      timestamp: timeStr,
    };
  }

  if (q.includes('آج کتنا چلی') || qLower.includes('how much') || qLower.includes('distance')) {
    return {
      id: `qa-${Date.now()}`,
      question: q,
      urduAnswer: `آج گاڑی ${todayDistStr} چلی ہے، اور کل GPS فاصلہ ${totalDistStr} ہے۔`,
      englishSummary: `Today's distance: ${todayDistStr} · Total GPS: ${totalDistStr}.`,
      metrics: [
        { label: 'Today', value: todayDistStr },
        { label: 'Total GPS', value: totalDistStr },
      ],
      timestamp: timeStr,
    };
  }

  if (q.includes('انجن') || qLower.includes('engine') || qLower.includes('ignition')) {
    return {
      id: `qa-${Date.now()}`,
      question: q,
      urduAnswer: vehicle.ignition
        ? `جی ہاں، گاڑی ${vehicle.plate} کا انجن آن (ON) ہے اور رفتار ${speedStr} ہے۔`
        : `نہیں، گاڑی ${vehicle.plate} کا انجن اس وقت بند (OFF) ہے۔`,
      englishSummary: `Ignition is ${vehicle.ignition ? 'ON' : 'OFF'} · Speed ${speedStr}.`,
      metrics: [
        { label: 'Ignition', value: vehicle.ignition ? 'ON' : 'OFF' },
        { label: 'Speed', value: speedStr },
      ],
      timestamp: timeStr,
    };
  }

  if (q.includes('رفتار') || qLower.includes('speed')) {
    return {
      id: `qa-${Date.now()}`,
      question: q,
      urduAnswer: `گاڑی کی موجودہ رفتار ${speedStr} ہے اور رفتار کی حد ${formatSpeed(vehicle.speedLimitKmh, units.speedUnit)} مقرر ہے۔`,
      englishSummary: `Current speed: ${speedStr} (Limit: ${formatSpeed(vehicle.speedLimitKmh, units.speedUnit)}).`,
      metrics: [
        { label: 'Current Speed', value: speedStr },
        { label: 'Speed Limit', value: formatSpeed(vehicle.speedLimitKmh, units.speedUnit) },
      ],
      timestamp: timeStr,
    };
  }

  if (q.includes('کھڑی') || qLower.includes('parked') || qLower.includes('stop')) {
    const dur = formatDurationMinutes(vehicle.parkedDurationMinutes);
    return {
      id: `qa-${Date.now()}`,
      question: q,
      urduAnswer: vehicle.ignition
        ? `گاڑی اس وقت حرکت میں ہے اور کھڑی نہیں ہے۔`
        : `گاڑی ${vehicle.shortArea} میں پچھلے ${dur} سے کھڑی ہے۔`,
      englishSummary: vehicle.ignition
        ? 'Vehicle is currently running.'
        : `Parked for ${dur} at ${vehicle.shortArea}.`,
      metrics: [
        { label: 'Parked Duration', value: vehicle.ignition ? '0m' : dur },
        { label: 'Status', value: vehicle.status.toUpperCase() },
      ],
      timestamp: timeStr,
    };
  }

  if (q.includes('کل کہاں') || qLower.includes('yesterday')) {
    return {
      id: `qa-${Date.now()}`,
      question: q,
      urduAnswer: `کل گاڑی ${vehicle.yesterdayPlaces.join('، ')} گئی تھی۔`,
      englishSummary: `Yesterday's route: ${vehicle.yesterdayPlaces.join(' → ')}.`,
      metrics: [
        { label: 'Stops', value: String(vehicle.yesterdayPlaces.length) },
        { label: 'Total GPS', value: totalDistStr },
      ],
      timestamp: timeStr,
    };
  }

  if (q.includes('بیٹری') || qLower.includes('battery') || qLower.includes('voltage')) {
    return {
      id: `qa-${Date.now()}`,
      question: q,
      urduAnswer: `گاڑی کی بیٹری ${vehicle.carVoltage.toFixed(1)}V اور ٹریکر ڈیوائس کی بیٹری ${vehicle.deviceVoltage.toFixed(2)}V ہے — دونوں بالکل ٹھیک ہیں۔`,
      englishSummary: `Car battery ${vehicle.carVoltage.toFixed(1)}V · Tracker device ${vehicle.deviceVoltage.toFixed(2)}V (Healthy).`,
      metrics: [
        { label: 'Car Battery', value: `${vehicle.carVoltage.toFixed(1)}V` },
        { label: 'Device Battery', value: `${vehicle.deviceVoltage.toFixed(2)}V` },
      ],
      timestamp: timeStr,
    };
  }

  return {
    id: `qa-${Date.now()}`,
    question: q || 'Vehicle Summary',
    urduAnswer: `گاڑی ${vehicle.plate} (${vehicle.driverName}) اس وقت ${vehicle.shortArea} میں ہے، رفتار ${speedStr}، انجن ${vehicle.ignition ? 'آن' : 'بند'} اور بیٹری ${vehicle.carVoltage.toFixed(1)}V ہے۔`,
    englishSummary: `${vehicle.plate} · ${vehicle.status.toUpperCase()} · ${speedStr} · ${vehicle.shortArea}.`,
    metrics: [
      { label: 'Speed', value: speedStr },
      { label: 'Ignition', value: vehicle.ignition ? 'ON' : 'OFF' },
      { label: 'Car Voltage', value: `${vehicle.carVoltage.toFixed(1)}V` },
    ],
    timestamp: timeStr,
  };
}
