import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { Loading } from '@/src/components';
import { apiService } from '@/src/services/api';
import { Product } from '@/src/types';
import { useAuth } from '@/src/contexts/AuthContext';

export default function AdminProductsScreen() {
  const { user, loading: authLoading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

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
      const data = await apiService.getProducts();
      setProducts(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDelete = (product: Product) => {
    Alert.alert(
      'Excluir Produto',
      `Tem certeza que deseja excluir "${product.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteProduct(product.id);
              await loadProducts();
              Alert.alert('Sucesso', 'Produto excluído com sucesso');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir o produto');
            }
          },
        },
      ]
    );
  };

  if (authLoading) {
    return <Loading />;
  }

  if (!user || user.role !== 'admin') {
    return <Loading />;
  }

  if (loading) return <Loading />;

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
            {products.length} {products.length === 1 ? 'produto' : 'produtos'} cadastrados
          </Text>
        </SafeAreaView>
      </LinearGradient>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadProducts(); }} />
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
              <Text style={styles.productName} numberOfLines={2}>{item.nome}</Text>
              <Text style={styles.productSku}>SKU: {item.sku}</Text>
              <Text style={styles.productPrice}>
                R$ {item.preco?.toFixed(2).replace('.', ',') || '0,00'}
              </Text>
              <View style={styles.badges}>
                {item.destaque && <View style={[styles.badge, { backgroundColor: COLORS.secondary }]}><Text style={styles.badgeText}>DESTAQUE</Text></View>}
                {item.liquidacao && <View style={[styles.badge, { backgroundColor: COLORS.error }]}><Text style={styles.badgeText}>LIQUIDAÇÃO</Text></View>}
                {item.lancamento && <View style={[styles.badge, { backgroundColor: COLORS.success }]}><Text style={styles.badgeText}>NOVO</Text></View>}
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
            <Text style={styles.emptyText}>Nenhum produto cadastrado</Text>
            <TouchableOpacity
              style={styles.addFirstButton}
              onPress={() => router.push('/admin/products/new')}
            >
              <Text style={styles.addFirstButtonText}>Adicionar Primeiro Produto</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerGradient: { paddingBottom: LAYOUT.spacing.md },
  header: { paddingHorizontal: LAYOUT.spacing.lg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: LAYOUT.spacing.sm },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  headerSubtitle: { fontSize: 13, color: COLORS.white, opacity: 0.8 },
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
  imageContainer: { width: 80, height: 80, borderRadius: LAYOUT.borderRadius.md, overflow: 'hidden', marginRight: LAYOUT.spacing.md },
  image: { width: '100%', height: '100%' },
  placeholder: { width: '100%', height: '100%', backgroundColor: COLORS.lightGray, alignItems: 'center', justifyContent: 'center' },
  productInfo: { flex: 1, justifyContent: 'space-between' },
  productName: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  productSku: { fontSize: 11, color: COLORS.textSecondary, marginBottom: 2 },
  productPrice: { fontSize: 16, fontWeight: '700', color: COLORS.secondary, marginBottom: 4 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  badgeText: { fontSize: 9, fontWeight: '700', color: COLORS.white },
  actions: { justifyContent: 'space-between', marginLeft: LAYOUT.spacing.sm },
  actionButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  editButton: { backgroundColor: COLORS.info },
  deleteButton: { backgroundColor: COLORS.error },
  emptyContainer: { alignItems: 'center', paddingVertical: LAYOUT.spacing.xxl },
  emptyText: { fontSize: 16, color: COLORS.textSecondary, marginTop: LAYOUT.spacing.md, marginBottom: LAYOUT.spacing.lg },
  addFirstButton: { backgroundColor: COLORS.secondary, paddingHorizontal: LAYOUT.spacing.lg, paddingVertical: LAYOUT.spacing.md, borderRadius: LAYOUT.borderRadius.md },
  addFirstButtonText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
});
