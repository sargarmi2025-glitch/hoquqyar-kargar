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
import { Plus, Pencil, Trash2, MapPin, Calendar, Banknote } from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, shadows } from '@/utils/theme';
import { Button, Input, DatePicker } from '@/components/ui';
import { storageService } from '@/services/storageService';
import { MissionEntry } from '@/types';
import {
  getCurrentPersianDate,
  formatPersianDate,
  persianDateToString,
  toPersianDigits,
  formatCurrency,
  diffDays,
  parsePersianDate,
} from '@/utils/dateUtils';

interface MissionFormProps {
  entry?: MissionEntry;
  onSave: (entry: Omit<MissionEntry, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
}

function MissionForm({ entry, onSave, onCancel }: MissionFormProps) {
  const currentDate = getCurrentPersianDate();
  const [startDate, setStartDate] = useState(entry?.startDate || persianDateToString(currentDate));
  const [endDate, setEndDate] = useState(entry?.endDate || persianDateToString(currentDate));
  const [days, setDays] = useState(entry?.days || 1);
  const [dailyAmount, setDailyAmount] = useState(entry?.dailyAmount?.toString() || '500000');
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

    const daily = parseInt(dailyAmount.replace(/,/g, ''), 10) || 0;
    const total = daily * days;

    onSave({
      startDate,
      endDate,
      days,
      dailyAmount: daily,
      totalAmount: total,
      description,
    });
  };

  const totalAmount = (parseInt(dailyAmount.replace(/,/g, ''), 10) || 0) * days;

  return (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>{entry ? 'ویرایش مأموریت' : 'ثبت مأموریت جدید'}</Text>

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
        label="مبلغ روزانه"
        value={dailyAmount}
        onChangeText={setDailyAmount}
        keyboardType="numeric"
        placeholder="مبلغ به تومان"
      />

      <View style={styles.totalDisplay}>
        <Banknote size={20} color={Colors.success[600]} />
        <Text style={styles.totalText}>مبلغ کل: {formatCurrency(totalAmount)}</Text>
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

export default function MissionScreen() {
  const [entries, setEntries] = useState<MissionEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MissionEntry | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const currentDate = getCurrentPersianDate();
  const [currentMonth] = useState(currentDate.month);
  const [currentYear] = useState(currentDate.year);

  const loadEntries = async () => {
    try {
      const data = await storageService.getMissionEntries(currentYear, currentMonth);
      setEntries(data.sort((a, b) => b.startDate.localeCompare(a.startDate)));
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

  const handleAddEntry = async (entryData: Omit<MissionEntry, 'id' | 'createdAt'>) => {
    try {
      await storageService.addMissionEntry(entryData);
      await loadEntries();
      setShowForm(false);
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در ذخیره اطلاعات رخ داد');
    }
  };

  const handleUpdateEntry = async (entryData: Omit<MissionEntry, 'id' | 'createdAt'>) => {
    if (!editingEntry) return;
    try {
      const updated: MissionEntry = {
        ...editingEntry,
        ...entryData,
      };
      await storageService.updateMissionEntry(updated);
      await loadEntries();
      setEditingEntry(null);
      setShowForm(false);
    } catch (error) {
      Alert.alert('خطا', 'مشکلی در به‌روزرسانی اطلاعات رخ داد');
    }
  };

  const handleDeleteEntry = (entry: MissionEntry) => {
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
              await storageService.deleteMissionEntry(entry.id);
              await loadEntries();
            } catch (error) {
              Alert.alert('خطا', 'مشکلی در حذف رکورد رخ داد');
            }
          },
        },
      ]
    );
  };

  const totalDays = entries.reduce((sum, e) => sum + e.days, 0);
  const totalAmount = entries.reduce((sum, e) => sum + e.totalAmount, 0);

  return (
    <View style={styles.container}>
      {!showForm ? (
        <>
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>مأموریت</Text>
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
                <Text style={styles.summaryLabel}>تعداد مأموریت</Text>
                <Text style={styles.summaryValue}>{toPersianDigits(entries.length)} مورد</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>مجموع روزها</Text>
                <Text style={styles.summaryValue}>{toPersianDigits(totalDays)} روز</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>مجموع مبلغ</Text>
                <Text style={styles.summaryValue}>{formatCurrency(totalAmount)}</Text>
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
                <MapPin size={64} color={Colors.neutral[300]} />
                <Text style={styles.emptyText}>هنوز مأموریتی ثبت نشده</Text>
                <Button
                  title="ثبت اولین مأموریت"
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
                        <Text style={styles.entryTypeText}>مأموریت کاری</Text>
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

                  <View style={styles.entryDetails}>
                    <View style={styles.detailItem}>
                      <Calendar size={16} color={Colors.primary[600]} />
                      <Text style={styles.detailText}>{toPersianDigits(entry.days)} روز</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Banknote size={16} color={Colors.success[600]} />
                      <Text style={styles.detailText}>{formatCurrency(entry.totalAmount)}</Text>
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
        <MissionForm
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
    backgroundColor: Colors.accent[100],
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.xs,
    alignSelf: 'flex-start',
  },
  entryTypeText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.sm,
    color: Colors.accent[700],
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
  entryDetails: {
    flexDirection: 'row-reverse',
    justifyContent: 'flex-start',
    gap: spacing.xl,
    backgroundColor: Colors.neutral[50],
    borderRadius: borderRadius.md,
    padding: spacing.md,
  },
  detailItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  detailText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.md,
    color: Colors.neutral[900],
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
  daysDisplay: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.primary[50],
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  daysText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
    color: Colors.primary[700],
    marginRight: spacing.sm,
  },
  totalDisplay: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    backgroundColor: Colors.success[50],
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  totalText: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xl,
    color: Colors.success[700],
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
