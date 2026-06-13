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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Plus, Pencil, Trash2, Clock, Calendar } from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, shadows } from '@/utils/theme';
import { Button, Input, DatePicker, TimePicker } from '@/components/ui';
import { storageService, calculateWorkHours } from '@/services/storageService';
import { WorkEntry } from '@/types';
import {
  getCurrentPersianDate,
  formatPersianDate,
  persianDateToString,
  toPersianDigits,
  formatHours,
  parsePersianDate,
} from '@/utils/dateUtils';

interface EntryFormProps {
  entry?: WorkEntry;
  onSave: (entry: Omit<WorkEntry, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

function EntryForm({ entry, onSave, onCancel }: EntryFormProps) {
  const currentDate = getCurrentPersianDate();
  const [date, setDate] = useState(entry?.date || persianDateToString(currentDate));
  const [entryTime, setEntryTime] = useState(entry?.entryTime || '08:00');
  const [exitTime, setExitTime] = useState(entry?.exitTime || '17:00');
  const [description, setDescription] = useState(entry?.description || '');
  const [hoursWorked, setHoursWorked] = useState(entry?.hoursWorked || 0);

  useEffect(() => {
    if (entryTime && exitTime) {
      const hours = calculateWorkHours(entryTime, exitTime);
      setHoursWorked(Math.round(hours * 10) / 10);
    }
  }, [entryTime, exitTime]);

  const handleSave = () => {
    if (!date) {
      Alert.alert('خطا', 'لطفا تاریخ را انتخاب کنید');
      return;
    }
    if (!entryTime || !exitTime) {
      Alert.alert('خطا', 'لطفا ساعات ورود و خروج را وارد کنید');
      return;
    }

    onSave({
      date,
      entryTime,
      exitTime,
      description,
      hoursWorked,
    });
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>{entry ? 'ویرایش ورود/خروج' : 'ثبت ورود/خروج جدید'}</Text>

      <DatePicker
        label="تاریخ"
        value={date}
        onChange={setDate}
        required
      />

      <TimePicker
        label="ساعت ورود"
        value={entryTime}
        onChange={setEntryTime}
        required
      />

      <TimePicker
        label="ساعت خروج"
        value={exitTime}
        onChange={setExitTime}
        required
      />

      <View style={styles.hoursDisplay}>
        <Clock size={20} color={Colors.primary[600]} />
        <Text style={styles.hoursText}>ساعات کارکرد: {formatHours(hoursWorked)}</Text>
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

export default function EntriesScreen() {
  const router = useRouter();
  const [entries, setEntries] = useState<WorkEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<WorkEntry | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const currentDate = getCurrentPersianDate();
  const [currentMonth] = useState(currentDate.month);
  const [currentYear] = useState(currentDate.year);

  const loadEntries = async () => {
    try {
      const data = await storageService.getWorkEntries(currentYear, currentMonth);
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

  const handleAddEntry = async (entryData: Omit<WorkEntry, 'id' | 'createdAt'>) => {
    try {
      await storageService.addWorkEntry(entryData);
      await loadEntries();
      setShowForm(false);
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در ذخیره اطلاعات رخ داد');
    }
  };

  const handleUpdateEntry = async (entryData: Omit<WorkEntry, 'id' | 'createdAt'>) => {
    if (!editingEntry) return;
    try {
      const updated: WorkEntry = {
        ...editingEntry,
        ...entryData,
      };
      await storageService.updateWorkEntry(updated);
      await loadEntries();
      setEditingEntry(null);
      setShowForm(false);
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در به‌روزرسانی اطلاعات رخ داد');
    }
  };

  const handleDeleteEntry = (entry: WorkEntry) => {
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
              await storageService.deleteWorkEntry(entry.id);
              await loadEntries();
            } catch (error) {
              Alert.alert('خطا', 'مشکلی در حذف رکورد رخ داد');
            }
          },
        },
      ]
    );
  };

  const totalHours = entries.reduce((sum, e) => sum + e.hoursWorked, 0);

  return (
    <View style={styles.container}>
      {!showForm ? (
        <>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>ورود و خروج</Text>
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
            <View style={styles.summaryRow}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>تعداد روز</Text>
                <Text style={styles.summaryValue}>{toPersianDigits(entries.length)} روز</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>مجموع ساعات</Text>
                <Text style={styles.summaryValue}>{toPersianDigits(totalHours.toFixed(1))} ساعت</Text>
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
                <Clock size={64} color={Colors.neutral[300]} />
                <Text style={styles.emptyText}>هنوز رکوردی ثبت نشده</Text>
                <Button
                  title="ثبت اولین رکورد"
                  onPress={() => setShowForm(true)}
                  style={styles.emptyButton}
                />
              </View>
            ) : (
              entries.map((entry) => (
                <View key={entry.id} style={styles.entryCard}>
                  <View style={styles.entryHeader}>
                    <View style={styles.entryDate}>
                      <Calendar size={18} color={Colors.primary[600]} />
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
                      <Text style={styles.timeLabel}>ورود</Text>
                      <Text style={styles.timeValue}>{toPersianDigits(entry.entryTime)}</Text>
                    </View>
                    <View style={styles.timeItem}>
                      <Text style={styles.timeLabel}>خروج</Text>
                      <Text style={styles.timeValue}>{toPersianDigits(entry.exitTime)}</Text>
                    </View>
                    <View style={styles.timeItem}>
                      <Text style={styles.timeLabel}>کارکرد</Text>
                      <Text style={styles.timeValue}>{toPersianDigits(entry.hoursWorked.toFixed(1))} ساعت</Text>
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
        <EntryForm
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
    backgroundColor: Colors.primary[50],
    margin: spacing.lg,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Colors.primary[200],
  },
  summaryLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[600],
    textAlign: 'center',
  },
  summaryValue: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    color: Colors.primary[700],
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
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  entryDate: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  entryDateText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.md,
    color: Colors.neutral[900],
    marginRight: spacing.sm,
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
