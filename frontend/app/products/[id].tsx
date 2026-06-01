import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { Button, Loading } from '@/src/components';
import { useAuth } from '@/src/contexts/AuthContext';
import { apiService } from '@/src/services/api';
import { Product } from '@/src/types';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  useEffect(() => {
    loadProduct();
  }, [id]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const data = await apiService.getProductById(id as string);
      setProduct(data);
    } catch (error) {
      console.error('Error loading product:', error);
      Alert.alert('Erro', 'Produto não encontrado');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const openWhatsApp = () => {
    if (!product) return;
    const phone = '5521973636891';
    const message = `Olá! Gostaria de mais informações sobre o produto: ${product.nome}`;
    const url = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(message)}`;
    Linking.openURL(url);
  };

  if (loading || !product) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, '#032847']}
        style={styles.headerGradient}
      >
        <SafeAreaView edges={['top']} style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Image Gallery */}
        <View style={styles.imageContainer}>
          {product.imagens && product.imagens.length > 0 ? (
            <Image
              source={{ uri: product.imagens[selectedImageIndex] }}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.placeholderImage}>
              <MaterialIcons name="image" size={64} color={COLORS.darkGray} />
              <Text style={styles.placeholderText}>SEM IMAGEM</Text>
            </View>
          )}

          {/* Badges */}
          {(product.liquidacao || product.lancamento) && (
            <View style={styles.badgesContainer}>
              {product.liquidacao && (
                <LinearGradient
                  colors={['#FF6B6B', '#EE5A6F']}
                  style={styles.badge}
                >
                  <Text style={styles.badgeText}>LIQUIDAÇÃO</Text>
                </LinearGradient>
              )}
              {product.lancamento && (
                <View style={[styles.badge, styles.badgeNew]}>
                  <Text style={styles.badgeText}>NOVO</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* Product Info */}
        <View style={styles.content}>
          <Text style={styles.name}>{product.nome}</Text>

          {isAuthenticated && product.preco ? (
            <View style={styles.priceContainer}>
              <Text style={styles.priceLabel}>R$</Text>
              <Text style={styles.price}>
                {product.preco.toFixed(2).replace('.', ',')}
              </Text>
            </View>
          ) : (
            !isAuthenticated && (
              <View style={styles.loginPrompt}>
                <MaterialIcons name="lock" size={20} color={COLORS.textSecondary} />
                <Text style={styles.loginPromptText}>
                  Faça login para ver preços e informações comerciais
                </Text>
              </View>
            )
          )}

          {/* Info Cards */}
          {isAuthenticated && (
            <View style={styles.infoRow}>
              <View style={styles.infoCard}>
                <MaterialIcons name="inventory" size={24} color={COLORS.primary} />
                <Text style={styles.infoLabel}>Estoque</Text>
                <Text style={styles.infoValue}>
                  {product.estoque || 0} un.
                </Text>
              </View>
              <View style={styles.infoCard}>
                <MaterialIcons name="tag" size={24} color={COLORS.primary} />
                <Text style={styles.infoLabel}>Código</Text>
                <Text style={styles.infoValue}>{product.sku}</Text>
              </View>
            </View>
          )}

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descrição</Text>
            <Text style={styles.sectionText}>{product.descricao}</Text>
          </View>

          {/* Applications */}
          {product.aplicacoes && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Aplicações</Text>
              <Text style={styles.sectionText}>{product.aplicacoes}</Text>
            </View>
          )}

          {/* Specifications */}
          {product.especificacoes && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Especificações Técnicas</Text>
              <Text style={styles.sectionText}>{product.especificacoes}</Text>
            </View>
          )}

          {/* WhatsApp Button */}
          <TouchableOpacity style={styles.whatsappButton} onPress={openWhatsApp}>
            <LinearGradient
              colors={['#25D366', '#128C7E']}
              style={styles.whatsappGradient}
            >
              <FontAwesome5 name="whatsapp" size={24} color={COLORS.white} />
              <Text style={styles.whatsappText}>Consultar via WhatsApp</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  imageContainer: {
    width: '100%',
    height: 300,
    backgroundColor: COLORS.white,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.lightGray,
  },
  placeholderText: {
    color: COLORS.darkGray,
    fontSize: 14,
    fontWeight: '600',
    marginTop: LAYOUT.spacing.sm,
  },
  badgesContainer: {
    position: 'absolute',
    top: LAYOUT.spacing.md,
    left: LAYOUT.spacing.md,
    gap: LAYOUT.spacing.xs,
  },
  badge: {
    paddingHorizontal: LAYOUT.spacing.md,
    paddingVertical: LAYOUT.spacing.xs,
    borderRadius: LAYOUT.borderRadius.sm,
  },
  badgeNew: {
    backgroundColor: COLORS.secondary,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  content: {
    padding: LAYOUT.spacing.lg,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: LAYOUT.spacing.md,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: LAYOUT.spacing.lg,
  },
  priceLabel: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.secondary,
    marginRight: 4,
  },
  price: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  loginPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGray,
    padding: LAYOUT.spacing.md,
    borderRadius: LAYOUT.borderRadius.md,
    marginBottom: LAYOUT.spacing.lg,
    gap: LAYOUT.spacing.sm,
  },
  loginPromptText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  infoRow: {
    flexDirection: 'row',
    gap: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.lg,
  },
  infoCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: LAYOUT.spacing.md,
    borderRadius: LAYOUT.borderRadius.md,
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: LAYOUT.spacing.xs,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  section: {
    marginBottom: LAYOUT.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: LAYOUT.spacing.sm,
  },
  sectionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  whatsappButton: {
    borderRadius: LAYOUT.borderRadius.lg,
    overflow: 'hidden',
    marginTop: LAYOUT.spacing.md,
  },
  whatsappGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: LAYOUT.spacing.md,
    gap: LAYOUT.spacing.md,
  },
  whatsappText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
});