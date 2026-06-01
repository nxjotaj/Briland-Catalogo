import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '../constants';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  showPrice: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onPress, showPrice }) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.card}>
        {/* Image */}
        <View style={styles.imageContainer}>
          {product.imagens && product.imagens.length > 0 ? (
            <Image
              source={{ uri: product.imagens[0] }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.placeholderImage}>
              <Text style={styles.placeholderText}>SEM IMAGEM</Text>
            </View>
          )}
          
          {/* Badges */}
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
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.name} numberOfLines={2}>
            {product.nome}
          </Text>
          <Text style={styles.description} numberOfLines={2}>
            {product.descricao_curta}
          </Text>

          {showPrice && product.preco ? (
            <View style={styles.priceContainer}>
              <Text style={styles.priceLabel}>R$</Text>
              <Text style={styles.price}>
                {product.preco.toFixed(2).replace('.', ',')}
              </Text>
            </View>
          ) : (
            !showPrice && (
              <View style={styles.loginPrompt}>
                <Text style={styles.loginPromptText}>Faça login para ver preços</Text>
              </View>
            )
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '48%',
    marginBottom: LAYOUT.spacing.md,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.lg,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    width: '100%',
    height: 150,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    color: COLORS.darkGray,
    fontSize: 12,
    fontWeight: '600',
  },
  badgesContainer: {
    position: 'absolute',
    top: LAYOUT.spacing.sm,
    left: LAYOUT.spacing.sm,
    gap: LAYOUT.spacing.xs,
  },
  badge: {
    paddingHorizontal: LAYOUT.spacing.sm,
    paddingVertical: 4,
    borderRadius: LAYOUT.borderRadius.sm,
  },
  badgeNew: {
    backgroundColor: COLORS.secondary,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  content: {
    padding: LAYOUT.spacing.md,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: LAYOUT.spacing.xs,
  },
  description: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: LAYOUT.spacing.sm,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  priceLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.secondary,
    marginRight: 4,
  },
  price: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.secondary,
  },
  loginPrompt: {
    backgroundColor: COLORS.lightGray,
    paddingVertical: LAYOUT.spacing.xs,
    paddingHorizontal: LAYOUT.spacing.sm,
    borderRadius: LAYOUT.borderRadius.sm,
  },
  loginPromptText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});