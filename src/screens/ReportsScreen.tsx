import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { REPORT_DEFINITIONS } from '../services/telemetryService';
import { CARD_SHADOW, COLORS, RADII } from '../theme/theme';
import { MainTabParamList, RootStackParamList } from '../navigation/types';

type ReportsNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Reports'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const ReportsScreen: React.FC = () => {
  const navigation = useNavigation<ReportsNavProp>();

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
            <Text style={styles.title}>Reports</Text>
            <Text style={styles.subtitle}>Generate fleet analytics</Text>
          </View>
          <TouchableOpacity
            style={styles.chartShortcutBtn}
            onPress={() =>
              navigation.navigate('ReportDetail', {
                reportType: 'summary',
                title: 'Summary Report',
              })
            }
          >
            <Ionicons name="analytics-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* 2-Column Grid of 11 Report Cards */}
        <View style={styles.grid}>
          {REPORT_DEFINITIONS.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.85}
              style={styles.reportCard}
              onPress={() =>
                navigation.navigate('ReportDetail', {
                  reportType: item.id,
                  title: item.title,
                })
              }
            >
              <View style={[styles.iconBox, { backgroundColor: item.bgColor }]}>
                <Ionicons
                  name={item.iconName as keyof typeof Ionicons.glyphMap}
                  size={24}
                  color={item.iconColor}
                />
              </View>

              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardSub}>{item.subtitle}</Text>

              <View style={[styles.viewPill, { backgroundColor: item.bgColor }]}>
                <Text style={[styles.viewPillText, { color: item.iconColor }]}>
                  View
                </Text>
                <Ionicons name="chevron-forward" size={13} color={item.iconColor} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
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
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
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
  chartShortcutBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  reportCard: {
    width: '48.2%',
    backgroundColor: COLORS.white,
    borderRadius: RADII.card,
    padding: 14,
    alignItems: 'flex-start',
    ...CARD_SHADOW,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  cardSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 16,
    minHeight: 32,
  },
  viewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    marginTop: 10,
    gap: 3,
  },
  viewPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
