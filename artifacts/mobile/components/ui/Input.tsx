import React from 'react';
import { TextInput, TextInputProps, StyleSheet, View, Text } from 'react-native';
import { useColors } from '@/hooks/useColors';
import colors from '@/constants/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...props }: InputProps) {
  const theme = useColors();

  return (
    <View style={styles.container}>
      {label && (
        <Text style={[styles.label, { color: theme.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
          {label.toUpperCase()}
        </Text>
      )}
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.background,
            borderColor: error ? theme.destructive : theme.border,
            color: theme.foreground,
            borderRadius: colors.radius,
          },
          style,
        ]}
        placeholderTextColor={theme.mutedForeground}
        {...props}
      />
      {error && (
        <Text style={[styles.error, { color: theme.destructive, fontFamily: 'Inter_400Regular' }]}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    letterSpacing: 1,
  },
  input: {
    height: 48,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  error: {
    fontSize: 12,
  },
});
