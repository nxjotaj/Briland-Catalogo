import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { ProductCard, Loading } from '@/src/components';
import { useAuth } from '@/src/contexts/AuthContext';
import { apiService } from '@/src/services/api';
import { Product } from '@/src/types';

export default function SearchProductsScreen() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState<string | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [searchQuery, selectedFilter, products]);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const data = await apiService.getProducts();
      setProducts(data);
      setFilteredProducts(data);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];

    if (searchQuery) {
      filtered = filtered.filter((p) =>
        p.nome.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedFilter === 'destaque') {
      filtered = filtered.filter((p) => p.destaque);
    } else if (selectedFilter === 'lancamento') {
      filtered = filtered.filter((p) => p.lancamento);
    } else if (selectedFilter === 'liquidacao') {
      filtered = filtered.filter((p) => p.liquidacao);
    }

    setFilteredProducts(filtered);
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
            <Text style={styles.headerTitle}>Pesquisar Produtos</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.searchContainer}>
            <MaterialIcons name="search" size={24} color={COLORS.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar produtos..."
              placeholderTextColor={COLORS.textLight}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <MaterialIcons name="close" size={20} color={COLORS.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          {/* Filters */}
          <View style={styles.filters}>
            <TouchableOpacity
              style={[
                styles.filterChip,
                !selectedFilter && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter(null)}
            >
              <Text
                style={[
                  styles.filterText,
                  !selectedFilter && styles.filterTextActive,
                ]}
              >
                Todos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedFilter === 'destaque' && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter('destaque')}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === 'destaque' && styles.filterTextActive,
                ]}
              >
                Destaques
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedFilter === 'lancamento' && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter('lancamento')}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === 'lancamento' && styles.filterTextActive,
                ]}
              >
                Lançamentos
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterChip,
                selectedFilter === 'liquidacao' && styles.filterChipActive,
              ]}
              onPress={() => setSelectedFilter('liquidacao')}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === 'liquidacao' && styles.filterTextActive,
                ]}
              >
                Liquidação
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={() => router.push(`/products/${item.id}`)}
            showPrice={isAuthenticated}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="search-off" size={64} color={COLORS.textLight} />
            <Text style={styles.emptyText}>Nenhum produto encontrado</Text>
          </View>
        }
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
    paddingBottom: LAYOUT.spacing.md,
  },
  header: {
    paddingHorizontal: LAYOUT.spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: LAYOUT.spacing.md,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.md,
    paddingHorizontal: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.md,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.textPrimary,
    marginLeft: LAYOUT.spacing.sm,
  },
  filters: {
    flexDirection: 'row',
    gap: LAYOUT.spacing.sm,
  },
  filterChip: {
    paddingHorizontal: LAYOUT.spacing.md,
    paddingVertical: LAYOUT.spacing.xs,
    borderRadius: LAYOUT.borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  filterChipActive: {
    backgroundColor: COLORS.secondary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.white,
  },
  filterTextActive: {
    color: COLORS.primary,
  },
  listContent: {
    padding: LAYOUT.spacing.lg,
  },
  row: {
    justifyContent: 'space-between',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: LAYOUT.spacing.xxl,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: LAYOUT.spacing.md,
  },
});