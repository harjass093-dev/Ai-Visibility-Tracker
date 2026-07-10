import React, { useState } from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Text } from '@/components/ui/Typography';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { useColors } from '@/hooks/useColors';
import { useListBrands, useCreateBrand, useDeleteBrand, getListBrandsQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function BrandsListScreen() {
  const theme = useColors();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: brands, isLoading } = useListBrands();
  const createBrand = useCreateBrand();
  const deleteBrand = useDeleteBrand();

  const [isCreating, setIsCreating] = useState(false);
  const [newBrandName, setNewBrandName] = useState('');
  const [newBrandIndustry, setNewBrandIndustry] = useState('');

  const handleCreate = () => {
    if (!newBrandName.trim()) return;
    createBrand.mutate(
      { data: { name: newBrandName, industry: newBrandIndustry || undefined } },
      {
        onSuccess: () => {
          setNewBrandName('');
          setNewBrandIndustry('');
          setIsCreating(false);
          queryClient.invalidateQueries({ queryKey: getListBrandsQueryKey() });
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteBrand.mutate({ brandId: id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBrandsQueryKey() });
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

  const renderBrand = ({ item }: { item: any }) => (
    <TouchableOpacity 
      activeOpacity={0.7} 
      onPress={() => router.push(`/brand/${item.id}`)}
      style={styles.cardContainer}
    >
      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text variant="h3" weight="bold">{item.name}</Text>
            {item.industry && (
              <Text variant="label" muted style={{ marginTop: 4 }}>
                {item.industry.toUpperCase()}
              </Text>
            )}
          </View>
          <TouchableOpacity 
            onPress={() => handleDelete(item.id)}
            style={styles.deleteButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Feather name="trash-2" size={18} color={theme.mutedForeground} />
          </TouchableOpacity>
        </View>
        <View style={styles.cardFooter}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Feather name="activity" size={14} color={theme.primary} />
            <Text variant="label" style={{ color: theme.primary }}>ACTIVE RADAR</Text>
          </View>
          <Feather name="chevron-right" size={20} color={theme.mutedForeground} />
        </View>
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {isCreating ? (
        <View style={styles.createForm}>
          <Card>
            <Text variant="h3" weight="bold" style={{ marginBottom: 16 }}>NEW TARGET</Text>
            <Input
              label="Brand Name"
              placeholder="e.g. Acme Corp"
              value={newBrandName}
              onChangeText={setNewBrandName}
              style={{ marginBottom: 12 }}
            />
            <Input
              label="Industry (Optional)"
              placeholder="e.g. SaaS, Fintech"
              value={newBrandIndustry}
              onChangeText={setNewBrandIndustry}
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
                title="INITIALIZE" 
                onPress={handleCreate}
                loading={createBrand.isPending}
                style={{ flex: 1 }}
              />
            </View>
          </Card>
        </View>
      ) : (
        <FlatList
          data={brands || []}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderBrand}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <EmptyState
              title="NO TARGETS FOUND"
              description="Initialize a brand to begin tracking AI visibility."
              icon="crosshair"
              action={
                <Button 
                  title="ADD TARGET" 
                  onPress={() => setIsCreating(true)} 
                  icon={<Feather name="plus" size={18} color={theme.primaryForeground} />}
                />
              }
            />
          }
        />
      )}

      {!isCreating && brands && brands.length > 0 && (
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
  cardContainer: {
    marginBottom: 16,
  },
  card: {
    gap: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  deleteButton: {
    padding: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
    paddingTop: 12,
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
    bottom: 100,
    right: 24,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    paddingHorizontal: 0, // override default button padding
  },
});
