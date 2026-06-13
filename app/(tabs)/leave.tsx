import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { Plus, Pencil, Trash2, CalendarOff, Calendar } from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, shadows } from '@/utils/theme';
import { Button, Input, DatePicker } from '@/components/ui';
import { storageService } from '@/services/storageService';
import { LeaveEntry, LeaveType, leaveTypeLabels } from '@/types';
import {
  getCurrentPersianDate,
  formatPersianDate,
  persianDateToString,
  toPersianDigits,
  diffDays,
  parsePersianDate,
} from '@/utils/dateUtils';

interface LeaveFormProps {
  entry?: LeaveEntry;
  onSave: (entry: Omit<LeaveEntry, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

function LeaveForm({ entry, onSave, onCancel }: LeaveFormProps) {
  const currentDate = getCurrentPersianDate();
  const [type, setType] = useState<LeaveType>(entry?.type || 'enteghali');
  const [startDate, setStartDate] = useState(entry?.startDate || persianDateToString(currentDate));
  const [endDate, setEndDate] = useState(entry?.endDate || persianDateToString(currentDate));
  const [days, setDays] = useState(entry?.days || 1);
  const [description, setDescription] = useState(entry?.description || '');

  useEffect(() => {
    if (startDate && endDate) {
      const dDays = diffDays(parsePersianDate(startDate), parsePersianDate(endDate)) + 1;
      setDays(Math.max(1, dDays));
    }
  }, [startDate, endDate]);

  const handleSave = () => {
    if (!startDate || !endDate) {
      Alert.alert('خطا', 'لطفا تاریخ‌ها را انتخاب کنید');
      return;
    }

    onSave({
      type,
      startDate,
      endDate,
      days,
      description,
    });
  };

  const types: LeaveType[] = ['enteghali', 'estelaji', 'withoutPay', 'hourly', 'daily'];

  return (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>{entry ? 'ویرایش مرخصی' : 'ثبت مرخصی جدید'}</Text>

      <View style={styles.typeContainer}>
        <Text style={styles.typeLabel}>نوع مرخصی</Text>
        <View style={styles.typeGrid}>
          {types.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.typeButton, type === t && styles.typeButtonActive]}
              onPress={() => setType(t)}
            >
              <Text style={[styles.typeButtonText, type === t && styles.typeButtonTextActive]}>
                {leaveTypeLabels[t]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <DatePicker
        label="تاریخ شروع"
        value={startDate}
        onChange={setStartDate}
        required
      />

      <DatePicker
        label="تاریخ پایان"
        value={endDate}
        onChange={setEndDate}
        required
      />

      <View style={styles.daysDisplay}>
        <Calendar size={20} color={Colors.primary[600]} />
        <Text style={styles.daysText}>تعداد روز: {toPersianDigits(days)} روز</Text>
      </View>

      <Input
        label="توضیحات"
        value={description}
        onChangeText={setDescription}
        placeholder="توضیحات اختیاری..."
        multiline
        numberOfLines={3}
      />

      <View style={styles.formButtons}>
        <Button
          title="انصراف"
          onPress={onCancel}
          variant="secondary"
          style={styles.formButton}
        />
        <Button
          title="ذخیره"
          onPress={handleSave}
          style={styles.formButton}
        />
      </View>
    </View>
  );
}

export default function LeaveScreen() {
  const [entries, setEntries] = useState<LeaveEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<LeaveEntry | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [leaveBalance, setLeaveBalance] = useState({ totalDays: 30, usedDays: 0 });
  const currentDate = getCurrentPersianDate();
  const [currentMonth] = useState(currentDate.month);
  const [currentYear] = useState(currentDate.year);

  const loadData = async () => {
    try {
      const data = await storageService.getLeaveEntries(currentYear, currentMonth);
      setEntries(data.sort((a, b) => b.startDate.localeCompare(a.startDate)));
      const settings = await storageService.getSettings();
      const totalUsedDays = data.filter(e => e.type === 'enteghali' || e.type === 'daily')
        .reduce((sum, e) => sum + e.days, 0);
      setLeaveBalance({
        totalDays: settings.leaveBalance.totalDays,
        usedDays: totalUsedDays,
      });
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

  const handleAddEntry = async (entryData: Omit<LeaveEntry, 'id' | 'createdAt'>) => {
    try {
      await storageService.addLeaveEntry(entryData);
      await loadData();
      setShowForm(false);
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در ذخیره اطلاعات رخ داد');
    }
  };

  const handleUpdateEntry = async (entryData: Omit<LeaveEntry, 'id' | 'createdAt'>) => {
    if (!editingEntry) return;
    try {
      const updated: LeaveEntry = {
        ...editingEntry,
        ...entryData,
      };
      await storageService.updateLeaveEntry(updated);
      await loadData();
      setEditingEntry(null);
      setShowForm(false);
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در به‌روزرسانی اطلاعات رخ داد');
    }
  };

  const handleDeleteEntry = (entry: LeaveEntry) => {
    Alert.alert(
      'حذف رکورد',
      'آیا از حذف این رکورد اطمینان دارید؟',
      [
        { text: 'انصراف', style: 'cancel' },
        {
          text: 'حذف',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.deleteLeaveEntry(entry.id);
              await loadData();
            } catch (error) {
              Alert.alert('خطا', 'مشکلی در حذف رکورد رخ داد');
            }
          },
        },
      ]
    );
  };

  const remainingDays = leaveBalance.totalDays - leaveBalance.usedDays;

  return (
    <View style={styles.container}>
      {!showForm ? (
        <>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>مرخصی</Text>
              <Text style={styles.headerSubtitle}>
                {toPersianDigits(currentYear)} - {toPersianDigits(currentMonth)}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => {
                setEditingEntry(null);
                setShowForm(true);
              }}
            >
              <Plus size={24} color={Colors.neutral[0]} />
            </TouchableOpacity>
          </View>

          <View style={styles.balanceCard}>
            <View style={styles.balanceRow}>
              <View style={styles.balanceItem}>
                <Text style={styles.balanceLabel}>کل مرخصی</Text>
                <Text style={styles.balanceValue}>{toPersianDigits(leaveBalance.totalDays)} روز</Text>
              </View>
              <View style={styles.balanceDivider} />
              <View style={styles.balanceItem}>
                <Text style={styles.balanceLabel}>مصرف شده</Text>
                <Text style={styles.balanceValue}>{toPersianDigits(leaveBalance.usedDays)} روز</Text>
              </View>
              <View style={styles.balanceDivider} />
              <View style={styles.balanceItem}>
                <Text style={styles.balanceLabel}>باقی‌مانده</Text>
                <Text style={[styles.balanceValue, { color: remainingDays > 5 ? Colors.success[600] : Colors.error[500] }]}>
                  {toPersianDigits(remainingDays)} روز
                </Text>
              </View>
            </View>
          </View>

          <ScrollView
            style={styles.list}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            showsVerticalScrollIndicator={false}
          >
            {entries.length === 0 ? (
              <View style={styles.emptyState}>
                <CalendarOff size={64} color={Colors.neutral[300]} />
                <Text style={styles.emptyText}>هنوز مرخصی ثبت نشده</Text>
                <Button
                  title="ثبت اولین مرخصی"
                  onPress={() => setShowForm(true)}
                  style={styles.emptyButton}
                />
              </View>
            ) : (
              entries.map((entry) => (
                <View key={entry.id} style={styles.entryCard}>
                  <View style={styles.entryHeader}>
                    <View>
                      <View style={[styles.entryTypeBadge,
                        entry.type === 'withoutPay' && styles.entryTypeBadgeNoPay]}>
                        <Text style={styles.entryTypeText}>
                          {leaveTypeLabels[entry.type]}
                        </Text>
                      </View>
                      <Text style={styles.entryDateText}>
                        از {formatPersianDate(parsePersianDate(entry.startDate))}
                      </Text>
                      <Text style={styles.entryDateText}>
                        تا {formatPersianDate(parsePersianDate(entry.endDate))}
                      </Text>
                    </View>
                    <View style={styles.entryActions}>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => {
                          setEditingEntry(entry);
                          setShowForm(true);
                        }}
                      >
                        <Pencil size={18} color={Colors.secondary[600]} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => handleDeleteEntry(entry)}
                      >
                        <Trash2 size={18} color={Colors.error[500]} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.entryDays}>
                    <Calendar size={20} color={Colors.primary[600]} />
                    <Text style={styles.daysText}>{toPersianDigits(entry.days)} روز</Text>
                  </View>

                  {entry.description ? (
                    <Text style={styles.entryDescription}>{entry.description}</Text>
                  ) : null}
                </View>
              ))
            )}
          </ScrollView>
        </>
      ) : (
        <LeaveForm
          entry={editingEntry || undefined}
          onSave={editingEntry ? handleUpdateEntry : handleAddEntry}
          onCancel={() => {
            setShowForm(false);
            setEditingEntry(null);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[100],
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
  headerSubtitle: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[600],
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  addButton: {
    backgroundColor: Colors.primary[600],
    width: 48,
    height: 48,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.md,
  },
  balanceCard: {
    backgroundColor: Colors.neutral[0],
    margin: spacing.lg,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  balanceItem: {
    flex: 1,
    alignItems: 'center',
  },
  balanceDivider: {
    width: 1,
    backgroundColor: Colors.neutral[200],
  },
  balanceLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[600],
    textAlign: 'center',
  },
  balanceValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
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
    marginBottom: spacing.lg,
  },
  emptyButton: {
    marginTop: spacing.lg,
  },
  entryCard: {
    backgroundColor: Colors.neutral[0],
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  entryHeader: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  entryTypeBadge: {
    backgroundColor: Colors.success[100],
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
    alignSelf: 'flex-start',
  },
  entryTypeBadgeNoPay: {
    backgroundColor: Colors.error[100],
  },
  entryTypeText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.sm,
    color: Colors.success[700],
    textAlign: 'right',
  },
  entryDateText: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
    textAlign: 'right',
  },
  entryActions: {
    flexDirection: 'row-reverse',
  },
  actionButton: {
    padding: spacing.sm,
    marginLeft: spacing.sm,
  },
  entryDays: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.primary[50],
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  daysText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    color: Colors.primary[700],
    marginRight: spacing.sm,
  },
  entryDescription: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.md,
    color: Colors.neutral[600],
    textAlign: 'right',
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[200],
  },
  formContainer: {
    flex: 1,
    backgroundColor: Colors.neutral[0],
    padding: spacing.lg,
  },
  formTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    color: Colors.neutral[900],
    textAlign: 'right',
    marginBottom: spacing.xl,
  },
  typeContainer: {
    marginBottom: spacing.lg,
  },
  typeLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
    textAlign: 'right',
    marginBottom: spacing.sm,
  },
  typeGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
  },
  typeButton: {
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginLeft: spacing.sm,
    marginBottom: spacing.sm,
  },
  typeButtonActive: {
    backgroundColor: Colors.primary[600],
    borderColor: Colors.primary[600],
  },
  typeButtonText: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[700],
  },
  typeButtonTextActive: {
    color: Colors.neutral[0],
  },
  daysDisplay: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.primary[50],
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  formButtons: {
    flexDirection: 'row-reverse',
    marginTop: spacing.xl,
  },
  formButton: {
    flex: 1,
    marginHorizontal: spacing.sm,
  },
});
