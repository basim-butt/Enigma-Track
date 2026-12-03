import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { COLORS, RADII } from '../theme/theme';
import { formatTimestamp } from '../utils/formatters';

interface AlertsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AlertsModal: React.FC<AlertsModalProps> = ({ visible, onClose }) => {
  const { alerts, markAllAlertsRead, unitSettings } = useApp();

  const iconForType = (type: string) => {
    switch (type) {
      case 'ignition':
        return { name: 'key-outline' as const, color: COLORS.idle, bg: COLORS.idleSoft };
      case 'geofence':
        return { name: 'location-outline' as const, color: COLORS.running, bg: COLORS.runningSoft };
      case 'speed':
        return { name: 'speedometer-outline' as const, color: COLORS.stopped, bg: COLORS.stoppedSoft };
      default:
        return { name: 'battery-charging-outline' as const, color: COLORS.inactive, bg: COLORS.inactiveSoft };
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Fleet Alerts</Text>
              <Text style={styles.subtitle}>Real-time vehicle notifications</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={markAllAlertsRead} style={styles.markBtn}>
                <Text style={styles.markBtnText}>Mark all read</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={20} color={COLORS.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.list}>
            {alerts.map((alert) => {
              const icon = iconForType(alert.type);
              return (
                <View
                  key={alert.id}
                  style={[styles.alertCard, !alert.read && styles.unreadCard]}
                >
                  <View style={[styles.iconBox, { backgroundColor: icon.bg }]}>
                    <Ionicons name={icon.name} size={18} color={icon.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.rowTop}>
                      <Text style={styles.alertTitle}>{alert.title}</Text>
                      {!alert.read && <View style={styles.unreadDot} />}
                    </View>
                    <Text style={styles.alertMsg}>{alert.message}</Text>
                    <Text style={styles.alertMeta}>
                      {alert.vehiclePlate} · {formatTimestamp(alert.timestampIso, unitSettings.timeFormat)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  markBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.primarySoft,
  },
  markBtnText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    gap: 10,
    paddingBottom: 18,
  },
  alertCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: RADII.button,
    backgroundColor: COLORS.background,
    gap: 12,
    alignItems: 'flex-start',
  },
  unreadCard: {
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FFFBFB',
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  alertTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  alertMsg: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  alertMeta: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 4,
  },
});
