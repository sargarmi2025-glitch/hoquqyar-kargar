import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { Colors, fontFamily, fontSize, spacing, borderRadius } from '@/utils/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  style,
  fullWidth = false,
}: ButtonProps) {
  const buttonStyles = [
    styles.button,
    styles[`${variant}Button`],
    styles[`${size}Button`],
    disabled && styles.disabledButton,
    fullWidth && styles.fullWidth,
    style,
  ];

  const textStyles = [
    styles.buttonText,
    styles[`${variant}Text`],
    styles[`${size}Text`],
    disabled && styles.disabledText,
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      <View style={styles.contentRow}>
        {icon && <View style={styles.iconContainer}>{icon}</View>}
        <Text style={textStyles}>{loading ? 'لطفا صبر کنید...' : title}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row-reverse',
  },
  fullWidth: {
    width: '100%',
  },
  contentRow: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: spacing.sm,
  },
  buttonText: {
    fontFamily: fontFamily.semiBold,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: Colors.primary[600],
  },
  primaryText: {
    color: Colors.neutral[0],
  },
  secondaryButton: {
    backgroundColor: Colors.neutral[200],
  },
  secondaryText: {
    color: Colors.neutral[800],
  },
  successButton: {
    backgroundColor: Colors.success[600],
  },
  successText: {
    color: Colors.neutral[0],
  },
  dangerButton: {
    backgroundColor: Colors.error[500],
  },
  dangerText: {
    color: Colors.neutral[0],
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: Colors.primary[600],
  },
  outlineText: {
    color: Colors.primary[600],
  },
  smButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  smText: {
    fontSize: fontSize.sm,
  },
  mdButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  mdText: {
    fontSize: fontSize.md,
  },
  lgButton: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
  },
  lgText: {
    fontSize: fontSize.lg,
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledText: {
    color: Colors.neutral[500],
  },
});
