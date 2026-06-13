import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { FileText, Calendar, TrendingUp } from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, shadows } from '@/utils/theme';
import { storageService } from '@/services/storageService';
import { calculateMonthlySalary, MonthlySalaryResult } from '@/services/salaryService';
import {
  getCurrentPersianDate,
  toPersianDigits,
  formatCurrency,
  persianMonths,
} from '@/utils/dateUtils';

interface MonthlyArchive {
  year: number;
  month: number;
  workDays: number;
  overtimeHours: number;
  netSalary: number;
}

export default function ArchiveScreen() {
  const [archives, setArchives] = useState<MonthlyArchive[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedYear, setSelectedYear] = useState(getCurrentPersianDate().year);
  const currentDate = getCurrentPersianDate();

  const loadArchives = async () => {
    try {
      const allWorkEntries = await storageService.getAllWorkEntries();
      const allOvertimeEntries = await storageService.getAllOvertimeEntries();

      const monthMap = new Map<string, { workDays: number; overtimeHours: number }>();

      allWorkEntries.forEach(entry => {
        const [year, month] = entry.date.split('/').map(Number);
        const key = `${year}-${month}`;
        const existing = monthMap.get(key) || { workDays: 0, overtimeHours: 0 };
        existing.workDays++;
        monthMap.set(key, existing);
      });

      allOvertimeEntries.forEach(entry => {
        const [year, month] = entry.date.split('/').map(Number);
        const key = `${year}-${month}`;
        const existing = monthMap.get(key) || { workDays: 0, overtimeHours: 0 };
        existing.overtimeHours += entry.hours;
        monthMap.set(key, existing);
      });

      const archiveList: MonthlyArchive[] = [];

      for (let month = 1; month <= 12; month++) {
        const key = `${selectedYear}-${month}`;
        const data = monthMap.get(key);
        if (data) {
          const salaryResult = await calculateMonthlySalary(selectedYear, month);
          archiveList.push({
            year: selectedYear,
            month,
            workDays: data.workDays,
            overtimeHours: data.overtimeHours,
            netSalary: salaryResult.netSalary,
          });
        }
      }

      setArchives(archiveList.sort((a, b) => b.month - a.month));
    } catch (error) {
      console.error('Error loading archives:', error);
    }
  };

  useEffect(() => {
    loadArchives();
  }, [selectedYear]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadArchives();
    setRefreshing(false);
  }, [selectedYear]);

  const years = [];
  for (let y = currentDate.year; y >= currentDate.year - 5; y--) {
    years.push(y);
  }

  const totalNetSalary = archives.reduce((sum, a) => sum + a.netSalary, 0);
  const totalOvertimeHours = archives.reduce((sum, a) => sum + a.overtimeHours, 0);
  const totalWorkDays = archives.reduce((sum, a) => sum + a.workDays, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>آرشیو</Text>
      </View>

      <View style={styles.yearSelector}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.yearScroll}>
          {years.map((year) => (
            <TouchableOpacity
              key={year}
              style={[styles.yearButton, selectedYear === year && styles.yearButtonActive]}
              onPress={() => setSelectedYear(year)}
            >
              <Text style={[styles.yearText, selectedYear === year && styles.yearTextActive]}>
                {toPersianDigits(year)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>خلاصه سال {toPersianDigits(selectedYear)}</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>مجموع روز کار</Text>
            <Text style={styles.summaryValue}>{toPersianDigits(totalWorkDays)} روز</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>مجموع اضافه‌کاری</Text>
            <Text style={styles.summaryValue}>{toPersianDigits(totalOvertimeHours.toFixed(1))} ساعت</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>درآمد خالص</Text>
            <Text style={styles.summaryValue}>{formatCurrency(totalNetSalary)}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {archives.length === 0 ? (
          <View style={styles.emptyState}>
            <FileText size={64} color={Colors.neutral[300]} />
            <Text style={styles.emptyText}>
              اطلاعاتی برای سال {toPersianDigits(selectedYear)} ثبت نشده
            </Text>
          </View>
        ) : (
          archives.map((archive) => (
            <TouchableOpacity key={`${archive.year}-${archive.month}`} style={styles.archiveCard}>
              <View style={styles.archiveHeader}>
                <View style={styles.monthBadge}>
                  <Text style={styles.monthText}>
                    {persianMonths[archive.month - 1]} {toPersianDigits(archive.year)}
                  </Text>
                </View>
                <Text style={styles.archiveSalary}>{formatCurrency(archive.netSalary)}</Text>
              </View>

              <View style={styles.archiveDetails}>
                <View style={styles.detailItem}>
                  <Calendar size={16} color={Colors.neutral[500]} />
                  <Text style={styles.detailText}>{toPersianDigits(archive.workDays)} روز کارکرد</Text>
                </View>
                <View style={styles.detailItem}>
                  <TrendingUp size={16} color={Colors.neutral[500]} />
                  <Text style={styles.detailText}>{toPersianDigits(archive.overtimeHours.toFixed(1))} ساعت اضافه‌کاری</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[100],
  },
  header: {
    padding: spacing.lg,
    backgroundColor: Colors.neutral[0],
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[200],
  },
  headerTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    color: Colors.neutral[900],
    textAlign: 'right',
  },
  yearSelector: {
    backgroundColor: Colors.neutral[0],
    paddingVertical: spacing.sm,
  },
  yearScroll: {
    paddingHorizontal: spacing.lg,
  },
  yearButton: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: Colors.neutral[100],
    marginHorizontal: spacing.xs,
  },
  yearButtonActive: {
    backgroundColor: Colors.primary[600],
  },
  yearText: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
  },
  yearTextActive: {
    color: Colors.neutral[0],
  },
  summaryCard: {
    backgroundColor: Colors.neutral[0],
    margin: spacing.lg,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  summaryTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.neutral[900],
    textAlign: 'right',
    marginBottom: spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Colors.neutral[200],
  },
  summaryLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[600],
    textAlign: 'center',
  },
  summaryValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.primary[600],
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxxl,
  },
  emptyText: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.lg,
    color: Colors.neutral[500],
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  archiveCard: {
    backgroundColor: Colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  archiveHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  monthBadge: {
    backgroundColor: Colors.primary[100],
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  monthText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.md,
    color: Colors.primary[700],
    textAlign: 'right',
  },
  archiveSalary: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    color: Colors.success[600],
    textAlign: 'left',
  },
  archiveDetails: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  detailItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.neutral[50],
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  detailText: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[700],
    marginRight: spacing.xs,
  },
});
