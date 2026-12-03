import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, RADII } from '../theme/theme';
import { VehicleStatus } from '../types';

const STATUS_CONFIG: Record<
  VehicleStatus,
  { label: string; color: string; bg: string }
> = {
  running: { label: 'Running', color: COLORS.running, bg: COLORS.runningSoft },
  idle: { label: 'Idle', color: COLORS.idle, bg: COLORS.idleSoft },
  stopped: { label: 'Stopped', color: COLORS.stopped, bg: COLORS.stoppedSoft },
  inactive: { label: 'Inactive', color: COLORS.inactive, bg: COLORS.inactiveSoft },
  expired: { label: 'Expired', color: COLORS.expired, bg: COLORS.expiredSoft },
  no_data: { label: 'No Data', color: COLORS.noData, bg: COLORS.noDataSoft },
};

export const StatusBadge: React.FC<{ status: VehicleStatus }> = ({ status }) => {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.no_data;
  return (
    <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
      <View style={[styles.dot, { backgroundColor: cfg.color }]} />
      <Text style={[styles.label, { color: cfg.color }]}>{cfg.label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
  },
});
