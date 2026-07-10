import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useAuth } from '@/lib/auth';
import { Text } from '@/components/ui/Typography';
import { Button } from '@/components/ui/Button';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';
import { Card } from '@/components/ui/Card';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const theme = useColors();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Card style={styles.card}>
        <View style={styles.userInfo}>
          <View style={[styles.avatar, { backgroundColor: theme.secondary }]}>
            <Text variant="h2" weight="bold" style={{ color: theme.primary }}>
              {user?.email?.charAt(0).toUpperCase() || 'U'}
            </Text>
          </View>
          <View>
            <Text variant="h3" weight="bold">
              {user?.firstName && user?.lastName 
                ? `${user.firstName} ${user.lastName}` 
                : 'Analyst'}
            </Text>
            <Text variant="body" muted style={{ marginTop: 4 }}>
              {user?.email || 'No email provided'}
            </Text>
          </View>
        </View>
      </Card>

      <Button
        title="DISCONNECT"
        variant="destructive"
        icon={<Feather name="power" size={16} color={theme.destructiveForeground} />}
        onPress={logout}
        style={styles.logoutButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginTop: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButton: {
    marginTop: 32,
  },
});
