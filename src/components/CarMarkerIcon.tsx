import React from 'react';
import { StyleSheet, View } from 'react-native';

interface CarMarkerIconProps {
  heading: number;
  isRunning?: boolean;
}

/**
 * Top-down crimson car marker rotated by GPS heading, matching the Live Map screenshot.
 */
export const CarMarkerIcon: React.FC<CarMarkerIconProps> = ({
  heading,
  isRunning = false,
}) => {
  return (
    <View style={styles.wrapper}>
      {isRunning && <View style={styles.pulseRing} />}
      <View style={[styles.carBody, { transform: [{ rotate: `${heading}deg` }] }]}>
        {/* Headlights */}
        <View style={styles.headlightsRow}>
          <View style={styles.headlight} />
          <View style={styles.headlight} />
        </View>
        {/* Windshield */}
        <View style={styles.windshield} />
        {/* Roof */}
        <View style={styles.roof} />
        {/* Rear window */}
        <View style={styles.rearWindow} />
        {/* Taillights */}
        <View style={styles.taillightsRow}>
          <View style={styles.taillight} />
          <View style={styles.taillight} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(217, 43, 58, 0.18)',
    borderWidth: 1.5,
    borderColor: 'rgba(217, 43, 58, 0.45)',
  },
  carBody: {
    width: 18,
    height: 34,
    borderRadius: 6,
    backgroundColor: '#C81E2B',
    borderWidth: 1.5,
    borderColor: '#7F1D1D',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 4,
  },
  headlightsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  headlight: {
    width: 3,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#FEF08A',
  },
  windshield: {
    width: 13,
    height: 6,
    borderRadius: 2,
    backgroundColor: '#1E293B',
  },
  roof: {
    width: 12,
    height: 9,
    borderRadius: 2,
    backgroundColor: '#DC2626',
  },
  rearWindow: {
    width: 12,
    height: 4,
    borderRadius: 1.5,
    backgroundColor: '#1E293B',
  },
  taillightsRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  taillight: {
    width: 3,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#FCA5A5',
  },
});
