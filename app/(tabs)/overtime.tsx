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
import { Plus, Pencil, Trash2, Briefcase } from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, shadows } from '@/utils/theme';
import { Button, Input, DatePicker, TimePicker } from '@/components/ui';
import { storageService, calculateOvertimeHours } from '@/services/storageService';
import { OvertimeEntry, OvertimeType, overtimeTypeLabels } from '@/types';
import {
  getCurrentPersianDate,
  formatPersianDate,
  persianDateToString,
  toPersianDigits,
  formatHoursDecimal,
  parsePersianDate,
} from '@/utils/dateUtils';

interface OvertimeFormProps {
  entry?: OvertimeEntry;
  onSave: (entry: Omit<OvertimeEntry, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

function OvertimeForm({ entry, onSave, onCancel }: OvertimeFormProps) {
  const currentDate = getCurrentPersianDate();
  const [type, setType] = useState<OvertimeType>(entry?.type || 'overtime1');
  const [date, setDate] = useState(entry?.date || persianDateToString(currentDate));
  const [startTime, setStartTime] = useState(entry?.startTime || '17:00');
  const [endTime, setEndTime] = useState(entry?.endTime || '19:00');
  const [description, setDescription] = useState(entry?.description || '');
  const [hours, setHours] = useState(entry?.hours || 0);

  useEffect(() => {
    if (startTime && endTime) {
      const h = calculateOvertimeHours(startTime, endTime);
      setHours(Math.round(h * 10) / 10);
    }
  }, [startTime, endTime]);

  const handleSave = () => {
    if (!date) {
      Alert.alert('خطا', 'لطفا تاریخ را انتخاب کنید');
      return;
    }

    onSave({
      type,
      date,
      startTime,
      endTime,
      description,
      hours,
    });
  };

  const types: OvertimeType[] = ['overtime1', 'overtime2', 'nightShift', 'fridayWork', 'holidayWork'];

  return (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>{entry ? 'ویرایش اضافه‌کاری' : 'ثبت اضافه‌کاری جدید'}</Text>

      <View style={styles.typeContainer}>
        <Text style={styles.typeLabel}>نوع اضافه‌کاری</Text>
        <View style={styles.typeGrid}>
          {types.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.typeButton, type === t && styles.typeButtonActive]}
              onPress={() => setType(t)}
            >
              <Text style={[styles.typeButtonText, type === t && styles.typeButtonTextActive]}>
                {overtimeTypeLabels[t]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <DatePicker
        label="تاریخ"
        value={date}
        onChange={setDate}
        required
      />

      <TimePicker
        label="ساعت شروع"
        value={startTime}
        onChange={setStartTime}
        required
      />

      <TimePicker
        label="ساعت پایان"
        value={endTime}
        onChange={setEndTime}
        required
      />

      <View style={styles.hoursDisplay}>
        <Briefcase size={20} color={Colors.primary[600]} />
        <Text style={styles.hoursText}>مدت زمان: {formatHoursDecimal(hours)}</Text>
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

export default function OvertimeScreen() {
  const [entries, setEntries] = useState<OvertimeEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<OvertimeEntry | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const currentDate = getCurrentPersianDate();
  const [currentMonth] = useState(currentDate.month);
  const [currentYear] = useState(currentDate.year);

  const loadEntries = async () => {
    try {
      const data = await storageService.getOvertimeEntries(currentYear, currentMonth);
      setEntries(data.sort((a, b) => b.date.localeCompare(a.date)));
    } catch (error) {
      console.error('Error loading entries:', error);
    }
  };

  useEffect(() => {
    loadEntries();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadEntries();
    setRefreshing(false);
  }, []);

  const handleAddEntry = async (entryData: Omit<OvertimeEntry, 'id' | 'createdAt'>) => {
    try {
      await storageService.addOvertimeEntry(entryData);
      await loadEntries();
      setShowForm(false);
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در ذخیره اطلاعات رخ داد');
    }
  };

  const handleUpdateEntry = async (entryData: Omit<OvertimeEntry, 'id' | 'createdAt'>) => {
    if (!editingEntry) return;
    try {
      const updated: OvertimeEntry = {
        ...editingEntry,
        ...entryData,
      };
      await storageService.updateOvertimeEntry(updated);
      await loadEntries();
      setEditingEntry(null);
      setShowForm(false);
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در به‌روزرسانی اطلاعات رخ داد');
    }
  };

  const handleDeleteEntry = (entry: OvertimeEntry) => {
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
              await storageService.deleteOvertimeEntry(entry.id);
              await loadEntries();
            } catch (error) {
              Alert.alert('خطا', 'مشکلی در حذف رکورد رخ داد');
            }
          },
        },
      ]
    );
  };

  const totalHoursByType = entries.reduce((acc, e) => {
    acc[e.type] = (acc[e.type] || 0) + e.hours;
    return acc;
  }, {} as Record<OvertimeType, number>);

  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);

  return (
    <View style={styles.container}>
      {!showForm ? (
        <>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>اضافه‌کاری</Text>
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

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>خلاصه اضافه‌کاری</Text>
            <View style={styles.summaryGrid}>
              {Object.entries(overtimeTypeLabels).map(([key, label]) => (
                <View key={key} style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>{label}</Text>
                  <Text style={styles.summaryValue}>
                    {toPersianDigits((totalHoursByType[key as OvertimeType] || 0).toFixed(1))} ساعت
                  </Text>
                </View>
              ))}
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>مجموع کل</Text>
              <Text style={styles.totalValue}>{toPersianDigits(totalHours.toFixed(1))} ساعت</Text>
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
                <Briefcase size={64} color={Colors.neutral[300]} />
                <Text style={styles.emptyText}>هنوز اضافه‌کاری ثبت نشده</Text>
                <Button
                  title="ثبت اولین اضافه‌کاری"
                  onPress={() => setShowForm(true)}
                  style={styles.emptyButton}
                />
              </View>
            ) : (
              entries.map((entry) => (
                <View key={entry.id} style={styles.entryCard}>
                  <View style={styles.entryHeader}>
                    <View>
                      <View style={styles.entryTypeBadge}>
                        <Text style={styles.entryTypeText}>
                          {overtimeTypeLabels[entry.type]}
                        </Text>
                      </View>
                      <Text style={styles.entryDateText}>
                        {formatPersianDate(parsePersianDate(entry.date))}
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

                  <View style={styles.entryTimes}>
                    <View style={styles.timeItem}>
                      <Text style={styles.timeLabel}>از</Text>
                      <Text style={styles.timeValue}>{toPersianDigits(entry.startTime)}</Text>
                    </View>
                    <View style={styles.timeItem}>
                      <Text style={styles.timeLabel}>تا</Text>
                      <Text style={styles.timeValue}>{toPersianDigits(entry.endTime)}</Text>
                    </View>
                    <View style={styles.timeItem}>
                      <Text style={styles.timeLabel}>مدت</Text>
                      <Text style={styles.timeValue}>{toPersianDigits(entry.hours.toFixed(1))} س</Text>
                    </View>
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
        <OvertimeForm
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
  summaryGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
  },
  summaryItem: {
    width: '50%',
    padding: spacing.sm,
  },
  summaryLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[600],
    textAlign: 'right',
  },
  summaryValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.md,
    color: Colors.primary[600],
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.neutral[200],
    marginVertical: spacing.md,
  },
  totalRow: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.neutral[900],
  },
  totalValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    color: Colors.primary[700],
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
    backgroundColor: Colors.primary[100],
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
  },
  entryTypeText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.sm,
    color: Colors.primary[700],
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
  entryTimes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.neutral[50],
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  timeItem: {
    alignItems: 'center',
    flex: 1,
  },
  timeLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[500],
    textAlign: 'center',
  },
  timeValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.lg,
    color: Colors.neutral[900],
    textAlign: 'center',
    marginTop: spacing.xs,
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
  hoursDisplay: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.primary[50],
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  hoursText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    color: Colors.primary[700],
    marginRight: spacing.sm,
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
