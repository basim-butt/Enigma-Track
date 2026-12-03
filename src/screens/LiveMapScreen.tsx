import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, {
  Circle,
  MapType,
  Marker,
  Polyline,
  PROVIDER_GOOGLE,
  Region,
} from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '../context/AppContext';
import { CarMarkerIcon } from '../components/CarMarkerIcon';
import { StatusBadge } from '../components/StatusBadge';
import { COLORS, FLOATING_SHADOW, RADII } from '../theme/theme';
import { formatSpeed } from '../utils/formatters';
import { VehicleStatus } from '../types';
import { MainTabParamList, RootStackParamList } from '../navigation/types';

type LiveMapNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'LiveMap'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const MAP_TYPES: MapType[] = ['standard', 'satellite', 'hybrid'];
const FILTER_OPTIONS: ('all' | VehicleStatus)[] = ['all', 'running', 'idle', 'stopped'];

export const LiveMapScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<LiveMapNavProp>();
  const mapRef = useRef<MapView | null>(null);

  const {
    vehicles,
    selectedVehicle,
    selectVehicle,
    fleetCounts,
    unitSettings,
    geofences,
    isSimulating,
    toggleSimulation,
    isRefreshing,
    refreshTelemetry,
  } = useApp();

  const [mapTypeIndex, setMapTypeIndex] = useState(0);
  const [filterIndex, setFilterIndex] = useState(0);
  const [showRoute, setShowRoute] = useState(false);
  const [lockVehicle, setLockVehicle] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [region, setRegion] = useState<Region>({
    latitude: selectedVehicle.latitude,
    longitude: selectedVehicle.longitude,
    latitudeDelta: 0.025,
    longitudeDelta: 0.025,
  });

  const activeFilter = FILTER_OPTIONS[filterIndex];
  const filteredVehicles = vehicles.filter(
    (v) => activeFilter === 'all' || v.status === activeFilter,
  );

  // Follow selected vehicle when lockVehicle is enabled
  useEffect(() => {
    if (!lockVehicle) return;
    const nextRegion: Region = {
      latitude: selectedVehicle.latitude,
      longitude: selectedVehicle.longitude,
      latitudeDelta: region.latitudeDelta,
      longitudeDelta: region.longitudeDelta,
    };
    mapRef.current?.animateToRegion(nextRegion, 450);
  }, [selectedVehicle.latitude, selectedVehicle.longitude, lockVehicle]);

  const cycleMapType = () => {
    setMapTypeIndex((prev) => (prev + 1) % MAP_TYPES.length);
  };

  const cycleFilter = () => {
    setFilterIndex((prev) => (prev + 1) % FILTER_OPTIONS.length);
  };

  const recenterMap = () => {
    const target: Region = {
      latitude: selectedVehicle.latitude,
      longitude: selectedVehicle.longitude,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    };
    setRegion(target);
    mapRef.current?.animateToRegion(target, 400);
  };

  const zoomBy = (factor: number) => {
    const next: Region = {
      ...region,
      latitudeDelta: Math.min(Math.max(region.latitudeDelta * factor, 0.002), 5),
      longitudeDelta: Math.min(Math.max(region.longitudeDelta * factor, 0.002), 5),
    };
    setRegion(next);
    mapRef.current?.animateToRegion(next, 250);
  };

  const topOffset = Math.max(insets.top + 10, 18);
  const bottomControlsOffset = Math.max(insets.bottom + 84, 96);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        mapType={MAP_TYPES[mapTypeIndex]}
        initialRegion={region}
        onRegionChangeComplete={(r) => setRegion(r)}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={false}
        toolbarEnabled={false}
      >
        {geofences
          .filter((g) => g.active)
          .map((geo) => (
            <Circle
              key={geo.id}
              center={{ latitude: geo.latitude, longitude: geo.longitude }}
              radius={geo.radiusMeters}
              strokeColor="rgba(217, 43, 58, 0.55)"
              fillColor="rgba(217, 43, 58, 0.08)"
              strokeWidth={1.5}
            />
          ))}

        {showRoute && selectedVehicle.routeHistory.length > 1 && (
          <Polyline
            coordinates={selectedVehicle.routeHistory}
            strokeColor={COLORS.primary}
            strokeWidth={4}
          />
        )}

        {filteredVehicles.map((veh) => (
          <Marker
            key={veh.id}
            coordinate={{ latitude: veh.latitude, longitude: veh.longitude }}
            anchor={{ x: 0.5, y: 0.5 }}
            onPress={() => {
              selectVehicle(veh.id);
              setSheetOpen(true);
            }}
          >
            <CarMarkerIcon
              heading={veh.heading}
              isRunning={veh.status === 'running'}
            />
          </Marker>
        ))}
      </MapView>

      {/* Top Floating Bar */}
      <View style={[styles.topBar, { top: topOffset }]}>
        <TouchableOpacity style={styles.squareBtn} onPress={cycleMapType}>
          <Ionicons name="map-outline" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.statusPill}
          onPress={() => setSheetOpen((prev) => !prev)}
        >
          <Text style={styles.statusPillText}>
            {fleetCounts.online}/{fleetCounts.total} online
          </Text>
          <Text style={styles.statusAreaText} numberOfLines={1}>
            · {selectedVehicle.shortArea}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.squareBtn,
            activeFilter !== 'all' && styles.squareBtnActive,
          ]}
          onPress={cycleFilter}
        >
          <Ionicons
            name="funnel-outline"
            size={20}
            color={activeFilter !== 'all' ? COLORS.white : COLORS.textPrimary}
          />
        </TouchableOpacity>
      </View>

      {activeFilter !== 'all' && (
        <View style={[styles.filterChipBanner, { top: topOffset + 52 }]}>
          <Text style={styles.filterChipText}>
            Filter: {activeFilter.toUpperCase()} ({filteredVehicles.length})
          </Text>
        </View>
      )}

      {/* Right-Side Floating Stack */}
      <View style={[styles.rightStack, { top: topOffset + 58 }]}>
        <TouchableOpacity
          style={[styles.squareBtn, showRoute && styles.squareBtnActive]}
          onPress={() => setShowRoute((prev) => !prev)}
        >
          <MaterialCommunityIcons
            name="source-branch"
            size={20}
            color={showRoute ? COLORS.white : COLORS.textPrimary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.squareBtn, lockVehicle && styles.squareBtnTinted]}
          onPress={() => setLockVehicle((prev) => !prev)}
        >
          <Ionicons
            name="radio-button-on"
            size={20}
            color={lockVehicle ? COLORS.primary : COLORS.textPrimary}
          />
        </TouchableOpacity>

        <TouchableOpacity style={styles.squareBtn} onPress={refreshTelemetry}>
          {isRefreshing ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <Ionicons name="refresh" size={20} color={COLORS.textPrimary} />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.squareBtn, isSimulating && styles.squareBtnActive]}
          onPress={toggleSimulation}
        >
          <Ionicons
            name={isSimulating ? 'pause' : 'play'}
            size={18}
            color={isSimulating ? COLORS.white : COLORS.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Bottom-Right Controls */}
      <View
        style={[
          styles.bottomRightControls,
          { bottom: sheetOpen ? bottomControlsOffset + 150 : bottomControlsOffset },
        ]}
      >
        <TouchableOpacity style={styles.roundBtn} onPress={recenterMap}>
          <Ionicons name="locate" size={21} color={COLORS.primary} />
        </TouchableOpacity>

        <View style={styles.zoomGroup}>
          <TouchableOpacity style={styles.zoomBtn} onPress={() => zoomBy(0.6)}>
            <Ionicons name="add" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <View style={styles.zoomDivider} />
          <TouchableOpacity style={styles.zoomBtn} onPress={() => zoomBy(1.6)}>
            <Ionicons name="remove" size={22} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Compact Vehicle Info Sheet */}
      {sheetOpen && (
        <View style={[styles.infoSheet, { bottom: Math.max(insets.bottom + 78, 88) }]}>
          <View style={styles.sheetTop}>
            <View style={{ flex: 1 }}>
              <View style={styles.sheetTitleRow}>
                <Text style={styles.sheetPlate}>{selectedVehicle.plate}</Text>
                <StatusBadge status={selectedVehicle.status} />
              </View>
              <Text style={styles.sheetAddress} numberOfLines={2}>
                {selectedVehicle.address}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.sheetClose}
              onPress={() => setSheetOpen(false)}
            >
              <Ionicons name="close" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.sheetMetricsRow}>
            <View style={styles.sheetMetric}>
              <Text style={styles.sheetMetricLabel}>Speed</Text>
              <Text style={styles.sheetMetricVal}>
                {formatSpeed(selectedVehicle.speedKmh, unitSettings.speedUnit)}
              </Text>
            </View>
            <View style={styles.sheetMetric}>
              <Text style={styles.sheetMetricLabel}>Ignition</Text>
              <Text
                style={[
                  styles.sheetMetricVal,
                  { color: selectedVehicle.ignition ? COLORS.running : COLORS.stopped },
                ]}
              >
                {selectedVehicle.ignition ? 'ON' : 'OFF'}
              </Text>
            </View>
            <View style={styles.sheetMetric}>
              <Text style={styles.sheetMetricLabel}>Battery</Text>
              <Text style={styles.sheetMetricVal}>
                {selectedVehicle.carVoltage.toFixed(1)}V
              </Text>
            </View>
          </View>

          <View style={styles.sheetActionsRow}>
            <TouchableOpacity
              style={styles.sheetSecondaryBtn}
              onPress={() =>
                navigation.navigate('ReportDetail', {
                  reportType: 'history_pdf',
                  title: 'History PDF',
                })
              }
            >
              <Ionicons name="time-outline" size={16} color={COLORS.textPrimary} />
              <Text style={styles.sheetSecondaryText}>History</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.sheetPrimaryBtn}
              onPress={toggleSimulation}
            >
              <Ionicons
                name={isSimulating ? 'pause-circle-outline' : 'navigate'}
                size={16}
                color={COLORS.white}
              />
              <Text style={styles.sheetPrimaryText}>
                {isSimulating ? 'Pause Live GPS' : 'Simulate Live GPS'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  squareBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...FLOATING_SHADOW,
  },
  squareBtnActive: {
    backgroundColor: COLORS.primary,
  },
  squareBtnTinted: {
    borderWidth: 1.5,
    borderColor: COLORS.primarySoft,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    maxWidth: '62%',
    gap: 4,
    ...FLOATING_SHADOW,
  },
  statusPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  statusAreaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flexShrink: 1,
  },
  filterChipBanner: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: COLORS.darkPill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  filterChipText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
  },
  rightStack: {
    position: 'absolute',
    right: 16,
    gap: 10,
  },
  bottomRightControls: {
    position: 'absolute',
    right: 16,
    alignItems: 'center',
    gap: 12,
  },
  roundBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...FLOATING_SHADOW,
  },
  zoomGroup: {
    width: 46,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    overflow: 'hidden',
    ...FLOATING_SHADOW,
  },
  zoomBtn: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
  },
  infoSheet: {
    position: 'absolute',
    left: 16,
    right: 16,
    backgroundColor: COLORS.white,
    borderRadius: RADII.card,
    padding: 14,
    ...FLOATING_SHADOW,
  },
  sheetTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  sheetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetPlate: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  sheetAddress: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  sheetClose: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetMetricsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingVertical: 9,
    marginTop: 10,
  },
  sheetMetric: {
    flex: 1,
    alignItems: 'center',
  },
  sheetMetricLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  sheetMetricVal: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 2,
  },
  sheetActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  sheetSecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 11,
    paddingVertical: 10,
    gap: 6,
  },
  sheetSecondaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  sheetPrimaryBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 11,
    paddingVertical: 10,
    gap: 6,
  },
  sheetPrimaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.white,
  },
});
