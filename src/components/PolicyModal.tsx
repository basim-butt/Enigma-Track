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
import { COLORS, RADII } from '../theme/theme';

export type PolicyType = 'tracking' | 'refund' | null;

interface PolicyModalProps {
  visible: boolean;
  policyType: PolicyType;
  onClose: () => void;
}

const POLICIES = {
  tracking: {
    title: 'Tracking Agreement',
    urduSubtitle: 'ٹریکنگ سروس کا معاہدہ اور شرائط',
    sections: [
      {
        heading: '1. GPS Device & Service Scope',
        body: 'Enigma Track provides real-time GPS vehicle telemetry, ignition monitoring, geofence alerts, and trip history through cellular GSM/GPRS networks. Signal availability depends on local carrier coverage.',
      },
      {
        heading: '2. Annual Maintenance Charges (AMC)',
        body: 'Each installed tracker includes 365 days of active SIM data and cloud platform access. Renewal reminders are displayed on your vehicle card prior to expiration.',
      },
      {
        heading: '3. Privacy & Data Ownership',
        body: 'Location telemetry, trip logs, and driver alerts belong exclusively to the registered account holder. Enigma Track encrypts all location streams in transit and never sells fleet data.',
      },
      {
        heading: '4. Hardware Warranty',
        body: 'Tampering with tracker wiring or backup battery voids warranty coverage. Contact support@enigmatrack.com for authorized service centers.',
      },
    ],
  },
  refund: {
    title: 'Refund Policy',
    urduSubtitle: 'رقم واپسی اور سبسکرپشن پالیسی',
    sections: [
      {
        heading: '1. 7-Day Hardware Return Window',
        body: 'Unused or uninstalled GPS hardware in original packaging may be returned within 7 days of purchase for a full refund, minus installation or shipping charges.',
      },
      {
        heading: '2. Subscription & AMC Refunds',
        body: 'Annual Maintenance Charges (AMC) and SIM data renewals are non-refundable once activated on the telecom network, except in cases of verified service outage exceeding 7 consecutive days.',
      },
      {
        heading: '3. Processing Timeline',
        body: 'Approved refunds are processed within 5–7 business days to the original payment method. Email support@enigmatrack.com with your vehicle plate and invoice ID.',
      },
    ],
  },
};

export const PolicyModal: React.FC<PolicyModalProps> = ({
  visible,
  policyType,
  onClose,
}) => {
  if (!policyType) return null;
  const content = POLICIES[policyType];

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{content.title}</Text>
              <Text style={styles.urduSubtitle}>{content.urduSubtitle}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {content.sections.map((sec) => (
              <View key={sec.heading} style={styles.section}>
                <Text style={styles.secHeading}>{sec.heading}</Text>
                <Text style={styles.secBody}>{sec.body}</Text>
              </View>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.primaryBtn} onPress={onClose}>
            <Text style={styles.primaryBtnText}>I Understand</Text>
          </TouchableOpacity>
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
    maxHeight: '82%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 12,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  urduSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
    writingDirection: 'rtl',
    textAlign: 'left',
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingBottom: 16,
    gap: 14,
  },
  section: {
    backgroundColor: COLORS.background,
    borderRadius: RADII.button,
    padding: 12,
  },
  secHeading: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  secBody: {
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.button,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
