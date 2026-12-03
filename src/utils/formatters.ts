import { DistanceUnit, SpeedUnit, TimeFormat } from '../types';

const KM_TO_MI = 0.621371;

export function convertSpeed(speedKmh: number, unit: SpeedUnit): number {
  if (unit === 'mph') {
    return Math.round(speedKmh * KM_TO_MI);
  }
  return Math.round(speedKmh);
}

export function formatSpeed(speedKmh: number, unit: SpeedUnit): string {
  return `${convertSpeed(speedKmh, unit)} ${unit}`;
}

export function convertDistance(distanceKm: number, unit: DistanceUnit): number {
  if (unit === 'mi') {
    return distanceKm * KM_TO_MI;
  }
  return distanceKm;
}

export function formatDistance(distanceKm: number, unit: DistanceUnit): string {
  return `${convertDistance(distanceKm, unit).toFixed(2)} ${unit}`;
}

export function formatTimestamp(isoString: string, format: TimeFormat): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) {
    return isoString;
  }
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');

  const hours24 = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');

  if (format === '24h') {
    const hh = String(hours24).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${minutes}:${seconds}`;
  }

  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const hh12 = String(hours12).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh12}:${minutes}:${seconds} ${period}`;
}

export function formatShortTime(isoString: string, format: TimeFormat): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  const hours24 = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  if (format === '24h') {
    return `${String(hours24).padStart(2, '0')}:${minutes}`;
  }
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${minutes} ${period}`;
}

export function getTimeAwareGreeting(hour: number = new Date().getHours()): string {
  if (hour >= 5 && hour < 12) return 'Good Morning,';
  if (hour >= 12 && hour < 17) return 'Good Afternoon,';
  if (hour >= 17 && hour < 21) return 'Good Evening,';
  return 'Good Night,';
}

export function formatDurationMinutes(totalMinutes: number): string {
  const hrs = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${mins}m`;
}
