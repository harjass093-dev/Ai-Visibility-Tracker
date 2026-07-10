import React, { useState } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useColors } from '@/hooks/useColors';
import { useListPrompts, useCreatePrompt, useDeletePrompt, useRunPromptCheck, getListPromptsQueryKey, getGetBrandDashboardQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function PromptsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const brandId = parseInt(id, 10);
  const theme = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: prompts, isLoading } = useListPrompts(brandId, {
    query: { enabled: !!brandId, queryKey: getListPromptsQueryKey(brandId) }
  });
  
  const createPrompt = useCreatePrompt();
  const deletePrompt = useDeletePrompt();
  const runPrompt = useRunPromptCheck();

  const [isCreating, setIsCreating] = useState(false);
  const [newPromptText, setNewPromptText] = useState('');
  const [runningPromptId, setRunningPromptId] = useState<number | null>(null);

  const handleCreate = () => {
    if (!newPromptText.trim()) return;
    createPrompt.mutate(
      { brandId, data: { promptText: newPromptText } },
      {
        onSuccess: () => {
          setNewPromptText('');
          setIsCreating(false);
          queryClient.invalidateQueries({ queryKey: getListPromptsQueryKey(brandId) });
          queryClient.invalidateQueries({ queryKey: getGetBrandDashboardQueryKey(brandId) });
        },
      }
    );
  };

  const handleDelete = (promptId: number) => {
    deletePrompt.mutate({ promptId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPromptsQueryKey(brandId) });
        queryClient.invalidateQueries({ queryKey: getGetBrandDashboardQueryKey(brandId) });
      }
    });
  };

  const handleRun = (promptId: number) => {
    setRunningPromptId(promptId);
    runPrompt.mutate({ promptId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPromptsQueryKey(brandId) });
        queryClient.invalidateQueries({ queryKey: getGetBrandDashboardQueryKey(brandId) });
      },
      onSettled: () => {
        setRunningPromptId(null);
      }
    });
  };

  if (isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  const renderPrompt = ({ item }: { item: any }) => {
    const mentionRate = item.mentionRate ?? 0;
    const isGoodRate = mentionRate >= 50;
    const isRunning = runningPromptId === item.id;

    return (
      <Card style={styles.card}>
        <TouchableOpacity 
          style={styles.cardHeader} 
          activeOpacity={0.7}
          onPress={() => router.push(`/prompt/${item.id}`)}
        >
          <Text variant="body" weight="medium" style={{ flex: 1 }}>
            "{item.promptText}"
          </Text>
          <TouchableOpacity 
            onPress={() => handleDelete(item.id)}
            style={styles.deleteButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Feather name="trash-2" size={16} color={theme.mutedForeground} />
          </TouchableOpacity>
        </TouchableOpacity>
        
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text variant="label" muted>RATE</Text>
            <Text variant="mono" style={{ color: item.totalRuns > 0 ? (isGoodRate ? theme.success : theme.warning) : theme.mutedForeground }}>
              {item.totalRuns > 0 ? `${mentionRate.toFixed(1)}%` : '---'}
            </Text>
          </View>
          <View style={styles.statBox}>
            <Text variant="label" muted>RUNS</Text>
            <Text variant="mono">{item.totalRuns}</Text>
          </View>
          <View style={[styles.statBox, { alignItems: 'flex-end', flex: 1 }]}>
            <Button 
              title="SCAN" 
              size="sm" 
              variant="secondary"
              icon={<Feather name="zap" size={14} color={theme.secondaryForeground} />}
              onPress={() => handleRun(item.id)}
              loading={isRunning}
            />
          </View>
        </View>
        {item.totalRuns > 0 && (
          <ProgressBar progress={mentionRate} color={isGoodRate ? theme.success : theme.warning} height={2} />
        )}
      </Card>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {isCreating ? (
        <View style={styles.createForm}>
          <Card>
            <Text variant="h3" weight="bold" style={{ marginBottom: 16 }}>NEW PROMPT</Text>
            <Input
              label="Prompt Text"
              placeholder="What are the best tools for..."
              value={newPromptText}
              onChangeText={setNewPromptText}
              multiline
              style={{ marginBottom: 24, height: 80, textAlignVertical: 'top', paddingTop: 12 }}
            />
            <View style={styles.formActions}>
              <Button 
                title="CANCEL" 
                variant="ghost" 
                onPress={() => setIsCreating(false)} 
                style={{ flex: 1 }}
              />
              <Button 
                title="SAVE" 
                onPress={handleCreate}
                loading={createPrompt.isPending}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        </View>
      ) : (
        <FlatList
          data={prompts || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderPrompt}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              title="NO PROMPTS"
              description="Add prompts to see how often AI models recommend your brand."
              icon="terminal"
              action={
                <Button 
                  title="ADD PROMPT" 
                  onPress={() => setIsCreating(true)} 
                  icon={<Feather name="plus" size={18} color={theme.primaryForeground} />}
                />
              }
            />
          }
        />
      )}

      {!isCreating && prompts && prompts.length > 0 && (
        <View style={styles.fabContainer}>
          <Button
            onPress={() => setIsCreating(true)}
            icon={<Feather name="plus" size={24} color={theme.primaryForeground} />}
            style={styles.fab}
          />
        </View>
      )}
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
    paddingBottom: 100,
  },
  card: {
    marginBottom: 16,
    gap: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
  },
  deleteButton: {
    padding: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  statBox: {
    gap: 4,
  },
  createForm: {
    padding: 16,
  },
  formActions: {
    flexDirection: 'row',
    gap: 12,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    paddingHorizontal: 0,
  },
});
