import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { Circle, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { COLORS, RADII } from '../theme/theme';

export const GeofencesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { geofences, toggleGeofence, addGeofence, selectedVehicle } = useApp();

  const [zoneName, setZoneName] = useState('');
  const [radius, setRadius] = useState('500');

  const handleCreate = () => {
    const trimmed = zoneName.trim();
    if (!trimmed) return;
    addGeofence({
      name: trimmed,
      latitude: selectedVehicle.latitude,
      longitude: selectedVehicle.longitude,
      radiusMeters: Math.max(100, parseInt(radius, 10) || 500),
      active: true,
      alertOnEnter: true,
      alertOnExit: true,
    });
    setZoneName('');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Geofences</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Map Preview */}
        <View style={styles.mapCard}>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={StyleSheet.absoluteFill}
            initialRegion={{
              latitude: selectedVehicle.latitude,
              longitude: selectedVehicle.longitude,
              latitudeDelta: 0.03,
              longitudeDelta: 0.03,
            }}
          >
            {geofences
              .filter((g) => g.active)
              .map((geo) => (
                <Circle
                  key={geo.id}
                  center={{ latitude: geo.latitude, longitude: geo.longitude }}
                  radius={geo.radiusMeters}
                  strokeColor="rgba(217, 43, 58, 0.7)"
                  fillColor="rgba(217, 43, 58, 0.14)"
                  strokeWidth={2}
                />
              ))}
          </MapView>
        </View>

        {/* Add Geofence Card */}
        <Card style={styles.addCard}>
          <Text style={styles.cardTitle}>Create Circular Geofence</Text>
          <Text style={styles.cardSub}>
            Centered on {selectedVehicle.plate} ({selectedVehicle.shortArea})
          </Text>
          <View style={styles.inputRow}>
            <TextInput
              value={zoneName}
              onChangeText={setZoneName}
              placeholder="Zone name (e.g. Warehouse)"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 2 }]}
            />
            <TextInput
              value={radius}
              onChangeText={setRadius}
              placeholder="Radius (m)"
              keyboardType="numeric"
              placeholderTextColor={COLORS.textMuted}
              style={[styles.input, { flex: 1 }]}
            />
          </View>
          <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
            <Ionicons name="add-circle-outline" size={18} color={COLORS.white} />
            <Text style={styles.createBtnText}>Add Geofence</Text>
          </TouchableOpacity>
        </Card>

        {/* Existing Geofences */}
        <Text style={styles.sectionTitle}>Configured Zones ({geofences.length})</Text>
        {geofences.map((geo) => (
          <Card key={geo.id} style={styles.geoRow}>
            <View style={styles.geoIconBox}>
              <Ionicons name="location" size={18} color={COLORS.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.geoName}>{geo.name}</Text>
              <Text style={styles.geoMeta}>
                Radius: {geo.radiusMeters}m · Enter: {geo.alertOnEnter ? 'Yes' : 'No'} ·
                Exit: {geo.alertOnExit ? 'Yes' : 'No'}
              </Text>
            </View>
            <Switch
              value={geo.active}
              onValueChange={() => toggleGeofence(geo.id)}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </Card>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 14,
    paddingBottom: 40,
  },
  mapCard: {
    height: 200,
    borderRadius: RADII.card,
    overflow: 'hidden',
    backgroundColor: COLORS.border,
  },
  addCard: {
    gap: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  createBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    gap: 6,
  },
  createBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  geoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  geoIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  geoName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  geoMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
