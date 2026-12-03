import React, { useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { COLORS, RADII } from '../theme/theme';
import {
  convertSpeed,
  formatDistance,
  formatSpeed,
  formatTimestamp,
} from '../utils/formatters';
import { Vehicle, VehicleStatus } from '../types';
import { MainTabParamList, RootStackParamList } from '../navigation/types';

type VehiclesNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Vehicles'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type FilterTab = 'all' | 'running' | 'idle' | 'stopped' | 'no_data';

export const VehiclesScreen: React.FC = () => {
  const navigation = useNavigation<VehiclesNavProp>();
  const {
    vehicles,
    fleetCounts,
    unitSettings,
    selectVehicle,
    updateSpeedLimit,
    oilChanges,
    addOilChange,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');

  // Speed limit modal state
  const [limitModalVehicle, setLimitModalVehicle] = useState<Vehicle | null>(null);
  const [limitInput, setLimitInput] = useState('110');

  // Oil log modal state
  const [oilModalVehicle, setOilModalVehicle] = useState<Vehicle | null>(null);
  const [oilBrandInput, setOilBrandInput] = useState('Shell Helix HX7 10W-40');
  const [oilCostInput, setOilCostInput] = useState('6800');

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vehicles.filter((v) => {
      const matchesFilter =
        activeFilter === 'all' || v.status === (activeFilter as VehicleStatus);
      const matchesQuery =
        !q ||
        v.plate.toLowerCase().includes(q) ||
        v.driverName.toLowerCase().includes(q) ||
        v.address.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [vehicles, searchQuery, activeFilter]);

  const filterChips: { key: FilterTab; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: fleetCounts.total },
    { key: 'running', label: 'Running', count: fleetCounts.running },
    { key: 'idle', label: 'Idle', count: fleetCounts.idle },
    { key: 'stopped', label: 'Stopped', count: fleetCounts.stopped },
    { key: 'no_data', label: 'No Data', count: fleetCounts.noData },
  ];

  const openSpeedLimitModal = (veh: Vehicle) => {
    setLimitModalVehicle(veh);
    setLimitInput(String(veh.speedLimitKmh));
  };

  const saveSpeedLimit = () => {
    if (!limitModalVehicle) return;
    const parsed = parseInt(limitInput, 10);
    if (!Number.isNaN(parsed) && parsed >= 20 && parsed <= 240) {
      updateSpeedLimit(limitModalVehicle.id, parsed);
    }
    setLimitModalVehicle(null);
  };

  const handleAddOilRecord = () => {
    if (!oilModalVehicle) return;
    addOilChange({
      vehicleId: oilModalVehicle.id,
      date: new Date().toISOString().slice(0, 10),
      odometerKm: Math.round(oilModalVehicle.totalDistanceKm),
      nextDueKm: Math.round(oilModalVehicle.totalDistanceKm + 3000),
      oilBrand: oilBrandInput.trim() || 'Engine Oil 10W-40',
      costRs: parseInt(oilCostInput, 10) || 6500,
      notes: 'Logged from Vehicles screen.',
    });
    setOilBrandInput('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Vehicles</Text>
            <Text style={styles.subtitle}>
              {fleetCounts.total} total · {fleetCounts.running} running
            </Text>
          </View>
          <TouchableOpacity
            style={styles.liveMapPill}
            onPress={() => navigation.navigate('LiveMap')}
          >
            <Ionicons name="map-outline" size={16} color={COLORS.primary} />
            <Text style={styles.liveMapPillText}>Live Map</Text>
          </TouchableOpacity>
        </View>

        {/* Search Input */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search vehicles..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {filterChips.map((chip) => {
            const active = activeFilter === chip.key;
            return (
              <TouchableOpacity
                key={chip.key}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setActiveFilter(chip.key)}
              >
                {!active && <View style={styles.chipDot} />}
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {chip.label} ({chip.count})
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Vehicle Cards */}
        {filteredVehicles.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Ionicons name="car-outline" size={36} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No matching vehicles</Text>
            <Text style={styles.emptySub}>Try clearing your search or status filter.</Text>
          </Card>
        ) : (
          filteredVehicles.map((veh) => (
            <Card key={veh.id} style={styles.vehicleCard}>
              {/* Card Top Row */}
              <View style={styles.vehTopRow}>
                <View style={styles.vehIconBox}>
                  <Ionicons name="car-sport" size={22} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.vehPlate}>{veh.plate}</Text>
                  <Text style={styles.vehDriver}>{veh.driverName}</Text>
                </View>
                <View style={styles.badgesRow}>
                  <View style={styles.coBadge}>
                    <Text style={styles.coBadgeText}>{veh.companyTag}</Text>
                  </View>
                  <StatusBadge status={veh.status} />
                </View>
              </View>

              {/* 3-Column Metric Bar */}
              <View style={styles.metricBar}>
                <TouchableOpacity
                  style={styles.metricCol}
                  onPress={() => openSpeedLimitModal(veh)}
                >
                  <Ionicons
                    name="speedometer-outline"
                    size={16}
                    color={COLORS.textSecondary}
                  />
                  <Text style={styles.metricBold}>
                    {formatSpeed(veh.speedKmh, unitSettings.speedUnit)}
                  </Text>
                  <Text style={styles.metricMuted}>
                    /{convertSpeed(veh.speedLimitKmh, unitSettings.speedUnit)}
                  </Text>
                  <Ionicons
                    name="create-outline"
                    size={14}
                    color={COLORS.textMuted}
                  />
                </TouchableOpacity>

                <View style={styles.metricDivider} />

                <View style={styles.metricCol}>
                  <Ionicons
                    name="key-outline"
                    size={16}
                    color={veh.ignition ? COLORS.running : COLORS.stopped}
                  />
                  <Text
                    style={[
                      styles.metricBold,
                      { color: veh.ignition ? COLORS.running : COLORS.stopped },
                    ]}
                  >
                    {veh.ignition ? 'ON' : 'OFF'}
                  </Text>
                </View>

                <View style={styles.metricDivider} />

                <View style={styles.metricCol}>
                  <Ionicons name="navigate-outline" size={15} color={COLORS.textSecondary} />
                  <Text style={styles.metricBold}>
                    {formatDistance(veh.totalDistanceKm, unitSettings.distanceUnit)}
                  </Text>
                </View>
              </View>

              {/* Telemetry Metadata */}
              <View style={styles.metaList}>
                <View style={styles.metaRow}>
                  <Ionicons name="time-outline" size={15} color={COLORS.textMuted} />
                  <Text style={styles.metaTextBold}>
                    Updated : {formatTimestamp(veh.lastUpdatedIso, unitSettings.timeFormat)}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Ionicons name="flash" size={15} color={COLORS.idle} />
                  <Text style={styles.metaTextBold}>
                    Car {veh.carVoltage.toFixed(1)}V · Device {veh.deviceVoltage.toFixed(2)}V
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Ionicons name="calendar-outline" size={15} color={COLORS.textMuted} />
                  <Text style={styles.metaText}>
                    AMC: {veh.amcDaysInstalled}d since install · {veh.amcDaysLeft}d left · Rs{' '}
                    {veh.amcDueRs}
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Ionicons name="location-outline" size={15} color={COLORS.primary} />
                  <Text style={styles.metaTextBold} numberOfLines={1}>
                    {veh.address}
                  </Text>
                </View>
              </View>

              {/* Action Buttons Row */}
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.actionChip}
                  onPress={() => openSpeedLimitModal(veh)}
                >
                  <Ionicons name="speedometer-outline" size={15} color={COLORS.textPrimary} />
                  <Text style={styles.actionChipText}>
                    Limit {convertSpeed(veh.speedLimitKmh, unitSettings.speedUnit)}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionChip}
                  onPress={() =>
                    navigation.navigate('ReportDetail', {
                      reportType: 'history_pdf',
                      title: 'History PDF',
                    })
                  }
                >
                  <Ionicons name="time-outline" size={15} color={COLORS.textPrimary} />
                  <Text style={styles.actionChipText}>History</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.actionChip}
                  onPress={() => setOilModalVehicle(veh)}
                >
                  <Ionicons name="water-outline" size={15} color={COLORS.textPrimary} />
                  <Text style={styles.actionChipText}>Oil</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.trackBtn}
                  onPress={() => {
                    selectVehicle(veh.id);
                    navigation.navigate('LiveMap', { focusVehicleId: veh.id });
                  }}
                >
                  <Ionicons name="navigate" size={14} color={COLORS.white} />
                  <Text style={styles.trackBtnText}>Track</Text>
                </TouchableOpacity>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      {/* Speed Limit Modal */}
      <Modal
        visible={limitModalVehicle !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setLimitModalVehicle(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Speed Limit ({limitModalVehicle?.plate})
            </Text>
            <Text style={styles.modalSub}>
              Set overspeed alert threshold in km/h (20 – 240)
            </Text>
            <TextInput
              value={limitInput}
              onChangeText={setLimitInput}
              keyboardType="numeric"
              style={styles.modalInput}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setLimitModalVehicle(null)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveBtn} onPress={saveSpeedLimit}>
                <Text style={styles.modalSaveText}>Save Limit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Oil Change Log Modal */}
      <Modal
        visible={oilModalVehicle !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setOilModalVehicle(null)}
      >
        <View style={styles.modalBackdropBottom}>
          <View style={styles.oilSheet}>
            <View style={styles.oilHeader}>
              <Text style={styles.modalTitle}>
                Oil Change Log — {oilModalVehicle?.plate}
              </Text>
              <TouchableOpacity onPress={() => setOilModalVehicle(null)}>
                <Ionicons name="close" size={22} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 210 }} showsVerticalScrollIndicator={false}>
              {oilChanges.map((item) => (
                <View key={item.id} style={styles.oilItem}>
                  <Text style={styles.oilBrand}>{item.oilBrand}</Text>
                  <Text style={styles.oilMeta}>
                    {item.date} · Odo {item.odometerKm} km · Next {item.nextDueKm} km · Rs{' '}
                    {item.costRs}
                  </Text>
                </View>
              ))}
            </ScrollView>

            <Text style={styles.oilAddTitle}>Log New Oil Change</Text>
            <TextInput
              value={oilBrandInput}
              onChangeText={setOilBrandInput}
              placeholder="Oil brand & grade"
              style={styles.modalInput}
            />
            <TextInput
              value={oilCostInput}
              onChangeText={setOilCostInput}
              placeholder="Cost (PKR)"
              keyboardType="numeric"
              style={styles.modalInput}
            />
            <TouchableOpacity style={styles.modalSaveBtnFull} onPress={handleAddOilRecord}>
              <Text style={styles.modalSaveText}>Add Service Entry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 110,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  liveMapPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    gap: 6,
  },
  liveMapPillText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.noDataSoft,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    padding: 0,
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  chipActive: {
    backgroundColor: COLORS.darkPill,
    borderColor: COLORS.darkPill,
  },
  chipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.textMuted,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  vehicleCard: {
    gap: 14,
  },
  vehTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  vehIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehPlate: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  vehDriver: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  coBadge: {
    backgroundColor: COLORS.runningSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  coBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.running,
  },
  metricBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  metricDivider: {
    width: 1,
    height: 20,
    backgroundColor: COLORS.border,
  },
  metricBold: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  metricMuted: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  metaList: {
    gap: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metaText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  metaTextBold: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 2,
  },
  actionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: RADII.pill,
    paddingHorizontal: 11,
    paddingVertical: 8,
    gap: 4,
  },
  actionChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  trackBtn: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 15,
    paddingVertical: 9,
    gap: 5,
  },
  trackBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalBackdropBottom: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 20,
    gap: 10,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  modalSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  modalCancelBtn: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  modalSaveBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalSaveBtnFull: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 6,
  },
  modalSaveText: {
    fontWeight: '700',
    color: COLORS.white,
  },
  oilSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
  },
  oilHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  oilItem: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  oilBrand: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  oilMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  oilAddTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
});
