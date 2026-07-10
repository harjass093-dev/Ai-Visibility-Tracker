import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Typography';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: keyof typeof Feather.glyphMap;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, icon = 'inbox', action }: EmptyStateProps) {
  const theme = useColors();

  return (
    <View style={styles.container}>
      <View style={[styles.iconContainer, { backgroundColor: theme.secondary }]}>
        <Feather name={icon} size={32} color={theme.primary} />
      </View>
      <Text variant="h3" weight="bold" style={{ marginTop: 16, marginBottom: 8, textAlign: 'center' }}>
        {title}
      </Text>
      {description && (
        <Text variant="body" muted style={{ textAlign: 'center', marginBottom: 24, maxWidth: '80%' }}>
          {description}
        </Text>
      )}
      {action && action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    minHeight: 300,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
