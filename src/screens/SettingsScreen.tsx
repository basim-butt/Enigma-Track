import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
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
import { PolicyModal, PolicyType } from '../components/PolicyModal';
import { APP_VERSION, COLORS, RADII } from '../theme/theme';
import { MainTabParamList, RootStackParamList } from '../navigation/types';

type SettingsNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Settings'>,
  NativeStackNavigationProp<RootStackParamList>
>;

type PickerKind =
  | 'speedUnit'
  | 'distanceUnit'
  | 'timeFormat'
  | 'speedometer'
  | 'notificationSound'
  | 'notificationLanguage'
  | null;

export const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<SettingsNavProp>();
  const {
    user,
    vehicles,
    signOut,
    syncStatus,
    unitSettings,
    updateUnitSettings,
    alertSettings,
    updateAlertSettings,
    isSimulating,
    toggleSimulation,
  } = useApp();

  const syncBadge = {
    synced: { label: 'Realtime Synced', color: COLORS.running, bg: COLORS.runningSoft },
    connecting: { label: 'Syncing...', color: COLORS.idle, bg: COLORS.idleSoft },
    error: { label: 'Sync Error', color: COLORS.stopped, bg: COLORS.stoppedSoft },
    local: { label: 'Local Mode', color: COLORS.textSecondary, bg: COLORS.noDataSoft },
  }[syncStatus];

  const [pickerKind, setPickerKind] = useState<PickerKind>(null);
  const [policyType, setPolicyType] = useState<PolicyType>(null);
  const [profileOpen, setProfileOpen] = useState(false);

  const pickerConfig: Record<
    Exclude<PickerKind, null>,
    { title: string; options: { label: string; value: string }[]; selected: string }
  > = {
    speedUnit: {
      title: 'Speed Unit',
      options: [
        { label: 'Kilometers per hour (km/h)', value: 'km/h' },
        { label: 'Miles per hour (mph)', value: 'mph' },
      ],
      selected: unitSettings.speedUnit,
    },
    distanceUnit: {
      title: 'Distance Unit',
      options: [
        { label: 'Kilometers (km)', value: 'km' },
        { label: 'Miles (mi)', value: 'mi' },
      ],
      selected: unitSettings.distanceUnit,
    },
    timeFormat: {
      title: 'Time Format',
      options: [
        { label: '12 Hours (AM/PM)', value: '12h' },
        { label: '24 Hours', value: '24h' },
      ],
      selected: unitSettings.timeFormat,
    },
    speedometer: {
      title: 'Speedometer Style',
      options: [
        { label: 'Digital', value: 'digital' },
        { label: 'Analog', value: 'analog' },
      ],
      selected: unitSettings.speedometer,
    },
    notificationSound: {
      title: 'Notification Sound',
      options: [
        { label: 'Device Default', value: 'Device Default' },
        { label: 'Chime', value: 'Chime' },
        { label: 'Alert Siren', value: 'Alert Siren' },
        { label: 'Silent', value: 'Silent' },
      ],
      selected: alertSettings.notificationSound,
    },
    notificationLanguage: {
      title: 'Notification Language',
      options: [
        { label: 'اردو (Urdu)', value: 'ur' },
        { label: 'English', value: 'en' },
      ],
      selected: alertSettings.notificationLanguage,
    },
  };

  const handleSelectPicker = (value: string) => {
    if (!pickerKind) return;
    if (pickerKind === 'speedUnit') {
      updateUnitSettings({ speedUnit: value as 'km/h' | 'mph' });
    } else if (pickerKind === 'distanceUnit') {
      updateUnitSettings({ distanceUnit: value as 'km' | 'mi' });
    } else if (pickerKind === 'timeFormat') {
      updateUnitSettings({ timeFormat: value as '12h' | '24h' });
    } else if (pickerKind === 'speedometer') {
      updateUnitSettings({ speedometer: value as 'digital' | 'analog' });
    } else if (pickerKind === 'notificationSound') {
      updateAlertSettings({ notificationSound: value });
    } else if (pickerKind === 'notificationLanguage') {
      updateAlertSettings({ notificationLanguage: value as 'ur' | 'en' });
    }
    setPickerKind(null);
  };

  const handleSupport = async () => {
    const mailUrl = `mailto:${user.email}?subject=Enigma%20Track%20Support`;
    const canOpen = await Linking.canOpenURL(mailUrl);
    if (canOpen) {
      await Linking.openURL(mailUrl);
    } else {
      Alert.alert('Contact & Support', `Email us at ${user.email}`);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of Enigma Track?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            void signOut();
          },
        },
      ],
    );
  };

  const renderRow = (
    icon: keyof typeof Ionicons.glyphMap,
    iconBg: string,
    iconColor: string,
    title: string,
    valueText?: string,
    onPress?: () => void,
    isLast?: boolean,
  ) => (
    <TouchableOpacity
      style={[styles.row, isLast && styles.rowLast]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={[styles.rowIconBox, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={styles.rowTitle}>{title}</Text>
      {valueText !== undefined && (
        <Text style={styles.rowValue}>{valueText}</Text>
      )}
      <Ionicons name="chevron-forward" size={16} color={COLORS.textMuted} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Settings</Text>

        {/* Profile Header Card */}
        <TouchableOpacity activeOpacity={0.85} onPress={() => setProfileOpen(true)}>
          <Card style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{user.avatarLetter}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.profileName}>{user.name}</Text>
              <Text style={styles.profileHandle}>{user.username}</Text>
            </View>
            <View style={[styles.syncPill, { backgroundColor: syncBadge.bg }]}>
              <View style={[styles.syncDot, { backgroundColor: syncBadge.color }]} />
              <Text style={[styles.syncText, { color: syncBadge.color }]}>
                {syncBadge.label}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
          </Card>
        </TouchableOpacity>

        {/* UNITS */}
        <Text style={styles.sectionHeader}>UNITS</Text>
        <Card style={styles.groupCard}>
          {renderRow(
            'speedometer-outline',
            COLORS.idleSoft,
            COLORS.orange,
            'Speed Unit',
            unitSettings.speedUnit,
            () => setPickerKind('speedUnit'),
          )}
          {renderRow(
            'navigate-outline',
            COLORS.runningSoft,
            COLORS.running,
            'Distance Unit',
            unitSettings.distanceUnit,
            () => setPickerKind('distanceUnit'),
          )}
          {renderRow(
            'time-outline',
            COLORS.purpleSoft,
            COLORS.purple,
            'Time Format',
            unitSettings.timeFormat === '12h' ? '12 Hours' : '24 Hours',
            () => setPickerKind('timeFormat'),
          )}
          {renderRow(
            'speedometer',
            COLORS.inactiveSoft,
            COLORS.inactive,
            'Speedometer',
            unitSettings.speedometer === 'digital' ? 'Digital' : 'Analog',
            () => setPickerKind('speedometer'),
            true,
          )}
        </Card>

        {/* ALERTS */}
        <Text style={styles.sectionHeader}>ALERTS</Text>
        <Card style={styles.groupCard}>
          <View style={styles.row}>
            <View style={[styles.rowIconBox, { backgroundColor: COLORS.idleSoft }]}>
              <Ionicons name="notifications-outline" size={18} color={COLORS.orange} />
            </View>
            <Text style={styles.rowTitle}>Notifications</Text>
            <Switch
              value={alertSettings.notificationsEnabled}
              onValueChange={(val) =>
                updateAlertSettings({ notificationsEnabled: val })
              }
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>

          {renderRow(
            'musical-notes-outline',
            COLORS.inactiveSoft,
            COLORS.inactive,
            'Notification Sound',
            alertSettings.notificationSound,
            () => setPickerKind('notificationSound'),
          )}

          {renderRow(
            'language-outline',
            COLORS.runningSoft,
            COLORS.running,
            'Notification Language',
            alertSettings.notificationLanguage === 'ur'
              ? 'اردو (Urdu)'
              : 'English',
            () => setPickerKind('notificationLanguage'),
          )}

          <View style={[styles.row, styles.rowLast]}>
            <View style={[styles.rowIconBox, { backgroundColor: COLORS.primarySoft }]}>
              <Ionicons name="mic-outline" size={18} color={COLORS.primary} />
            </View>
            <Text style={styles.rowTitle}>Voice Notifications</Text>
            <Switch
              value={alertSettings.voiceNotificationsEnabled}
              onValueChange={(val) =>
                updateAlertSettings({ voiceNotificationsEnabled: val })
              }
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>
        </Card>

        {/* FEATURES */}
        <Text style={styles.sectionHeader}>FEATURES</Text>
        <Card style={styles.groupCard}>
          {renderRow(
            'location-outline',
            COLORS.runningSoft,
            COLORS.running,
            'Geofences',
            undefined,
            () => navigation.navigate('Geofences'),
          )}
          {renderRow(
            'volume-high-outline',
            COLORS.primarySoft,
            COLORS.primary,
            'Voice Alert Settings',
            undefined,
            () => navigation.navigate('VoiceAlertSettings'),
          )}
          <View style={[styles.row, styles.rowLast]}>
            <View style={[styles.rowIconBox, { backgroundColor: COLORS.cyanSoft }]}>
              <Ionicons name="radio-outline" size={18} color={COLORS.cyan} />
            </View>
            <Text style={styles.rowTitle}>Simulate Live GPS</Text>
            <Switch
              value={isSimulating}
              onValueChange={toggleSimulation}
              trackColor={{ false: COLORS.border, true: COLORS.primary }}
              thumbColor={COLORS.white}
            />
          </View>
        </Card>

        {/* TERMS */}
        <Text style={styles.sectionHeader}>TERMS</Text>
        <Card style={styles.groupCard}>
          {renderRow(
            'document-text-outline',
            COLORS.inactiveSoft,
            COLORS.primary,
            'Tracking Agreement',
            undefined,
            () => setPolicyType('tracking'),
          )}
          {renderRow(
            'return-down-back-outline',
            COLORS.idleSoft,
            COLORS.orange,
            'Refund Policy',
            undefined,
            () => setPolicyType('refund'),
            true,
          )}
        </Card>

        {/* ACCOUNT */}
        <Text style={styles.sectionHeader}>ACCOUNT</Text>
        <Card style={styles.groupCard}>
          {renderRow(
            'person-outline',
            COLORS.inactiveSoft,
            COLORS.primary,
            'Profile',
            undefined,
            () => setProfileOpen(true),
          )}
          {renderRow(
            'headset-outline',
            COLORS.runningSoft,
            COLORS.running,
            'Contact & Support',
            user.email,
            handleSupport,
          )}
          {renderRow(
            'log-out-outline',
            COLORS.primarySoft,
            COLORS.primary,
            'Sign Out',
            undefined,
            handleSignOut,
            true,
          )}
        </Card>

        <Text style={styles.footerVersion}>{APP_VERSION}</Text>
      </ScrollView>

      {/* Option Picker Modal */}
      <Modal
        visible={pickerKind !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerKind(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {pickerKind ? pickerConfig[pickerKind].title : ''}
            </Text>
            {pickerKind &&
              pickerConfig[pickerKind].options.map((opt) => {
                const selected = pickerConfig[pickerKind].selected === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.optionRow, selected && styles.optionRowSelected]}
                    onPress={() => handleSelectPicker(opt.value)}
                  >
                    <Text
                      style={[
                        styles.optionText,
                        selected && styles.optionTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {selected && (
                      <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setPickerKind(null)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Profile Modal */}
      <Modal
        visible={profileOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setProfileOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.profileModalHeader}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.avatarLetter}</Text>
              </View>
              <View>
                <Text style={styles.profileName}>{user.name}</Text>
                <Text style={styles.profileHandle}>@{user.username}</Text>
              </View>
            </View>
            <View style={styles.profileInfoBox}>
              <Text style={styles.profileInfoLine}>Account: Active Fleet Owner</Text>
              <Text style={styles.profileInfoLine}>
                Vehicles Linked: {vehicles.length} (
                {vehicles.map((v) => v.plate).join(', ') || 'None'})
              </Text>
              <Text style={styles.profileInfoLine}>Support: {user.email}</Text>
            </View>
            <TouchableOpacity
              style={styles.modalPrimaryBtn}
              onPress={() => setProfileOpen(false)}
            >
              <Text style={styles.modalPrimaryText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <PolicyModal
        visible={policyType !== null}
        policyType={policyType}
        onClose={() => setPolicyType(null)}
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
    paddingBottom: 115,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 14,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: '800',
  },
  profileName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  profileHandle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  syncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    gap: 5,
  },
  syncDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  syncText: {
    fontSize: 11,
    fontWeight: '700',
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
    marginTop: 20,
    marginBottom: 8,
    marginLeft: 4,
  },
  groupCard: {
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
  rowLast: {
    borderBottomWidth: 0,
  },
  rowIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  rowValue: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginRight: 4,
  },
  footerVersion: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 22,
    marginBottom: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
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
    marginBottom: 4,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: RADII.button,
    backgroundColor: COLORS.background,
  },
  optionRowSelected: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  optionTextSelected: {
    color: COLORS.primary,
  },
  modalCloseBtn: {
    marginTop: 6,
    paddingVertical: 11,
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.background,
  },
  modalCloseText: {
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  profileModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  profileInfoBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  profileInfoLine: {
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  modalPrimaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  modalPrimaryText: {
    color: COLORS.white,
    fontWeight: '700',
  },
});
