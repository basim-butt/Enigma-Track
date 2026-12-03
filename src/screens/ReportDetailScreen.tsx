import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { generateReportData } from '../services/telemetryService';
import { COLORS, RADII } from '../theme/theme';
import { RootStackParamList } from '../navigation/types';

type ReportDetailRoute = RouteProp<RootStackParamList, 'ReportDetail'>;
type DateFilter = 'Today' | 'Yesterday' | 'Last 7 Days';

export const ReportDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<ReportDetailRoute>();
  const { reportType, title } = route.params;
  const { selectedVehicle, unitSettings, oilChanges } = useApp();

  const [dateFilter, setDateFilter] = useState<DateFilter>('Today');

  const report = useMemo(
    () =>
      generateReportData(
        reportType,
        selectedVehicle,
        dateFilter,
        unitSettings,
        oilChanges,
      ),
    [reportType, selectedVehicle, dateFilter, unitSettings, oilChanges],
  );

  const handleExport = async () => {
    const summaryText = report.summary
      .map((s) => `${s.label}: ${s.value}`)
      .join(' | ');
    const rowsText = report.rows
      .map((r) => `• ${r.col1} — ${r.col2} (${r.col3})`)
      .join('\n');

    await Share.share({
      title: `Enigma Track — ${title}`,
      message: `Enigma Track ${title} (${selectedVehicle.plate} · ${dateFilter})\n\n${summaryText}\n\n${rowsText}`,
    });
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
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>{title}</Text>
          <Text style={styles.headerSub}>
            {selectedVehicle.plate} · {selectedVehicle.driverName}
          </Text>
        </View>
        <TouchableOpacity style={styles.exportBtn} onPress={handleExport}>
          <Ionicons name="share-outline" size={18} color={COLORS.white} />
          <Text style={styles.exportBtnText}>Export</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Date Filter Pills */}
        <View style={styles.dateRow}>
          {(['Today', 'Yesterday', 'Last 7 Days'] as DateFilter[]).map((df) => {
            const active = dateFilter === df;
            return (
              <TouchableOpacity
                key={df}
                style={[styles.datePill, active && styles.datePillActive]}
                onPress={() => setDateFilter(df)}
              >
                <Text
                  style={[styles.datePillText, active && styles.datePillTextActive]}
                >
                  {df}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Summary Metrics */}
        <View style={styles.summaryGrid}>
          {report.summary.map((item) => (
            <Card key={item.label} style={styles.summaryCard}>
              <Text style={styles.summaryLabel}>{item.label}</Text>
              <Text style={styles.summaryVal}>{item.value}</Text>
            </Card>
          ))}
        </View>

        {/* Report Table */}
        <Card style={styles.tableCard}>
          <View style={styles.tableHeader}>
            {report.headers.map((h) => (
              <Text key={h} style={styles.th}>
                {h}
              </Text>
            ))}
          </View>
          {report.rows.map((row, idx) => (
            <View
              key={row.id}
              style={[
                styles.tableRow,
                idx === report.rows.length - 1 && { borderBottomWidth: 0 },
              ]}
            >
              <Text style={styles.td}>{row.col1}</Text>
              <Text style={styles.td}>{row.col2}</Text>
              <Text style={[styles.td, styles.tdBold]}>{row.col3}</Text>
            </View>
          ))}
        </Card>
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
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 5,
  },
  exportBtnText: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: '700',
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 14,
    paddingBottom: 40,
  },
  dateRow: {
    flexDirection: 'row',
    gap: 8,
  },
  datePill: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADII.pill,
    paddingVertical: 9,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  datePillActive: {
    backgroundColor: COLORS.darkPill,
    borderColor: COLORS.darkPill,
  },
  datePillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  datePillTextActive: {
    color: COLORS.white,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  summaryVal: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  tableCard: {
    padding: 0,
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  th: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  tableRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    alignItems: 'center',
  },
  td: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
    paddingRight: 4,
  },
  tdBold: {
    fontWeight: '700',
  },
});
