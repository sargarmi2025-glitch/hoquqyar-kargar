import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
  TextInput,
} from 'react-native';
import { Settings, Save, Trash2, Download, Upload, Shield, Bell, Moon, ChevronLeft } from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, shadows } from '@/utils/theme';
import { Button, Input } from '@/components/ui';
import { storageService } from '@/services/storageService';
import { AppSettings } from '@/types';
import { formatCurrency, toPersianDigits } from '@/utils/dateUtils';

interface SettingsSectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

function SettingsSection({ title, icon, children }: SettingsSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        {icon}
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <View style={styles.sectionContent}>{children}</View>
    </View>
  );
}

interface LabeledInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  isCurrency?: boolean;
}

function LabeledInput({ label, value, onChange, isCurrency = true }: LabeledInputProps) {
  const [inputValue, setInputValue] = useState(value.toString());

  useEffect(() => {
    setInputValue(value.toString());
  }, [value]);

  const handleChange = (text: string) => {
    setInputValue(text);
    const num = parseInt(text.replace(/,/g, ''), 10);
    if (!isNaN(num)) {
      onChange(num);
    }
  };

  return (
    <View style={styles.labeledInput}>
      <Text style={styles.labeledInputLabel}>{label}</Text>
      <TextInput
        style={styles.labeledInputField}
        value={inputValue}
        onChangeText={handleChange}
        keyboardType="numeric"
        textAlign="left"
      />
    </View>
  );
}

