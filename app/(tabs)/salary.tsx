import React, { useState, useEffect, useCallback } from 'react';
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
import { FileText, Wallet, TrendingUp, Settings, ChevronLeft, Receipt } from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, shadows } from '@/utils/theme';
import { getCurrentPersianDate, toPersianDigits, formatCurrency, persianMonths } from '@/utils/dateUtils';
import { calculateMonthlySalary, MonthlySalaryResult } from '@/services/salaryService';
import { storageService } from '@/services/storageService';
import { Payslip } from '@/types';

const { width } = Dimensions.get('window');

export default function SalaryScreen() {
  const router = useRouter();
  const [salaryData, setSalaryData] = useState<MonthlySalaryResult | null>(null);
  const [settings, setSettings] = useState<any>(null);
  const [payslip, setPayslip] = useState<Payslip | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const currentDate = getCurrentPersianDate();

  const loadData = async () => {
    try {
      const data = await calculateMonthlySalary(currentDate.year, currentDate.month);
      setSalaryData(data);
      const appSettings = await storageService.getSettings();
      setSettings(appSettings);
      const slip = await storageService.getPayslips(currentDate.year, currentDate.month);
      setPayslip(slip || null);
    } catch (error) {
      console.error('Error loading salary data:', error);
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

  const difference = payslip && salaryData
    ? payslip.paidAmount - salaryData.netSalary
    : 0;

  if (!salaryData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>در حال بارگذاری...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>حقوق ماه جاری</Text>
        <Text style={styles.headerSubtitle}>
          {persianMonths[currentDate.month - 1]} {toPersianDigits(currentDate.year)}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mainCard}>
          <Text style={styles.mainCardLabel}>حقوق خالص تخمینی</Text>
          <Text style={styles.mainCardValue}>{formatCurrency(salaryData.netSalary)}</Text>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Wallet size={20} color={Colors.primary[600]} />
            <Text style={styles.sectionTitle}>حقوق پایه و مزایا</Text>
          </View>
          <View style={styles.card}>
            <SalaryRow label="حقوق پایه" amount={salaryData.baseSalary} />
            <SalaryRow label="بن کارگری" amount={salaryData.workerBenefit} />
            <SalaryRow label="حق مسکن" amount={salaryData.housingAllowance} />
            <SalaryRow label="حق تأهل" amount={salaryData.maritalAllowance} />
            <SalaryRow label="حق اولاد" amount={salaryData.childAllowance} />
            <SalaryRow label="سنوات" amount={salaryData.yearsOfService} />
            <SalaryRow label="ایاب و ذهاب" amount={salaryData.transportation} />
            <SalaryRow label="راندمان" amount={salaryData.efficiency} />
            <SalaryRow label="پاداش تولید" amount={salaryData.productionBonus} />
            <SalaryRow label="پاداش ویژه" amount={salaryData.specialBonus} />
            <SalaryRow label="مزایای متفرقه" amount={salaryData.otherBenefits} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>مجموع مزایا</Text>
              <Text style={styles.totalValue}>{formatCurrency(salaryData.totalBenefits)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TrendingUp size={20} color={Colors.success[600]} />
            <Text style={styles.sectionTitle}>اضافه‌کاری و شب‌کاری</Text>
          </View>
          <View style={styles.card}>
            <SalaryRow label="اضافه‌کاری ۱" amount={salaryData.overtime1Amount} withHours />
            <SalaryRow label="اضافه‌کاری ۲" amount={salaryData.overtime2Amount} withHours />
            <SalaryRow label="شب‌کاری" amount={salaryData.nightShiftAmount} withHours />
            <SalaryRow label="جمعه‌کاری" amount={salaryData.fridayWorkAmount} withHours />
            <SalaryRow label="تعطیل‌کاری" amount={salaryData.holidayWorkAmount} withHours />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>مجموع اضافه‌کاری</Text>
              <Text style={styles.totalValue}>{formatCurrency(salaryData.totalOvertime)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <FileText size={20} color={Colors.error[600]} />
            <Text style={styles.sectionTitle}>کسورات</Text>
          </View>
          <View style={styles.card}>
            <SalaryRow label="مالیات" amount={salaryData.tax} isDeduction />
            <SalaryRow label="سهم بیمه کارگر" amount={salaryData.insuranceShare} isDeduction />
            <SalaryRow label="وام" amount={salaryData.loan} isDeduction />
            <SalaryRow label="مساعده" amount={salaryData.assistance} isDeduction />
            <SalaryRow label="جریمه" amount={salaryData.fine} isDeduction />
            <SalaryRow label="سایر کسورات" amount={salaryData.otherDeductions} isDeduction />
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: Colors.error[600] }]}>مجموع کسورات</Text>
              <Text style={[styles.totalValue, { color: Colors.error[600] }]}>- {formatCurrency(salaryData.totalDeductions)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.finalCard}>
          <View style={styles.finalRow}>
            <Text style={styles.finalLabel}>حقوق ناخالص</Text>
            <Text style={styles.finalValue}>{formatCurrency(salaryData.grossSalary)}</Text>
          </View>
          <View style={styles.finalRow}>
            <Text style={styles.finalLabel}>کسورات</Text>
            <Text style={[styles.finalValue, { color: Colors.error[600] }]}>- {formatCurrency(salaryData.totalDeductions)}</Text>
          </View>
          <View style={styles.finalDivider} />
          <View style={styles.finalRow}>
            <Text style={styles.finalLabelBold}>حقوق خالص</Text>
            <Text style={styles.finalValueBold}>{formatCurrency(salaryData.netSalary)}</Text>
          </View>
        </View>

        {payslip && (
          <View style={styles.payslipCard}>
            <View style={styles.payslipHeader}>
              <Receipt size={24} color={Colors.success[600]} />
              <Text style={styles.payslipTitle}>فیش حقوقی ثبت شده</Text>
            </View>
            <View style={styles.payslipRow}>
              <Text style={styles.payslipLabel}>مبلغ واریزی</Text>
              <Text style={styles.payslipValue}>{formatCurrency(payslip.paidAmount)}</Text>
            </View>
            <View style={styles.payslipRow}>
              <Text style={styles.payslipLabel}>حقوق محاسبه‌شده</Text>
              <Text style={styles.payslipValue}>{formatCurrency(salaryData.netSalary)}</Text>
            </View>
            <View style={styles.payslipRow}>
              <Text style={styles.payslipLabel}>اختلاف</Text>
              <Text style={[
                styles.payslipValue,
                difference >= 0 ? { color: Colors.success[600] } : { color: Colors.error[600] }
              ]}>
                {difference >= 0 ? '+' : ''}{formatCurrency(Math.abs(difference))}
              </Text>
            </View>
            {payslip.description && (
              <Text style={styles.payslipDescription}>{payslip.description}</Text>
            )}
          </View>
        )}

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => {}}
          >
            <Settings size={24} color={Colors.secondary[600]} />
            <Text style={styles.actionLabel}>تنظیمات حقوق</Text>
            <ChevronLeft size={20} color={Colors.neutral[400]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => {}}
          >
            <Receipt size={24} color={Colors.accent[600]} />
            <Text style={styles.actionLabel}>ثبت فیش حقوقی</Text>
            <ChevronLeft size={20} color={Colors.neutral[400]} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

interface SalaryRowProps {
  label: string;
  amount: number;
  isDeduction?: boolean;
  withHours?: boolean;
}

function SalaryRow({ label, amount, isDeduction, withHours }: SalaryRowProps) {
  if (amount === 0 && !withHours) return null;

  const formatted = isDeduction
    ? `- ${formatCurrency(amount)}`
    : formatCurrency(amount);

  const color = isDeduction ? Colors.error[600] : Colors.neutral[900];

  return (
    <View style={styles.salaryRow}>
      <Text style={styles.salaryLabel}>{label}</Text>
      <Text style={[styles.salaryValue, { color }]}>{formatted}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[100],
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.lg,
    color: Colors.neutral[500],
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
  headerSubtitle: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[600],
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  mainCard: {
    backgroundColor: Colors.primary[600],
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    alignItems: 'center',
    ...shadows.lg,
  },
  mainCardLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[100],
    textAlign: 'center',
  },
  mainCardValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.display,
    color: Colors.neutral[0],
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    color: Colors.neutral[800],
    marginRight: spacing.sm,
  },
  card: {
    backgroundColor: Colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  salaryRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  salaryLabel: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
    textAlign: 'right',
  },
  salaryValue: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    textAlign: 'left',
  },
  totalRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[200],
  },
  totalLabel: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    color: Colors.primary[700],
    textAlign: 'right',
  },
  totalValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.primary[700],
    textAlign: 'left',
  },
  finalCard: {
    backgroundColor: Colors.neutral[900],
    borderRadius: borderRadius.lg,
    padding: spacing.xl,
    marginBottom: spacing.lg,
    ...shadows.md,
  },
  finalRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: spacing.xs,
  },
  finalLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.lg,
    color: Colors.neutral[200],
    textAlign: 'right',
  },
  finalValue: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    color: Colors.neutral[0],
    textAlign: 'left',
  },
  finalDivider: {
    height: 2,
    backgroundColor: Colors.primary[600],
    marginVertical: spacing.md,
  },
  finalLabelBold: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    color: Colors.neutral[0],
    textAlign: 'right',
  },
  finalValueBold: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    color: Colors.success[400],
    textAlign: 'left',
  },
  payslipCard: {
    backgroundColor: Colors.success[50],
    borderRadius: borderRadius.lg,
    borderWidth: 2,
    borderColor: Colors.success[200],
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  payslipHeader: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  payslipTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.success[700],
    marginRight: spacing.sm,
    textAlign: 'right',
  },
  payslipRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  payslipLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
    textAlign: 'right',
  },
  payslipValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.neutral[900],
    textAlign: 'left',
  },
  payslipDescription: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.md,
    color: Colors.neutral[600],
    textAlign: 'right',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.success[200],
  },
  quickActions: {
   gap: spacing.md,
  },
  actionCard: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  actionLabel: {
    flex: 1,
    fontFamily: fontFamily.medium,
    fontSize: fontSize.lg,
    color: Colors.neutral[800],
    textAlign: 'right',
    marginRight: spacing.md,
  },
});
