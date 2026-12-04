import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { COLORS } from '../theme/theme';
import { VoiceAlertTriggers } from '../types';

export const VoiceAlertSettingsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { alertSettings, updateAlertSettings, selectedVehicle } = useApp();

  const toggleTrigger = (key: keyof VoiceAlertTriggers) => {
    updateAlertSettings({
      voiceAlertTriggers: {
        ...alertSettings.voiceAlertTriggers,
        [key]: !alertSettings.voiceAlertTriggers[key],
      },
    });
  };

  const triggerRows: {
    key: keyof VoiceAlertTriggers;
    title: string;
    urdu: string;
  }[] = [
    { key: 'ignitionOn', title: 'Ignition ON', urdu: 'گاڑی کا انجن آن ہو گیا ہے' },
    { key: 'ignitionOff', title: 'Ignition OFF', urdu: 'گاڑی کا انجن بند ہو گیا ہے' },
    { key: 'overspeed', title: 'Overspeed Warning', urdu: 'گاڑی مقررہ حد سے تیز چل رہی ہے' },
    { key: 'geofence', title: 'Geofence Entry / Exit', urdu: 'گاڑی جیو فینس زون میں داخل یا خارج ہوئی' },
    { key: 'lowBattery', title: 'Low Battery Alert', urdu: 'گاڑی کی بیٹری کم ہے' },
  ];

  const handlePreview = () => {
    const isUrdu = alertSettings.notificationLanguage === 'ur';
    Alert.alert(
      'Voice Alert Preview',
      isUrdu
        ? `آواز: "گاڑی ${selectedVehicle.plate} کا انجن آن ہو گیا ہے"`
        : `Voice: "Vehicle ${selectedVehicle.plate} ignition has turned ON."`,
    );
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
        <Text style={styles.headerTitle}>Voice Alert Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.masterCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.masterTitle}>Voice Notifications</Text>
            <Text style={styles.masterSub}>
              Language:{' '}
              {alertSettings.notificationLanguage === 'ur'
                ? 'اردو (Urdu)'
                : 'English'}
            </Text>
          </View>
          <Switch
            value={alertSettings.voiceNotificationsEnabled}
            onValueChange={(val) =>
              updateAlertSettings({ voiceNotificationsEnabled: val })
            }
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.white}
          />
        </Card>

        <Card style={styles.listCard}>
          {triggerRows.map((item, idx) => (
            <View
              key={item.key}
              style={[
                styles.row,
                idx === triggerRows.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{item.title}</Text>
                <Text style={styles.rowUrdu}>{item.urdu}</Text>
              </View>
              <Switch
                value={alertSettings.voiceAlertTriggers[item.key]}
                onValueChange={() => toggleTrigger(item.key)}
                trackColor={{ false: COLORS.border, true: COLORS.primary }}
                thumbColor={COLORS.white}
              />
            </View>
          ))}
        </Card>

        <TouchableOpacity style={styles.previewBtn} onPress={handlePreview}>
          <Ionicons name="volume-high" size={18} color={COLORS.white} />
          <Text style={styles.previewBtnText}>Test Voice Alert</Text>
        </TouchableOpacity>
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
  },
  masterCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  masterTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  masterSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  listCard: {
    padding: 0,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    gap: 12,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  rowUrdu: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 14,
    gap: 8,
  },
  previewBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
