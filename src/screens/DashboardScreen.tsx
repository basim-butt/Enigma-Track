import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { PolicyModal, PolicyType } from '../components/PolicyModal';
import { AlertsModal } from '../components/AlertsModal';
import { COLORS, RADII } from '../theme/theme';
import {
  formatDistance,
  formatSpeed,
  getTimeAwareGreeting,
} from '../utils/formatters';
import { MainTabParamList, RootStackParamList } from '../navigation/types';

type DashboardNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Dashboard'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<DashboardNavProp>();
  const {
    user,
    vehicles,
    selectedVehicle,
    unitSettings,
    weather,
    fuelPrices,
    fleetCounts,
    unreadAlertCount,
    selectVehicle,
  } = useApp();

  const [policyType, setPolicyType] = useState<PolicyType>(null);
  const [alertsVisible, setAlertsVisible] = useState(false);

  const greeting = getTimeAwareGreeting();
  const total = Math.max(fleetCounts.total, 1);

  const statusTiles = [
    {
      label: 'RUNNING',
      count: fleetCounts.running,
      color: COLORS.running,
      bg: COLORS.runningSoft,
      icon: 'car-outline' as const,
    },
    {
      label: 'IDLE',
      count: fleetCounts.idle,
      color: COLORS.idle,
      bg: COLORS.idleSoft,
      icon: 'pause-circle-outline' as const,
    },
    {
      label: 'STOPPED',
      count: fleetCounts.stopped,
      color: COLORS.stopped,
      bg: COLORS.stoppedSoft,
      icon: 'stop-circle-outline' as const,
    },
    {
      label: 'INACTIVE',
      count: fleetCounts.inactive,
      color: COLORS.inactive,
      bg: COLORS.inactiveSoft,
      icon: 'moon-outline' as const,
    },
  ];

  const quickLinks = [
    {
      label: 'Live Map',
      icon: 'location-outline' as const,
      color: COLORS.inactive,
      bg: COLORS.inactiveSoft,
      onPress: () => navigation.navigate('LiveMap'),
    },
    {
      label: 'History',
      icon: 'time-outline' as const,
      color: COLORS.purple,
      bg: COLORS.purpleSoft,
      onPress: () =>
        navigation.navigate('ReportDetail', {
          reportType: 'history_pdf',
          title: 'History PDF',
        }),
    },
    {
      label: 'Alerts',
      icon: 'flash-outline' as const,
      color: COLORS.idle,
      bg: COLORS.idleSoft,
      onPress: () => setAlertsVisible(true),
    },
    {
      label: 'Reports',
      icon: 'document-text-outline' as const,
      color: COLORS.running,
      bg: COLORS.runningSoft,
      onPress: () => navigation.navigate('Reports'),
    },
    {
      label: 'Geofences',
      icon: 'pin-outline' as const,
      color: COLORS.primary,
      bg: COLORS.primarySoft,
      onPress: () => navigation.navigate('Geofences'),
    },
    {
      label: 'Settings',
      icon: 'settings-outline' as const,
      color: COLORS.textSecondary,
      bg: COLORS.noDataSoft,
      onPress: () => navigation.navigate('Settings'),
    },
  ];

  const weatherIcon = (icon: string) => {
    switch (icon) {
      case 'sunny':
        return 'sunny';
      case 'cloudy':
        return 'cloudy';
      case 'rainy':
        return 'rainy';
      default:
        return 'partly-sunny';
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greetingText}>{greeting}</Text>
            <Text style={styles.userName}>{user.name}</Text>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={() => setAlertsVisible(true)}
              accessibilityLabel="Open Alerts"
            >
              <Ionicons name="notifications-outline" size={22} color={COLORS.textPrimary} />
              {unreadAlertCount > 0 && (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>{unreadAlertCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.vehicleCountPill}
              onPress={() => navigation.navigate('Vehicles')}
            >
              <Text style={styles.vehicleCountNum}>{fleetCounts.total}</Text>
              <Text style={styles.vehicleCountLabel}>Vehicles</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Search / Urdu AI Prompt Bar */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.askBar}
          onPress={() => navigation.navigate('AskQuery')}
        >
          <Ionicons name="search-outline" size={20} color={COLORS.textMuted} />
          <Text style={styles.askPlaceholder}>گاڑی کے بارے میں پوچھیں...</Text>
          <View style={styles.micBtn}>
            <Ionicons name="mic" size={18} color={COLORS.white} />
          </View>
        </TouchableOpacity>

        {/* Fleet Status Card */}
        <Card>
          <View style={styles.cardHeaderRow}>
            <View>
              <Text style={styles.cardTitle}>Fleet Status</Text>
              <Text style={styles.cardSubtitle}>
                {fleetCounts.total} vehicles · {fleetCounts.online} online · {fleetCounts.offline}{' '}
                offline
              </Text>
            </View>
            <View style={styles.livePill}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>Live</Text>
            </View>
          </View>

          {/* Segmented Horizontal Progress Bar */}
          <View style={styles.progressBarTrack}>
            {fleetCounts.running > 0 && (
              <View
                style={[
                  styles.progressSegment,
                  {
                    flex: fleetCounts.running / total,
                    backgroundColor: COLORS.running,
                  },
                ]}
              />
            )}
            {fleetCounts.idle > 0 && (
              <View
                style={[
                  styles.progressSegment,
                  {
                    flex: fleetCounts.idle / total,
                    backgroundColor: COLORS.idle,
                  },
                ]}
              />
            )}
            {fleetCounts.stopped > 0 && (
              <View
                style={[
                  styles.progressSegment,
                  {
                    flex: fleetCounts.stopped / total,
                    backgroundColor: COLORS.stopped,
                  },
                ]}
              />
            )}
            {fleetCounts.inactive > 0 && (
              <View
                style={[
                  styles.progressSegment,
                  {
                    flex: fleetCounts.inactive / total,
                    backgroundColor: COLORS.inactive,
                  },
                ]}
              />
            )}
          </View>

          {/* 4 Colored Status Tiles */}
          <View style={styles.tilesRow}>
            {statusTiles.map((tile) => (
              <TouchableOpacity
                key={tile.label}
                style={[styles.statusTile, { backgroundColor: tile.bg }]}
                onPress={() => navigation.navigate('Vehicles')}
              >
                <View style={[styles.tileIconWrap, { backgroundColor: COLORS.white }]}>
                  <Ionicons name={tile.icon} size={17} color={tile.color} />
                </View>
                <Text style={[styles.tileCount, { color: tile.color }]}>{tile.count}</Text>
                <Text style={styles.tileLabel}>{tile.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Expired & No Data Pills */}
          <View style={styles.bottomPillsRow}>
            <View style={styles.summaryPill}>
              <View style={[styles.smallDot, { backgroundColor: COLORS.expired }]} />
              <Text style={styles.summaryPillLabel}>Expired</Text>
              <Text style={styles.summaryPillCount}>{fleetCounts.expired}</Text>
            </View>
            <View style={styles.summaryPill}>
              <View style={[styles.smallDot, { backgroundColor: COLORS.noData }]} />
              <Text style={styles.summaryPillLabel}>No Data</Text>
              <Text style={styles.summaryPillCount}>{fleetCounts.noData}</Text>
            </View>
          </View>
        </Card>

        {/* Today's Summary */}
        <Card>
          <Text style={styles.cardTitle}>Today's Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Today's Distance</Text>
            <Text style={styles.summaryValue}>
              {formatDistance(selectedVehicle.todayDistanceKm, unitSettings.distanceUnit)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total GPS Distance</Text>
            <Text style={styles.summaryValue}>
              {formatDistance(selectedVehicle.totalDistanceKm, unitSettings.distanceUnit)}
            </Text>
          </View>
        </Card>

        {/* Daily Fuel Consumption Row */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate('ReportDetail', {
              reportType: 'fuel',
              title: 'Fuel Report',
            })
          }
        >
          <Card style={styles.fuelRowCard}>
            <View style={styles.fuelIconBox}>
              <Ionicons name="water" size={22} color={COLORS.white} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.fuelValueLine}>
                <Text style={styles.fuelBigNum}>
                  {selectedVehicle.fuelTodayL.toFixed(2)} L
                </Text>
                <Text style={styles.fuelTodayText}> today</Text>
              </View>
              <Text style={styles.fuelSubText}>
                {selectedVehicle.todayDistanceKm.toFixed(1)} {unitSettings.distanceUnit} across{' '}
                {fleetCounts.total} vehicle
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </Card>
        </TouchableOpacity>

        {/* Fuel Prices (PKR) Card */}
        <Card>
          <Text style={styles.cardTitle}>Fuel Prices (PKR)</Text>
          <View style={styles.fuelPricesRow}>
            <View style={styles.fuelPriceItem}>
              <View style={[styles.fuelDotBadge, { backgroundColor: COLORS.runningSoft }]}>
                <MaterialCommunityIcons name="gas-station" size={18} color={COLORS.running} />
              </View>
              <Text style={styles.fuelPriceValue}>Rs {fuelPrices.petrolPkr.toFixed(2)}</Text>
              <Text style={styles.fuelPriceLabel}>Petrol / L</Text>
            </View>
            <View style={styles.fuelPriceDivider} />
            <View style={styles.fuelPriceItem}>
              <View style={[styles.fuelDotBadge, { backgroundColor: COLORS.idleSoft }]}>
                <MaterialCommunityIcons name="gas-station" size={18} color={COLORS.idle} />
              </View>
              <Text style={styles.fuelPriceValue}>Rs {fuelPrices.dieselPkr.toFixed(2)}</Text>
              <Text style={styles.fuelPriceLabel}>Diesel / L</Text>
            </View>
          </View>
          <Text style={styles.updatedAtText}>Updated {fuelPrices.updatedAt}</Text>
        </Card>

        {/* Terms & Refund Policy Card */}
        <Card>
          <View style={styles.policyHeader}>
            <View style={styles.shieldBox}>
              <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Terms & Refund Policy</Text>
              <Text style={styles.urduPolicyText}>
                شرائط و ضوابط اور ریفنڈ پالیسی ضرور پڑھیں
              </Text>
            </View>
          </View>

          <View style={styles.policyButtonsRow}>
            <TouchableOpacity
              style={styles.policyBtn}
              onPress={() => setPolicyType('tracking')}
            >
              <Ionicons name="document-text-outline" size={16} color={COLORS.textPrimary} />
              <Text style={styles.policyBtnText}>Tracking Agreement</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.policyBtn}
              onPress={() => setPolicyType('refund')}
            >
              <Ionicons name="return-down-back-outline" size={16} color={COLORS.textPrimary} />
              <Text style={styles.policyBtnText}>Refund Policy</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Weather Forecast Strip */}
        <Card>
          <Text style={styles.cardTitle}>Weather — {selectedVehicle.shortArea}</Text>
          <Text style={styles.weatherVehicleCode}>{selectedVehicle.plate}</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.weatherStrip}
          >
            {weather.map((day) => (
              <View key={day.day} style={styles.weatherDayCard}>
                <Text style={styles.weatherDayName}>{day.day}</Text>
                <Ionicons
                  name={weatherIcon(day.icon)}
                  size={24}
                  color={COLORS.textPrimary}
                  style={{ marginVertical: 8 }}
                />
                <Text style={styles.weatherTemp}>
                  {day.highC}° / {day.lowC}°
                </Text>
              </View>
            ))}
          </ScrollView>
        </Card>

        {/* Quick Links (3x2 Grid) */}
        <Card>
          <Text style={[styles.cardTitle, { marginBottom: 14 }]}>Quick Links</Text>
          <View style={styles.quickGrid}>
            {quickLinks.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.quickItem}
                onPress={item.onPress}
              >
                <View style={[styles.quickIconBox, { backgroundColor: item.bg }]}>
                  <Ionicons name={item.icon} size={22} color={item.color} />
                </View>
                <Text style={styles.quickLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Recent Vehicles Card */}
        <Card>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Recent Vehicles</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Vehicles')}>
              <Text style={styles.seeAllText}>See All</Text>
            </TouchableOpacity>
          </View>

          {vehicles.length === 0 ? (
            <Text style={{ fontSize: 13, color: COLORS.textSecondary, paddingVertical: 8 }}>
              No vehicles assigned to your account yet.
            </Text>
          ) : (
            vehicles.map((veh) => (
              <TouchableOpacity
                key={veh.id}
                style={styles.recentVehRow}
                onPress={() => {
                  selectVehicle(veh.id);
                  navigation.navigate('LiveMap', { focusVehicleId: veh.id });
                }}
              >
                <View style={styles.recentCarBox}>
                  <Ionicons name="car-sport" size={20} color={COLORS.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.recentPlate}>{veh.plate}</Text>
                  <Text style={styles.recentDriver}>{veh.driverName}</Text>
                </View>
                <View style={styles.recentRight}>
                  <StatusBadge status={veh.status} />
                  <Text style={styles.recentSpeed}>
                    {formatSpeed(veh.speedKmh, unitSettings.speedUnit)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </Card>
      </ScrollView>

      <PolicyModal
        visible={policyType !== null}
        policyType={policyType}
        onClose={() => setPolicyType(null)}
      />
      <AlertsModal
        visible={alertsVisible}
        onClose={() => setAlertsVisible(false)}
      />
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
    marginBottom: 2,
  },
  greetingText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bellBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  bellBadge: {
    position: 'absolute',
    top: 6,
    right: 7,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  bellBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  vehicleCountPill: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 7,
    alignItems: 'center',
  },
  vehicleCountNum: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
  },
  vehicleCountLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  askBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADII.card,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  askPlaceholder: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'left',
  },
  micBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.runningSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    gap: 5,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.running,
  },
  liveText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.running,
  },
  progressBarTrack: {
    flexDirection: 'row',
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.noDataSoft,
    overflow: 'hidden',
    marginBottom: 14,
    gap: 2,
  },
  progressSegment: {
    height: '100%',
    borderRadius: 4,
  },
  tilesRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  statusTile: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
  },
  tileIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  tileCount: {
    fontSize: 18,
    fontWeight: '800',
  },
  tileLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  bottomPillsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 8,
  },
  smallDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  summaryPillLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  summaryPillCount: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
  },
  fuelRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  fuelIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0EA5E9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fuelValueLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  fuelBigNum: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0284C7',
  },
  fuelTodayText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  fuelSubText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  fuelPricesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  fuelPriceItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  fuelDotBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  fuelPriceValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  fuelPriceLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  fuelPriceDivider: {
    width: 1,
    height: 48,
    backgroundColor: COLORS.divider,
  },
  updatedAtText: {
    textAlign: 'center',
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 12,
  },
  policyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  shieldBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urduPolicyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 3,
    textAlign: 'left',
  },
  policyButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  policyBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 10,
    gap: 6,
  },
  policyBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  weatherVehicleCode: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 12,
  },
  weatherStrip: {
    gap: 10,
    paddingRight: 4,
  },
  weatherDayCard: {
    width: 82,
    backgroundColor: COLORS.background,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  weatherDayName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  weatherTemp: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
  quickItem: {
    width: '31%',
    alignItems: 'center',
    gap: 8,
  },
  quickIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  recentVehRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 4,
  },
  recentCarBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentPlate: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  recentDriver: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  recentRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  recentSpeed: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
});
