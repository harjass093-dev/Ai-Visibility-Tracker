import React from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Text } from './Typography';
import { useColors } from '@/hooks/useColors';
import colors from '@/constants/colors';

interface ButtonProps {
  onPress?: () => void;
  title?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export function Button({
  onPress,
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
}: ButtonProps) {
  const theme = useColors();

  const getBackgroundColor = () => {
    if (variant === 'primary') return theme.primary;
    if (variant === 'secondary') return theme.secondary;
    if (variant === 'destructive') return theme.destructive;
    if (variant === 'outline' || variant === 'ghost') return 'transparent';
    return theme.primary;
  };

  const getTextColor = () => {
    if (variant === 'primary') return theme.primaryForeground;
    if (variant === 'secondary') return theme.secondaryForeground;
    if (variant === 'destructive') return theme.destructiveForeground;
    if (variant === 'outline') return theme.foreground;
    if (variant === 'ghost') return theme.mutedForeground;
    return theme.primaryForeground;
  };

  const getBorderColor = () => {
    if (variant === 'outline') return theme.border;
    return 'transparent';
  };

  const getHeight = () => {
    if (size === 'sm') return 36;
    if (size === 'lg') return 56;
    return 48;
  };

  const getFontSize = () => {
    if (size === 'sm') return 14;
    if (size === 'lg') return 18;
    return 16;
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.button,
        {
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: variant === 'outline' ? 1 : 0,
          height: getHeight(),
          opacity: disabled ? 0.5 : 1,
          borderRadius: colors.radius,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <>
          {icon && icon}
          {title ? (
            <Text
              style={[
                styles.text,
                { color: getTextColor(), fontSize: getFontSize() },
                textStyle,
              ]}
              weight="bold"
            >
              {title}
            </Text>
          ) : null}
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    gap: 8,
  },
  text: {
    textAlign: 'center',
    letterSpacing: 0.5,
  },
});
