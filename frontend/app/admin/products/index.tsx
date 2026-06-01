import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { Loading } from '@/src/components';
import { apiService } from '@/src/services/api';
import { Product, Category } from '@/src/types';
import { useAuth } from '@/src/contexts/AuthContext';
import { showAlert, showConfirm } from '@/src/utils/alert';

type TriFilter = 'all' | 'yes' | 'no';
type CompleteFilter = 'all' | 'complete' | 'incomplete';

function isProductComplete(product: Product): boolean {
  return Boolean(
    product.nome?.trim() &&
      product.sku?.trim() &&
      product.categoria_id &&
      product.preco != null &&
      product.descricao?.trim() &&
      product.imagens?.length > 0
  );
}

export default function AdminProductsScreen() {
  const { user, loading: authLoading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(true);

  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string | 'all'>('all');
  const [skuFilter, setSkuFilter] = useState('');
  const [photoFilter, setPhotoFilter] = useState<TriFilter>('all');
  const [descriptionFilter, setDescriptionFilter] = useState<TriFilter>('all');
  const [completeFilter, setCompleteFilter] = useState<CompleteFilter>('all');

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      router.replace('/home');
      return;
    }
    loadProducts();
  }, [authLoading, user]);

  const loadProducts = async () => {
    try {
      const [productData, categoryData] = await Promise.all([
        apiService.getProducts(),
        apiService.getCategories(),
      ]);
      setProducts(productData);
      setCategories(categoryData);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const skuQ = skuFilter.trim().toLowerCase();

    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.categoria_id !== categoryFilter) return false;

      if (skuQ && !p.sku.toLowerCase().includes(skuQ)) return false;

      if (q) {
        const haystack = [p.nome, p.descricao, p.descricao_curta, p.aplicacoes, p.especificacoes]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      const hasPhoto = (p.imagens?.length ?? 0) > 0;
      if (photoFilter === 'yes' && !hasPhoto) return false;
      if (photoFilter === 'no' && hasPhoto) return false;

      const hasDescription = Boolean(p.descricao?.trim() || p.descricao_curta?.trim());
      if (descriptionFilter === 'yes' && !hasDescription) return false;
      if (descriptionFilter === 'no' && hasDescription) return false;

      const complete = isProductComplete(p);
      if (completeFilter === 'complete' && !complete) return false;
      if (completeFilter === 'incomplete' && complete) return false;

      return true;
    });
  }, [
    products,
    searchText,
    skuFilter,
    categoryFilter,
    photoFilter,
    descriptionFilter,
    completeFilter,
  ]);

  const handleDelete = (product: Product) => {
    showConfirm(
      'Excluir Produto',
      `Tem certeza que deseja excluir "${product.nome}"?`,
      async () => {
        try {
          await apiService.deleteProduct(product.id);
          await loadProducts();
          showAlert('Sucesso', 'Produto excluído com sucesso');
        } catch {
          showAlert('Erro', 'Não foi possível excluir o produto');
        }
      },
      undefined,
      { confirmText: 'Excluir', destructive: true }
    );
  };

  const clearFilters = () => {
    setSearchText('');
    setSkuFilter('');
    setCategoryFilter('all');
    setPhotoFilter('all');
    setDescriptionFilter('all');
    setCompleteFilter('all');
  };

  if (authLoading || loading) return <Loading />;
  if (!user || user.role !== 'admin') return <Loading />;

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, '#032847']} style={styles.headerGradient}>
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Gerenciar Produtos</Text>
            <TouchableOpacity onPress={() => router.push('/admin/products/new')}>
              <MaterialIcons name="add" size={28} color={COLORS.secondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.headerSubtitle}>
            {filteredProducts.length} de {products.length} produto(s)
          </Text>
          <TouchableOpacity
            style={styles.toggleFilters}
            onPress={() => setShowFilters((v) => !v)}
          >
            <MaterialIcons name="filter-list" size={18} color={COLORS.primary} />
            <Text style={styles.toggleFiltersText}>
              {showFilters ? 'Ocultar filtros' : 'Mostrar filtros'}
            </Text>
          </TouchableOpacity>
        </SafeAreaView>
      </LinearGradient>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <TextInput
            style={styles.filterInput}
            placeholder="Buscar nome, descrição, aplicações..."
            placeholderTextColor={COLORS.textLight}
            value={searchText}
            onChangeText={setSearchText}
          />
          <TextInput
            style={styles.filterInput}
            placeholder="Filtrar por SKU"
            placeholderTextColor={COLORS.textLight}
            value={skuFilter}
            onChangeText={setSkuFilter}
            autoCapitalize="characters"
          />

          <Text style={styles.filterLabel}>Categoria</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
            <FilterChip
              label="Todas"
              active={categoryFilter === 'all'}
              onPress={() => setCategoryFilter('all')}
            />
            {categories.map((c) => (
              <FilterChip
                key={c.id}
                label={c.nome}
                active={categoryFilter === c.id}
                onPress={() => setCategoryFilter(c.id)}
              />
            ))}
          </ScrollView>

          <Text style={styles.filterLabel}>Foto</Text>
          <View style={styles.chipRowWrap}>
            <FilterChip label="Todas" active={photoFilter === 'all'} onPress={() => setPhotoFilter('all')} />
            <FilterChip label="Com foto" active={photoFilter === 'yes'} onPress={() => setPhotoFilter('yes')} />
            <FilterChip label="Sem foto" active={photoFilter === 'no'} onPress={() => setPhotoFilter('no')} />
          </View>

          <Text style={styles.filterLabel}>Descrição</Text>
          <View style={styles.chipRowWrap}>
            <FilterChip
              label="Todas"
              active={descriptionFilter === 'all'}
              onPress={() => setDescriptionFilter('all')}
            />
            <FilterChip
              label="Com descrição"
              active={descriptionFilter === 'yes'}
              onPress={() => setDescriptionFilter('yes')}
            />
            <FilterChip
              label="Sem descrição"
              active={descriptionFilter === 'no'}
              onPress={() => setDescriptionFilter('no')}
            />
          </View>

          <Text style={styles.filterLabel}>Cadastro</Text>
          <View style={styles.chipRowWrap}>
            <FilterChip
              label="Todos"
              active={completeFilter === 'all'}
              onPress={() => setCompleteFilter('all')}
            />
            <FilterChip
              label="Completo"
              active={completeFilter === 'complete'}
              onPress={() => setCompleteFilter('complete')}
            />
            <FilterChip
              label="Incompleto"
              active={completeFilter === 'incomplete'}
              onPress={() => setCompleteFilter('incomplete')}
            />
          </View>

          <TouchableOpacity style={styles.clearFiltersBtn} onPress={clearFilters}>
            <Text style={styles.clearFiltersText}>Limpar filtros</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadProducts();
            }}
          />
        }
        renderItem={({ item }) => (
          <View style={styles.productCard}>
            <View style={styles.imageContainer}>
              {item.imagens && item.imagens.length > 0 ? (
                <Image source={{ uri: item.imagens[0] }} style={styles.image} />
              ) : (
                <View style={styles.placeholder}>
                  <MaterialIcons name="image" size={32} color={COLORS.darkGray} />
                </View>
              )}
            </View>

            <View style={styles.productInfo}>
              <Text style={styles.productName} numberOfLines={2}>
                {item.nome}
              </Text>
              <Text style={styles.productSku}>SKU: {item.sku}</Text>
              <Text style={styles.productPrice}>
                R$ {item.preco?.toFixed(2).replace('.', ',') || '0,00'}
              </Text>
              <View style={styles.badges}>
                {!isProductComplete(item) && (
                  <View style={[styles.badge, { backgroundColor: COLORS.warning }]}>
                    <Text style={styles.badgeText}>INCOMPLETO</Text>
                  </View>
                )}
                {item.destaque && (
                  <View style={[styles.badge, { backgroundColor: COLORS.secondary }]}>
                    <Text style={[styles.badgeText, { color: COLORS.primary }]}>DESTAQUE</Text>
                  </View>
                )}
                {item.liquidacao && (
                  <View style={[styles.badge, { backgroundColor: COLORS.error }]}>
                    <Text style={styles.badgeText}>LIQUIDAÇÃO</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => router.push(`/admin/products/${item.id}`)}
              >
                <MaterialIcons name="edit" size={20} color={COLORS.white} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDelete(item)}
              >
                <MaterialIcons name="delete" size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="inventory-2" size={64} color={COLORS.textLight} />
            <Text style={styles.emptyText}>
              {products.length === 0
                ? 'Nenhum produto cadastrado'
                : 'Nenhum produto corresponde aos filtros'}
            </Text>
            {products.length === 0 ? (
              <TouchableOpacity
                style={styles.addFirstButton}
                onPress={() => router.push('/admin/products/new')}
              >
                <Text style={styles.addFirstButtonText}>Adicionar Primeiro Produto</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.addFirstButton} onPress={clearFilters}>
                <Text style={styles.addFirstButtonText}>Limpar filtros</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />
    </View>
  );
}

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.filterChip, active && styles.filterChipActive]}
      onPress={onPress}
    >
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerGradient: { paddingBottom: LAYOUT.spacing.sm },
  header: { paddingHorizontal: LAYOUT.spacing.lg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: LAYOUT.spacing.sm,
  },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  headerSubtitle: { fontSize: 13, color: COLORS.white, opacity: 0.8 },
  toggleFilters: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: LAYOUT.spacing.md,
    paddingVertical: 6,
    borderRadius: LAYOUT.borderRadius.full,
    gap: 6,
    marginTop: LAYOUT.spacing.sm,
    marginBottom: LAYOUT.spacing.sm,
  },
  toggleFiltersText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  filtersPanel: {
    backgroundColor: COLORS.white,
    padding: LAYOUT.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  filterInput: {
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    borderRadius: LAYOUT.borderRadius.md,
    paddingHorizontal: LAYOUT.spacing.md,
    paddingVertical: LAYOUT.spacing.sm,
    marginBottom: LAYOUT.spacing.sm,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: LAYOUT.spacing.xs,
    marginTop: LAYOUT.spacing.xs,
  },
  chipRow: { marginBottom: LAYOUT.spacing.sm },
  chipRowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: LAYOUT.spacing.xs, marginBottom: LAYOUT.spacing.sm },
  filterChip: {
    paddingHorizontal: LAYOUT.spacing.md,
    paddingVertical: 6,
    borderRadius: LAYOUT.borderRadius.full,
    backgroundColor: COLORS.lightGray,
    marginRight: LAYOUT.spacing.xs,
  },
  filterChipActive: { backgroundColor: COLORS.primary },
  filterChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  filterChipTextActive: { color: COLORS.white },
  clearFiltersBtn: { alignSelf: 'flex-start', paddingVertical: LAYOUT.spacing.xs },
  clearFiltersText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  listContent: { padding: LAYOUT.spacing.lg },
  productCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.lg,
    padding: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.md,
    elevation: 2,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  imageContainer: {
    width: 80,
    height: 80,
    borderRadius: LAYOUT.borderRadius.md,
    overflow: 'hidden',
    marginRight: LAYOUT.spacing.md,
  },
  image: { width: '100%', height: '100%' },
  placeholder: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productInfo: { flex: 1, justifyContent: 'space-between' },
  productName: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  productSku: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
  productPrice: { fontSize: 16, fontWeight: '700', color: COLORS.secondary, marginBottom: 4 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  badgeText: { fontSize: 9, fontWeight: '700', color: COLORS.white },
  actions: { justifyContent: 'space-between', marginLeft: LAYOUT.spacing.sm },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: { backgroundColor: COLORS.info },
  deleteButton: { backgroundColor: COLORS.error },
  emptyContainer: { alignItems: 'center', paddingVertical: LAYOUT.spacing.xxl },
  emptyText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.lg,
    textAlign: 'center',
  },
  addFirstButton: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: LAYOUT.spacing.lg,
    paddingVertical: LAYOUT.spacing.md,
    borderRadius: LAYOUT.borderRadius.md,
  },
  addFirstButtonText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
});
