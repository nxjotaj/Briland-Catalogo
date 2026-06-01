import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { ProductCard, Loading } from '@/src/components';
import { useAuth } from '@/src/contexts/AuthContext';
import { apiService } from '@/src/services/api';
import { Product } from '@/src/types';

export default function ClearanceScreen() {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClearanceProducts();
  }, []);

  const loadClearanceProducts = async () => {
    try {
      setLoading(true);
      const data = await apiService.getProducts();
      // Filter only clearance products
      const clearanceProducts = data.filter((p) => p.liquidacao);
      setProducts(clearanceProducts);
    } catch (error) {
      console.error('Error loading clearance products:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#DC2626', '#EF4444']} style={styles.headerGradient}>
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Liquidação</Text>
            <View style={{ width: 24 }} />
          </View>
          <View style={styles.promoContainer}>
            <MaterialIcons name="local-offer" size={32} color={COLORS.white} />
            <Text style={styles.promoText}>Aproveite as ofertas!</Text>
          </View>
        </SafeAreaView>
      </LinearGradient>

      <FlatList
        data={products}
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
            <MaterialIcons name="local-offer" size={64} color={COLORS.textLight} />
            <Text style={styles.emptyText}>Nenhum produto em liquidação no momento</Text>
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
    paddingBottom: LAYOUT.spacing.lg,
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
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
  },
  promoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: LAYOUT.spacing.sm,
  },
  promoText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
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
    textAlign: 'center',
  },
});