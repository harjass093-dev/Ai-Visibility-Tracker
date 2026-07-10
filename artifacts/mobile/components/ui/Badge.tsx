import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Text } from './Typography';
import { useColors } from '@/hooks/useColors';
import colors from '@/constants/colors';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'destructive' | 'outline';
  style?: ViewStyle;
}

export function Badge({ children, variant = 'default', style }: BadgeProps) {
  const theme = useColors();

  const getColors = () => {
    switch (variant) {
      case 'primary': return { bg: theme.primary, text: theme.primaryForeground, border: theme.primary };
      case 'success': return { bg: `${theme.success}20`, text: theme.success, border: theme.success };
      case 'warning': return { bg: '#FFD70020', text: '#FFD700', border: '#FFD700' };
      case 'destructive': return { bg: `${theme.destructive}20`, text: theme.destructive, border: theme.destructive };
      case 'outline': return { bg: 'transparent', text: theme.foreground, border: theme.border };
      default: return { bg: theme.secondary, text: theme.secondaryForeground, border: theme.secondary };
    }
  };

  const { bg, text, border } = getColors();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: bg,
          borderColor: border,
          borderWidth: variant === 'outline' || variant === 'success' || variant === 'warning' || variant === 'destructive' ? 1 : 0,
          borderRadius: colors.radius,
        },
        style,
      ]}
    >
      {typeof children === 'string' ? (
        <Text variant="caption" weight="bold" style={{ color: text, letterSpacing: 0.5 }}>
          {children.toUpperCase()}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
