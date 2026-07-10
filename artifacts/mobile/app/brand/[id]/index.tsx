import React from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useColors } from '@/hooks/useColors';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useGetBrandDashboard, useRunAllBrandChecks, getGetBrandDashboardQueryKey, getListBrandRunsQueryKey, getListPromptsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

export default function BrandDashboardScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const brandId = parseInt(id, 10);
  const theme = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: dashboard, isLoading } = useGetBrandDashboard(brandId, {
    query: { enabled: !!brandId, queryKey: getGetBrandDashboardQueryKey(brandId) }
  });

  const runChecks = useRunAllBrandChecks();

  const handleRunChecks = () => {
    runChecks.mutate({ brandId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetBrandDashboardQueryKey(brandId) });
        queryClient.invalidateQueries({ queryKey: getListBrandRunsQueryKey(brandId) });
        queryClient.invalidateQueries({ queryKey: getListPromptsQueryKey(brandId) });
      }
    });
  };

  if (isLoading || !dashboard) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const mentionRate = dashboard.overallMentionRate ?? 0;
  const isGoodRate = mentionRate >= 50;

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <Card style={styles.heroCard}>
        <Text variant="label" muted>OVERALL VISIBILITY</Text>
        <View style={styles.rateContainer}>
          <Text variant="h1" weight="bold" style={{ color: isGoodRate ? theme.success : theme.warning, fontSize: 48 }}>
            {mentionRate.toFixed(1)}%
          </Text>
        </View>
        <ProgressBar progress={mentionRate} color={isGoodRate ? theme.success : theme.warning} height={6} />
        <View style={styles.heroFooter}>
          <Text variant="caption" muted>{dashboard.totalRuns} TOTAL SCANS</Text>
          {dashboard.brand.industry && (
            <Text variant="caption" muted>IND: {dashboard.brand.industry.toUpperCase()}</Text>
          )}
        </View>
        <Button
          title="RUN FULL SCAN"
          onPress={handleRunChecks}
          loading={runChecks.isPending}
          icon={<Feather name="zap" size={18} color={theme.primaryForeground} />}
          style={{ marginTop: 24 }}
        />
      </Card>

      <View style={styles.grid}>
        <TouchableOpacity 
          style={{ flex: 1 }} 
          activeOpacity={0.7}
          onPress={() => router.push(`/brand/${brandId}/prompts`)}
        >
          <Card style={styles.gridCard}>
            <Feather name="terminal" size={24} color={theme.primary} />
            <View>
              <Text variant="h3" weight="bold">{dashboard.promptStats.length}</Text>
              <Text variant="label" muted>PROMPTS</Text>
            </View>
          </Card>
        </TouchableOpacity>

        <TouchableOpacity 
          style={{ flex: 1 }} 
          activeOpacity={0.7}
          onPress={() => router.push(`/brand/${brandId}/competitors`)}
        >
          <Card style={styles.gridCard}>
            <Feather name="crosshair" size={24} color={theme.destructive} />
            <View>
              <Text variant="h3" weight="bold">{dashboard.competitorStats.length}</Text>
              <Text variant="label" muted>TARGETS</Text>
            </View>
          </Card>
        </TouchableOpacity>
      </View>

      {dashboard.competitorStats.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text variant="label" muted>COMPETITIVE RADAR</Text>
          </View>
          <Card>
            {dashboard.competitorStats.map((comp, idx) => (
              <View key={idx} style={[styles.compRow, idx > 0 && { borderTopWidth: 1, borderTopColor: theme.border }]}>
                <Text variant="body" weight="medium">{comp.name}</Text>
                <View style={styles.compRate}>
                  <Text variant="mono" style={{ color: theme.destructive }}>{comp.mentionRate.toFixed(1)}%</Text>
                </View>
              </View>
            ))}
          </Card>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text variant="label" muted>RECENT SCANS</Text>
          <TouchableOpacity onPress={() => router.push(`/brand/${brandId}/runs`)}>
            <Text variant="label" style={{ color: theme.primary }}>VIEW ALL</Text>
          </TouchableOpacity>
        </View>
        
        {dashboard.recentRuns.length === 0 ? (
          <Card style={{ alignItems: 'center', padding: 24 }}>
            <Feather name="moon" size={24} color={theme.mutedForeground} style={{ marginBottom: 8 }} />
            <Text variant="body" muted>No recent activity detected.</Text>
          </Card>
        ) : (
          <View style={styles.runsList}>
            {dashboard.recentRuns.slice(0, 3).map((run) => (
              <Card key={run.id} style={styles.runCard}>
                <View style={styles.runHeader}>
                  <View style={[styles.statusDot, { backgroundColor: run.brandMentioned ? theme.success : theme.destructive }]} />
                  <Text variant="mono" muted>{new Date(run.runAt).toLocaleDateString()}</Text>
                  <Text variant="mono" muted style={{ marginLeft: 'auto' }}>{run.aiModel}</Text>
                </View>
                <Text variant="body" numberOfLines={2} style={{ marginTop: 8 }}>
                  "{run.promptText}"
                </Text>
              </Card>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  heroCard: {
    padding: 24,
  },
  rateContainer: {
    marginVertical: 16,
  },
  heroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  grid: {
    flexDirection: 'row',
    gap: 16,
  },
  gridCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
  },
  section: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  compRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  compRate: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(255, 51, 102, 0.1)',
    borderRadius: 4,
  },
  runsList: {
    gap: 12,
  },
  runCard: {
    padding: 16,
  },
  runHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
