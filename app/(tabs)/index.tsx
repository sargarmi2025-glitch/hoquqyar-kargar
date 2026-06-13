import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Clock,
  Briefcase,
  CalendarOff,
  MapPin,
  FileText,
  Archive,
  BarChart3,
  Settings,
  TrendingUp,
  Wallet,
  CalendarDays,
  Timer,
} from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, commonStyles, shadows } from '@/utils/theme';
import { getCurrentPersianDate, formatPersianDate, toPersianDigits, formatCurrency, persianMonths } from '@/utils/dateUtils';
import { calculateMonthlySalary, getCurrentMonthAccrued, estimateEndOfMonthSalary } from '@/services/salaryService';
import { storageService } from '@/services/storageService';
import { MonthlySalaryResult } from '@/services/salaryService';

const { width } = Dimensions.get('window');

interface QuickStat {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

interface QuickAction {
  icon: React.ReactNode;
  label: string;
  route: string;
  color: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [currentDate] = useState(getCurrentPersianDate());
  const [salaryData, setSalaryData] = useState<MonthlySalaryResult | null>(null);
  const [accruedAmount, setAccruedAmount] = useState(0);
  const [estimatedNet, setEstimatedNet] = useState(0);

  const loadData = async () => {
    try {
      const salary = await calculateMonthlySalary(currentDate.year, currentDate.month);
      setSalaryData(salary);
      const accrued = await getCurrentMonthAccrued();
      setAccruedAmount(accrued);
      const estimated = await estimateEndOfMonthSalary();
      setEstimatedNet(estimated);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, []);

  const quickStats: QuickStat[] = salaryData
    ? [
        {
          icon: <CalendarDays size={20} color={Colors.primary[600]} />,
          label: 'روز کارکرد',
          value: toPersianDigits(salaryData.totalWorkDays) + ' روز',
          color: Colors.primary[100],
        },
        {
          icon: <Timer size={20} color={Colors.secondary[600]} />,
          label: 'ساعات کار',
          value: toPersianDigits(salaryData.totalWorkedHours.toFixed(1)) + ' ساعت',
          color: Colors.secondary[100],
        },
        {
          icon: <Briefcase size={20} color={Colors.accent[600]} />,
          label: 'اضافه‌کاری',
          value: toPersianDigits(salaryData.totalOvertimeHours.toFixed(1)) + ' ساعت',
          color: Colors.accent[100],
        },
        {
          icon: <CalendarOff size={20} color={Colors.warning[600]} />,
          label: 'مانده مرخصی',
          value: toPersianDigits(30) + ' روز',
          color: Colors.warning[100],
        },
      ]
    : [];

  const quickActions: QuickAction[] = [
    {
      icon: <Clock size={24} color={Colors.neutral[0]} />,
      label: 'ورود و خروج',
      route: '/entries',
      color: Colors.primary[600],
    },
    {
      icon: <Briefcase size={24} color={Colors.neutral[0]} />,
      label: 'اضافه‌کاری',
      route: '/overtime',
      color: Colors.secondary[600],
    },
    {
      icon: <CalendarOff size={24} color={Colors.neutral[0]} />,
      label: 'مرخصی',
      route: '/leave',
      color: Colors.accent[600],
    },
    {
      icon: <MapPin size={24} color={Colors.neutral[0]} />,
      label: 'مأموریت',
      route: '/mission',
      color: Colors.success[600],
    },
    {
      icon: <FileText size={24} color={Colors.neutral[0]} />,
      label: 'حقوق ماه',
      route: '/salary',
      color: Colors.error[500],
    },
    {
      icon: <Archive size={24} color={Colors.neutral[0]} />,
      label: 'آرشیو',
      route: '/archive',
      color: Colors.neutral[700],
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>حقوق یار کارگر</Text>
          <Text style={styles.headerDate}>
            {formatPersianDate(currentDate)}
          </Text>
          <Text style={styles.headerMonth}>
            {persianMonths[currentDate.month - 1]} {toPersianDigits(currentDate.year)}
          </Text>
        </View>

        <View style={styles.mainCard}>
          <View style={styles.mainCardHeader}>
            <TrendingUp size={24} color={Colors.success[600]} />
            <Text style={styles.mainCardTitle}>الان چقدر طلب دارم؟</Text>
          </View>
          <Text style={styles.mainAmount}>{formatCurrency(accruedAmount)}</Text>
          <View style={styles.mainCardDivider} />
          <View style={styles.mainCardRow}>
            <View style={styles.mainCardItem}>
              <Text style={styles.mainCardLabel}>تا امروز</Text>
              <Text style={styles.mainCardValue}>{formatCurrency(accruedAmount)}</Text>
            </View>
            <View style={styles.mainCardDividerVertical} />
            <View style={styles.mainCardItem}>
              <Text style={styles.mainCardLabel}>تخمینی پایان ماه</Text>
              <Text style={styles.mainCardValue}>{formatCurrency(estimatedNet)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {quickStats.map((stat, index) => (
            <View key={index} style={[styles.statCard, { backgroundColor: stat.color }]}>
              {stat.icon}
              <Text style={styles.statLabel}>{stat.label}</Text>
              <Text style={styles.statValue}>{stat.value}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>دسترسی سریع</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.actionButton}
              onPress={() => router.push(action.route as any)}
              activeOpacity={0.7}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
                {action.icon}
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {salaryData && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Wallet size={24} color={Colors.primary[600]} />
              <Text style={styles.summaryTitle}>خلاصه حقوق</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>حقوق ناخالص</Text>
              <Text style={styles.summaryValue}>{formatCurrency(salaryData.grossSalary)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>مجموع کسورات</Text>
              <Text style={[styles.summaryValue, { color: Colors.error[600] }]}>
                - {formatCurrency(salaryData.totalDeductions)}
              </Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabelBold}>حقوق خالص</Text>
              <Text style={styles.summaryValueBold}>{formatCurrency(salaryData.netSalary)}</Text>
            </View>
          </View>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  header: {
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.hero,
    color: Colors.primary[700],
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  headerDate: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.lg,
    color: Colors.neutral[700],
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  headerMonth: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.xl,
    color: Colors.primary[600],
    textAlign: 'center',
  },
  mainCard: {
    backgroundColor: Colors.neutral[0],
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    ...shadows.lg,
  },
  mainCardHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  mainCardTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    color: Colors.neutral[700],
    marginRight: spacing.sm,
    textAlign: 'right',
  },
  mainAmount: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.display,
    color: Colors.success[600],
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  mainCardDivider: {
    height: 1,
    backgroundColor: Colors.neutral[200],
    marginBottom: spacing.lg,
  },
  mainCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  mainCardItem: {
    alignItems: 'center',
    flex: 1,
  },
  mainCardDividerVertical: {
    width: 1,
    backgroundColor: Colors.neutral[200],
  },
  mainCardLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[600],
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  mainCardValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.neutral[900],
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  statCard: {
    width: (width - spacing.lg * 3) / 2,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    alignItems: 'center',
    ...shadows.sm,
  },
  statLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[700],
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  statValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.neutral[900],
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    color: Colors.neutral[800],
    textAlign: 'right',
    marginBottom: spacing.lg,
  },
  actionsGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  actionButton: {
    width: (width - spacing.lg * 3) / 2,
    backgroundColor: Colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    alignItems: 'center',
    ...shadows.md,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  actionLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[800],
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: Colors.primary[600],
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    ...shadows.lg,
  },
  summaryHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  summaryTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    color: Colors.neutral[0],
    marginRight: spacing.sm,
    textAlign: 'right',
  },
  summaryRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[100],
    textAlign: 'right',
  },
  summaryValue: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.md,
    color: Colors.neutral[0],
    textAlign: 'left',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.neutral[0],
    opacity: 0.3,
    marginVertical: spacing.md,
  },
  summaryLabelBold: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.neutral[0],
    textAlign: 'right',
  },
  summaryValueBold: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    color: Colors.neutral[0],
    textAlign: 'left',
  },
});