export default function SettingsScreen() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await storageService.getSettings();
      setSettings(data);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    if (!settings) return;
    setLoading(true);
    try {
      await storageService.saveSettings(settings);
      setHasChanges(false);
      Alert.alert('موفقیت', 'تنظیمات با موفقیت ذخیره شد');
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در ذخیره تنظیمات رخ داد');
    } finally {
      setLoading(false);
    }
  };

  const clearAllData = () => {
    Alert.alert(
      'حذف همه داده‌ها',
      'آیا مطمئن هستید؟ تمام اطلاعات شما پاک خواهد شد.',
      [
        { text: 'انصراف', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.clearAllData();
              Alert.alert('موفقیت', 'تمام داده‌ها پاک شد');
              loadSettings();
            } catch (error) {
              Alert.alert('خطا', 'مشکلی در حذف داده‌ها رخ داد');
            }
          },
        },
      ]
    );
  };

  const exportData = async () => {
    try {
      const data = await storageService.exportAllData();
      Alert.alert('صادرات داده', 'داده‌ها آماده صادرات هستند');
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در صادرات داده رخ داد');
    }
  };

  const updateSetting = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) => {
    if (!settings) return;
    setSettings({ ...settings, [key]: value });
    setHasChanges(true);
  };

  const updateSalaryComponent = <K extends keyof AppSettings['salaryComponents']>(
    key: K,
    value: AppSettings['salaryComponents'][K]
  ) => {
    if (!settings) return;
    setSettings({
      ...settings,
      salaryComponents: { ...settings.salaryComponents, [key]: value },
    });
    setHasChanges(true);
  };

  const updateOvertimeRate = <K extends keyof AppSettings['overtimeRates']>(
    key: K,
    value: AppSettings['overtimeRates'][K]
  ) => {
    if (!settings) return;
    setSettings({
      ...settings,
      overtimeRates: { ...settings.overtimeRates, [key]: value },
    });
    setHasChanges(true);
  };

  const updateDeduction = <K extends keyof AppSettings['deductionRates']>(
    key: K,
    value: AppSettings['deductionRates'][K]
  ) => {
    if (!settings) return;
    setSettings({
      ...settings,
      deductionRates: { ...settings.deductionRates, [key]: value },
    });
    setHasChanges(true);
  };

  if (!settings) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>در حال بارگذاری...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>تنظیمات</Text>
        {hasChanges && (
          <TouchableOpacity style={styles.saveButton} onPress={saveSettings}>
            <Save size={20} color={Colors.neutral[0]} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <SettingsSection title="حقوق پایه و مزایا" icon={<Wallet size={20} color={Colors.primary[600]} />}>
          <LabeledInput label="حقوق پایه" value={settings.salaryComponents.baseSalary} onChange={(v) => updateSalaryComponent('baseSalary', v)} />
          <LabeledInput label="بن کارگری" value={settings.salaryComponents.workerBenefit} onChange={(v) => updateSalaryComponent('workerBenefit', v)} />
          <LabeledInput label="حق مسکن" value={settings.salaryComponents.housingAllowance} onChange={(v) => updateSalaryComponent('housingAllowance', v)} />
          <LabeledInput label="حق تأهل" value={settings.salaryComponents.maritalAllowance} onChange={(v) => updateSalaryComponent('maritalAllowance', v)} />
          <LabeledInput label="حق اولاد" value={settings.salaryComponents.childAllowance} onChange={(v) => updateSalaryComponent('childAllowance', v)} />
          <LabeledInput label="سنوات" value={settings.salaryComponents.yearsOfService} onChange={(v) => updateSalaryComponent('yearsOfService', v)} />
          <LabeledInput label="ایاب و ذهاب" value={settings.salaryComponents.transportation} onChange={(v) => updateSalaryComponent('transportation', v)} />
          <LabeledInput label="راندمان" value={settings.salaryComponents.efficiency} onChange={(v) => updateSalaryComponent('efficiency', v)} />
          <LabeledInput label="پاداش تولید" value={settings.salaryComponents.productionBonus} onChange={(v) => updateSalaryComponent('productionBonus', v)} />
          <LabeledInput label="پاداش ویژه" value={settings.salaryComponents.specialBonus} onChange={(v) => updateSalaryComponent('specialBonus', v)} />
          <LabeledInput label="مزایای متفرقه" value={settings.salaryComponents.otherBenefits} onChange={(v) => updateSalaryComponent('otherBenefits', v)} />
        </SettingsSection>

        <SettingsSection title="نرخ اضافه‌کاری" icon={<Settings size={20} color={Colors.secondary[600]} />}>
          <LabeledInput label="ساعت اضافه‌کاری ۱" value={settings.overtimeRates.overtime1Rate} onChange={(v) => updateOvertimeRate('overtime1Rate', v)} />
          <LabeledInput label="ساعت اضافه‌کاری ۲" value={settings.overtimeRates.overtime2Rate} onChange={(v) => updateOvertimeRate('overtime2Rate', v)} />
          <LabeledInput label="ساعت شب‌کاری" value={settings.overtimeRates.nightShiftRate} onChange={(v) => updateOvertimeRate('nightShiftRate', v)} />
          <LabeledInput label="ساعت جمعه‌کاری" value={settings.overtimeRates.fridayWorkRate} onChange={(v) => updateOvertimeRate('fridayWorkRate', v)} />
          <LabeledInput label="ساعت تعطیل‌کاری" value={settings.overtimeRates.holidayWorkRate} onChange={(v) => updateOvertimeRate('holidayWorkRate', v)} />
        </SettingsSection>

        <SettingsSection title="کسورات" icon={<Settings size={20} color={Colors.error[600]} />}>
          <LabeledInput label="مالیات (ماهانه)" value={settings.deductionRates.tax} onChange={(v) => updateDeduction('tax', v)} />
          <LabeledInput label="سهم بیمه کارگر" value={settings.deductionRates.insuranceShare} onChange={(v) => updateDeduction('insuranceShare', v)} />
          <LabeledInput label="وام" value={settings.deductionRates.loan} onChange={(v) => updateDeduction('loan', v)} />
          <LabeledInput label="مساعده" value={settings.deductionRates.assistance} onChange={(v) => updateDeduction('assistance', v)} />
          <LabeledInput label="جریمه" value={settings.deductionRates.fine} onChange={(v) => updateDeduction('fine', v)} />
          <LabeledInput label="سایر کسورات" value={settings.deductionRates.otherDeductions} onChange={(v) => updateDeduction('otherDeductions', v)} />
        </SettingsSection>

        <SettingsSection title="تنظیمات عمومی" icon={<Settings size={20} color={Colors.neutral[600]} />}>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>ساعات کار روزانه</Text>
            <TextInput
              style={styles.smallInput}
              value={settings.workHoursPerDay.toString()}
              onChangeText={(text) => updateSetting('workHoursPerDay', parseInt(text) || 8)}
              keyboardType="numeric"
              textAlign="center"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>روزهای کار ماهانه</Text>
            <TextInput
              style={styles.smallInput}
              value={settings.workDaysPerMonth.toString()}
              onChangeText={(text) => updateSetting('workDaysPerMonth', parseInt(text) || 22)}
              keyboardType="numeric"
              textAlign="center"
            />
          </View>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>کل مرخصی سالانه</Text>
            <TextInput
              style={styles.smallInput}
              value={settings.leaveBalance.totalDays.toString()}
              onChangeText={(text) => {
                updateSetting('leaveBalance', { ...settings.leaveBalance, totalDays: parseInt(text) || 30 });
              }}
              keyboardType="numeric"
              textAlign="center"
            />
          </View>
        </SettingsSection>

        <SettingsSection title="داده‌ها" icon={<Settings size={20} color={Colors.warning[600]} />}>
          <TouchableOpacity style={styles.dataButton} onPress={exportData}>
            <Download size={20} color={Colors.primary[600]} />
            <Text style={styles.dataButtonText}>صادرات داده‌ها</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dataButton}>
            <Upload size={20} color={Colors.secondary[600]} />
            <Text style={styles.dataButtonText}>واردات داده‌ها</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.dataButton, styles.dangerButton]} onPress={clearAllData}>
            <Trash2 size={20} color={Colors.error[600]} />
            <Text style={[styles.dataButtonText, { color: Colors.error[600] }]}>حذف همه داده‌ها</Text>
          </TouchableOpacity>
        </SettingsSection>

        {hasChanges && (
          <View style={styles.saveSection}>
            <Button
              title={loading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
              onPress={saveSettings}
              fullWidth
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Wallet({ size, color }: { size: number; color: string }) {
  return (
    <View style={styles.walletIcon}>
      <Text style={{ color, fontSize: 18 }}>💰</Text>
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
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  saveButton: {
    backgroundColor: Colors.primary[600],
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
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
  sectionContent: {
    backgroundColor: Colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  labeledInput: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  labeledInputLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
    textAlign: 'right',
    flex: 1,
  },
  labeledInputField: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.md,
    color: Colors.neutral[900],
    textAlign: 'left',
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    paddingHorizontal: spacing.md,
    width: 150,
  },
  settingRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.neutral[100],
  },
  settingLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
    textAlign: 'right',
  },
  smallInput: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.md,
    color: Colors.neutral[900],
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: borderRadius.sm,
    padding: spacing.sm,
    width: 60,
  },
  dataButton: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    backgroundColor: Colors.neutral[100],
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
  },
  dangerButton: {
    backgroundColor: Colors.error[50],
  },
  dataButtonText: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
    marginRight: spacing.sm,
  },
  saveSection: {
    marginTop: spacing.xl,
  },
  walletIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
