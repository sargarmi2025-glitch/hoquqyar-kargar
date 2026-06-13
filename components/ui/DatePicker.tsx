import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Calendar } from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, shadows } from '@/utils/theme';
import {
  PersianDate,
  persianMonths,
  getDaysInMonth,
  parsePersianDate,
  formatPersianDate,
  toPersianDigits,
  getCurrentPersianDate,
} from '@/utils/dateUtils';

interface DatePickerProps {
  value?: string;
  onChange: (dateString: string) => void;
  label?: string;
  required?: boolean;
}

export function DatePicker({ value, onChange, label, required }: DatePickerProps) {
  const [visible, setVisible] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    if (value) {
      return parsePersianDate(value).year;
    }
    return getCurrentPersianDate().year;
  });
  const [selectedMonth, setSelectedMonth] = useState<number>(() => {
    if (value) {
      return parsePersianDate(value).month;
    }
    return getCurrentPersianDate().month;
  });
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    if (value) {
      return parsePersianDate(value).day;
    }
    return getCurrentPersianDate().day;
  });

  const currentYear = getCurrentPersianDate().year;
  const years = Array.from({ length: 10 }, (_, i) => currentYear - 5 + i);
  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);

  const handleConfirm = () => {
    const dateStr = `${selectedYear}/${selectedMonth.toString().padStart(2, '0')}/${selectedDay.toString().padStart(2, '0')}`;
    onChange(dateStr);
    setVisible(false);
  };

  const displayDate = value
    ? formatPersianDate(parsePersianDate(value))
    : 'انتخاب تاریخ';

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.required}> *</Text>}
        </Text>
      )}
      <TouchableOpacity
        style={styles.picker}
        onPress={() => setVisible(true)}
        activeOpacity={0.7}
      >
        <Calendar size={20} color={Colors.primary[600]} />
        <Text style={[styles.pickerText, !value && styles.placeholder]}>
          {displayDate}
        </Text>
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>انتخاب تاریخ</Text>

            <View style={styles.row}>
              <View style={styles.pickerSection}>
                <Text style={styles.pickerLabel}>سال</Text>
                <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
                  {years.map((year) => (
                    <TouchableOpacity
                      key={year}
                      style={[styles.pickerItem, selectedYear === year && styles.pickerItemSelected]}
                      onPress={() => setSelectedYear(year)}
                    >
                      <Text style={[styles.pickerItemText, selectedYear === year && styles.pickerItemTextSelected]}>
                        {toPersianDigits(year)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.pickerSection}>
                <Text style={styles.pickerLabel}>ماه</Text>
                <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
                  {persianMonths.map((month, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[styles.pickerItem, selectedMonth === index + 1 && styles.pickerItemSelected]}
                      onPress={() => setSelectedMonth(index + 1)}
                    >
                      <Text style={[styles.pickerItemText, selectedMonth === index + 1 && styles.pickerItemTextSelected]}>
                        {month}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.pickerSection}>
                <Text style={styles.pickerLabel}>روز</Text>
                <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => (
                    <TouchableOpacity
                      key={day}
                      style={[styles.pickerItem, selectedDay === day && styles.pickerItemSelected]}
                      onPress={() => setSelectedDay(day)}
                    >
                      <Text style={[styles.pickerItemText, selectedDay === day && styles.pickerItemTextSelected]}>
                        {toPersianDigits(day)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setVisible(false)}
              >
                <Text style={styles.cancelButtonText}>انصراف</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleConfirm}
              >
                <Text style={styles.confirmButtonText}>تأیید</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
    textAlign: 'right',
    marginBottom: spacing.sm,
  },
  required: {
    color: Colors.error[500],
  },
  picker: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.neutral[300],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    backgroundColor: Colors.neutral[0],
  },
  pickerText: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.lg,
    color: Colors.neutral[900],
    marginRight: spacing.sm,
  },
  placeholder: {
    color: Colors.neutral[400],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: Colors.neutral[0],
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    width: '90%',
    maxWidth: 400,
    ...shadows.lg,
  },
  modalTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.xxl,
    color: Colors.neutral[900],
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 200,
    marginBottom: spacing.xl,
  },
  pickerSection: {
    flex: 1,
    marginHorizontal: spacing.xs,
  },
  pickerLabel: {
    fontFamily: fontFamily.medium,
    fontSize: fontSize.sm,
    color: Colors.neutral[600],
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  pickerScroll: {
    maxHeight: 170,
  },
  pickerItem: {
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    alignItems: 'center',
  },
  pickerItemSelected: {
    backgroundColor: Colors.primary[100],
  },
  pickerItemText: {
    fontFamily: fontFamily.regular,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
  },
  pickerItemTextSelected: {
    fontFamily: fontFamily.semiBold,
    color: Colors.primary[700],
  },
  modalButtons: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginHorizontal: spacing.sm,
  },
  cancelButton: {
    backgroundColor: Colors.neutral[200],
  },
  cancelButtonText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.md,
    color: Colors.neutral[700],
  },
  confirmButton: {
    backgroundColor: Colors.primary[600],
  },
  confirmButtonText: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.md,
    color: Colors.neutral[0],
  },
});
