import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Typography';
import { useColors } from '@/hooks/useColors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

export default function LoginScreen() {
  const { login, isLoading } = useAuth();
  const theme = useColors();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Image
        source={require('@/assets/images/login-bg.jpg')}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      
      {/* Overlay gradient/darken */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(4, 11, 20, 0.85)' }]} />

      <View style={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
        <View style={styles.header}>
          <View style={[styles.iconContainer, { borderColor: theme.primary, shadowColor: theme.primary }]}>
            <Feather name="crosshair" size={40} color={theme.primary} />
          </View>
          <Text variant="h1" weight="bold" style={{ color: theme.foreground, textAlign: 'center', marginTop: 24, letterSpacing: -1 }}>
            AI Visibility Tracker
          </Text>
          <Text variant="body" muted style={{ textAlign: 'center', marginTop: 12, maxWidth: '80%' }}>
            Competitive radar for the AI era. Track how LLMs recommend your brand vs competitors.
          </Text>
        </View>

        <View style={styles.footer}>
          {isLoading ? (
            <ActivityIndicator size="large" color={theme.primary} />
          ) : (
            <Button
              title="LOG IN"
              onPress={login}
              size="lg"
              icon={<Feather name="log-in" size={20} color={theme.primaryForeground} />}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  header: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  footer: {
    width: '100%',
  },
});
