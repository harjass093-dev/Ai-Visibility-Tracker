import React, { useState } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { useColors } from '@/hooks/useColors';
import { useListCompetitors, useCreateCompetitor, useDeleteCompetitor, getListCompetitorsQueryKey, getGetBrandDashboardQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Feather } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';

export default function CompetitorsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const brandId = parseInt(id, 10);
  const theme = useColors();
  const queryClient = useQueryClient();

  const { data: competitors, isLoading } = useListCompetitors(brandId, {
    query: { enabled: !!brandId, queryKey: getListCompetitorsQueryKey(brandId) }
  });
  
  const createCompetitor = useCreateCompetitor();
  const deleteCompetitor = useDeleteCompetitor();

  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = () => {
    if (!newName.trim()) return;
    createCompetitor.mutate(
      { brandId, data: { name: newName } },
      {
        onSuccess: () => {
          setNewName('');
          setIsCreating(false);
          queryClient.invalidateQueries({ queryKey: getListCompetitorsQueryKey(brandId) });
          queryClient.invalidateQueries({ queryKey: getGetBrandDashboardQueryKey(brandId) });
        },
      }
    );
  };

  const handleDelete = (competitorId: number) => {
    deleteCompetitor.mutate({ competitorId }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListCompetitorsQueryKey(brandId) });
        queryClient.invalidateQueries({ queryKey: getGetBrandDashboardQueryKey(brandId) });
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

  const renderCompetitor = ({ item }: { item: any }) => (
    <Card style={styles.card}>
      <View style={styles.cardHeader}>
        <Feather name="crosshair" size={16} color={theme.destructive} />
        <Text variant="body" weight="medium" style={{ flex: 1, marginLeft: 12 }}>
          {item.name}
        </Text>
        <TouchableOpacity 
          onPress={() => handleDelete(item.id)}
          style={styles.deleteButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="trash-2" size={16} color={theme.mutedForeground} />
        </TouchableOpacity>
      </View>
    </Card>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {isCreating ? (
        <View style={styles.createForm}>
          <Card>
            <Text variant="h3" weight="bold" style={{ marginBottom: 16 }}>NEW COMPETITOR</Text>
            <Input
              label="Competitor Name"
              placeholder="e.g. GlobalCorp"
              value={newName}
              onChangeText={setNewName}
              style={{ marginBottom: 24 }}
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
                loading={createCompetitor.isPending}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        </View>
      ) : (
        <FlatList
          data={competitors || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderCompetitor}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              title="NO TARGETS"
              description="Add competitors to track their visibility against yours."
              icon="users"
              action={
                <Button 
                  title="ADD COMPETITOR" 
                  onPress={() => setIsCreating(true)} 
                  icon={<Feather name="plus" size={18} color={theme.primaryForeground} />}
                />
              }
            />
          }
        />
      )}

      {!isCreating && competitors && competitors.length > 0 && (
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
    marginBottom: 12,
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    padding: 4,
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
