import React from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { useColors } from '@/hooks/useColors';
import { useListPromptRuns, getListPromptRunsQueryKey } from '@workspace/api-client-react';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';

export default function PromptRunsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const promptId = parseInt(id, 10);
  const theme = useColors();

  const { data: runs, isLoading } = useListPromptRuns(promptId, {
    query: { enabled: !!promptId, queryKey: getListPromptRunsQueryKey(promptId) }
  });

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const renderRun = ({ item }: { item: any }) => (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.modelTag}>
          <Feather name="cpu" size={12} color={theme.mutedForeground} />
          <Text variant="mono" muted>{item.aiModel}</Text>
        </View>
        <Text variant="mono" muted>{new Date(item.runAt).toLocaleString()}</Text>
      </View>

      <View style={styles.resultsArea}>
        <View style={styles.resultItem}>
          <Text variant="label" muted>STATUS</Text>
          {item.brandMentioned ? (
            <Badge variant="success">MENTIONED</Badge>
          ) : (
            <Badge variant="destructive">MISSED</Badge>
          )}
        </View>

        {item.competitorsMentioned && item.competitorsMentioned.length > 0 && (
          <View style={styles.resultItem}>
            <Text variant="label" muted>COMPETITORS SEEN</Text>
            <Text variant="body" style={{ color: theme.destructive }}>
              {item.competitorsMentioned.join(', ')}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.rawResponse}>
        <Text variant="label" muted style={{ marginBottom: 8 }}>RAW RESPONSE EXTRACT</Text>
        <Text variant="body" style={{ color: theme.mutedForeground, fontStyle: 'italic' }}>
          {item.rawResponse}
        </Text>
      </View>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={runs || []}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderRun}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="NO RUNS"
            description="Run this prompt to see how AI models respond."
            icon="activity"
          />
        }
      />
    </View>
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
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
    paddingBottom: 12,
    marginBottom: 12,
  },
  modelTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resultsArea: {
    gap: 12,
    marginBottom: 16,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rawResponse: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
});
