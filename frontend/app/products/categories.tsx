import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { CategoryCard, Loading } from '@/src/components';
import { apiService } from '@/src/services/api';
import { Category } from '@/src/types';

export default function CategoriesScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const [allCategories, products] = await Promise.all([
        apiService.getCategories(),
        apiService.getProducts(),
      ]);
      const categoryIdsWithProducts = new Set(
        products.map((p) => p.categoria_id).filter(Boolean)
      );
      const data = allCategories.filter((c) => categoryIdsWithProducts.has(c.id));
      setCategories(data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Não foi possível carregar as categorias';
      setLoadError(message);
      console.warn('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, '#032847']}
        style={styles.headerGradient}
      >
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Nossas Linhas</Text>
            <View style={{ width: 24 }} />
          </View>
          <Text style={styles.headerSubtitle}>Produtos por categoria</Text>
        </SafeAreaView>
      </LinearGradient>

      {loadError ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{loadError}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadCategories}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          !loading && !loadError ? (
            <Text style={styles.emptyText}>
              Nenhuma linha com produtos cadastrados no momento.
            </Text>
          ) : null
        }
        renderItem={({ item }) => (
          <CategoryCard
            category={item}
            onPress={() => {
              router.push({
                pathname: '/products/search',
                params: { categoryId: item.id, categoryName: item.nome },
              });
            }}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerGradient: {
    paddingBottom: LAYOUT.spacing.lg,
  },
  header: {
    paddingHorizontal: LAYOUT.spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: LAYOUT.spacing.sm,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
  },
  listContent: {
    padding: LAYOUT.spacing.lg,
  },
  errorBox: {
    margin: LAYOUT.spacing.lg,
    padding: LAYOUT.spacing.md,
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.md,
  },
  errorText: {
    color: COLORS.error,
    marginBottom: LAYOUT.spacing.sm,
  },
  retryButton: {
    alignSelf: 'flex-start',
    paddingVertical: LAYOUT.spacing.sm,
    paddingHorizontal: LAYOUT.spacing.md,
    backgroundColor: COLORS.primary,
    borderRadius: LAYOUT.borderRadius.sm,
  },
  retryText: {
    color: COLORS.white,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    marginTop: LAYOUT.spacing.xl,
  },
});