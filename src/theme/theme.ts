import { Platform, ViewStyle } from 'react-native';

export const COLORS = {
  background: '#F6F7F9',
  card: '#FFFFFF',
  primary: '#D92B3A',
  primarySoft: '#FDECEC',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  border: '#E5E7EB',
  divider: '#F1F5F9',

  // Status colors
  running: '#16A34A',
  runningSoft: '#ECFDF5',
  idle: '#EAB308',
  idleSoft: '#FEFCE8',
  stopped: '#DC2626',
  stoppedSoft: '#FEF2F2',
  inactive: '#2563EB',
  inactiveSoft: '#EFF6FF',
  expired: '#9333EA',
  expiredSoft: '#F5F3FF',
  noData: '#6B7280',
  noDataSoft: '#F3F4F6',

  // Accent tints
  cyan: '#0284C7',
  cyanSoft: '#E0F2FE',
  purple: '#7C3AED',
  purpleSoft: '#F3E8FF',
  orange: '#EA580C',
  orangeSoft: '#FFF7ED',
  white: '#FFFFFF',
  darkPill: '#111827',
};

export const RADII = {
  card: 16,
  pill: 999,
  button: 12,
  badge: 10,
  input: 14,
};

export const CARD_SHADOW: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  android: {
    elevation: 2,
    shadowColor: '#0F172A',
  },
  default: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
});

export const FLOATING_SHADOW: ViewStyle = Platform.select({
  ios: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  android: {
    elevation: 6,
    shadowColor: '#0F172A',
  },
  default: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
});

export const APP_VERSION = 'Enigma Track v1.0.0';
