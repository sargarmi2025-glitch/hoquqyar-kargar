import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
} from 'react-native';
import { Clock } from 'lucide-react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius, shadows } from '@/utils/theme';
import { toPersianDigits } from '@/utils/dateUtils';

interface TimePickerProps {
  value?: string;
  onChange: (timeString: string) => void;
  label?: string;
  required?: boolean;
}

export function TimePicker({ value, onChange, label, required }: TimePickerProps) {
  const [visible, setVisible] = useState(false);
  const [hour, setHour] = useState<string>(() => {
    if (value) {
      const [h] = value.split(':');
      return h;
    }
    return '00';
  });
  const [minute, setMinute] = useState<string>(() => {
    if (value) {
      const [, m] = value.split(':');
      return m;
    }
    return '00';
  });

  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutes = Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0'));

  const handleConfirm = () => {
    onChange(`${hour}:${minute}`);
    setVisible(false);
  };

  const displayTime = value || 'انتخاب ساعت';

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
        <Clock size={20} color={Colors.primary[600]} />
        <Text style={[styles.pickerText, !value && styles.placeholder]}>
          {displayTime}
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
            <Text style={styles.modalTitle}>انتخاب ساعت</Text>

            <View style={styles.timeDisplay}>
              <Text style={styles.timeText}>{hour}</Text>
              <Text style={styles.timeSeparator}>:</Text>
              <Text style={styles.timeText}>{minute}</Text>
            </View>

            <View style={styles.row}>
              <View style={styles.pickerSection}>
                <Text style={styles.pickerLabel}>ساعت</Text>
                <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
                  {hours.map((h) => (
                    <TouchableOpacity
                      key={h}
                      style={[styles.pickerItem, hour === h && styles.pickerItemSelected]}
                      onPress={() => setHour(h)}
                    >
                      <Text style={[styles.pickerItemText, hour === h && styles.pickerItemTextSelected]}>
                        {toPersianDigits(h)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <View style={styles.pickerSection}>
                <Text style={styles.pickerLabel}>دقیقه</Text>
                <ScrollView style={styles.pickerScroll} showsVerticalScrollIndicator={false}>
                  {minutes.map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.pickerItem, minute === m && styles.pickerItemSelected]}
                      onPress={() => setMinute(m)}
                    >
                      <Text style={[styles.pickerItemText, minute === m && styles.pickerItemTextSelected]}>
                        {toPersianDigits(m)}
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
  timeDisplay: {
    flexDirection: 'row-reverse',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  timeText: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.display,
    color: Colors.primary[600],
  },
  timeSeparator: {
    fontFamily: fontFamily.bold,
    fontSize: fontSize.display,
    color: Colors.neutral[700],
    marginHorizontal: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    height: 200,
    marginBottom: spacing.xl,
  },
  pickerSection: {
    width: 100,
    marginHorizontal: spacing.sm,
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
    fontSize: fontSize.lg,
    color: Colors.neutral[700],
  },
  pickerItemTextSelected: {
    fontFamily: fontFamily.semiBold,
    fontSize: fontSize.lg,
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
