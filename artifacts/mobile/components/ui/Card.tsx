import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useColors } from '@/hooks/useColors';
import colors from '@/constants/colors';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'outline' | 'filled';
}

export function Card({ children, style, variant = 'default' }: CardProps) {
  const theme = useColors();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: variant === 'outline' ? 'transparent' : (variant === 'filled' ? theme.secondary : theme.card),
          borderColor: theme.border,
          borderWidth: variant === 'outline' ? 1 : (variant === 'filled' ? 0 : 1),
          borderRadius: colors.radius,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    overflow: 'hidden',
  },
});
