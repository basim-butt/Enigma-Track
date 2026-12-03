import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { CARD_SHADOW, COLORS, RADII } from '../theme/theme';

interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const Card: React.FC<CardProps> = ({ children, style }) => {
  return <View style={[styles.card, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.card,
    padding: 16,
    ...CARD_SHADOW,
  },
});
