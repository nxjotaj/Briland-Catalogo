import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { useAuth } from '@/src/contexts/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();

  if (user?.role !== 'admin') {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safeArea}>
          <Text style={styles.errorText}>Acesso negado</Text>
        </SafeAreaView>
      </View>
    );
  }

  const adminCards = [
    {
      title: 'Gerenciar Produtos',
      icon: 'inventory',
      color: '#2196F3',
      onPress: () => {},
    },
    {
      title: 'Categorias',
      icon: 'category',
      color: '#9C27B0',
      onPress: () => {},
    },
    {
      title: 'Usuários Pendentes',
      icon: 'people',
      color: '#FF9800',
      badge: '3',
      onPress: () => {},
    },
    {
      title: 'Mensagens',
      icon: 'message',
      color: '#4CAF50',
      onPress: () => {},
    },
  ];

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
            <Text style={styles.headerTitle}>Painel Admin</Text>
            <View style={{ width: 24 }} />
          </View>
          <Text style={styles.headerSubtitle}>Bem-vindo, {user?.nome}</Text>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>150</Text>
            <Text style={styles.statLabel}>Produtos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>45</Text>
            <Text style={styles.statLabel}>Usuários</Text>
          </View>
        </View>

        {/* Admin Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ações Rápidas</Text>
          {adminCards.map((card, index) => (
            <TouchableOpacity
              key={index}
              style={styles.adminCard}
              onPress={card.onPress}
              activeOpacity={0.9}
            >
              <View style={[styles.iconContainer, { backgroundColor: card.color }]}>
                <MaterialIcons name={card.icon as any} size={28} color={COLORS.white} />
              </View>
              <Text style={styles.cardTitle}>{card.title}</Text>
              {card.badge && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{card.badge}</Text>
                </View>
              )}
              <MaterialIcons name="chevron-right" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.comingSoon}>
          <MaterialIcons name="construction" size={48} color={COLORS.textLight} />
          <Text style={styles.comingSoonText}>
            Funcionalidades completas em desenvolvimento
          </Text>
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
  safeArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 18,
    color: COLORS.error,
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: LAYOUT.spacing.lg,
  },
  statsRow: {
    flexDirection: 'row',
    gap: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: LAYOUT.spacing.lg,
    borderRadius: LAYOUT.borderRadius.lg,
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: LAYOUT.spacing.xs,
  },
  statLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  section: {
    marginBottom: LAYOUT.spacing.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: LAYOUT.spacing.md,
  },
  adminCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: LAYOUT.spacing.md,
    borderRadius: LAYOUT.borderRadius.lg,
    marginBottom: LAYOUT.spacing.sm,
    elevation: 2,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: LAYOUT.spacing.md,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  badge: {
    backgroundColor: COLORS.error,
    paddingHorizontal: LAYOUT.spacing.sm,
    paddingVertical: 4,
    borderRadius: LAYOUT.borderRadius.full,
    marginRight: LAYOUT.spacing.sm,
  },
  badgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  comingSoon: {
    alignItems: 'center',
    padding: LAYOUT.spacing.xl,
  },
  comingSoonText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: LAYOUT.spacing.md,
    textAlign: 'center',
  },
});
