import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Redirect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { useAuth } from '@/src/contexts/AuthContext';
import { apiService } from '@/src/services/api';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    pendingUsers: 0,
    totalUsers: 0,
  });
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      router.replace('/home');
      return;
    }
    loadStats();
  }, [authLoading, user]);

  const loadStats = async () => {
    try {
      const [products, categories, users] = await Promise.all([
        apiService.getProducts(),
        apiService.getCategories(),
        apiService.getUsers(),
      ]);
      setStats({
        products: products.length,
        categories: categories.length,
        pendingUsers: users.filter(u => u.status === 'pending').length,
        totalUsers: users.length,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setRefreshing(false);
    }
  };

  // Wait for auth to load before deciding redirect
  if (authLoading) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  // Show loading while redirecting non-admin users
  if (!user || user.role !== 'admin') {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text>Redirecionando...</Text>
      </View>
    );
  }

  const adminCards = [
    {
      title: 'Gerenciar Produtos',
      subtitle: `${stats.products} produtos cadastrados`,
      icon: 'inventory' as const,
      color: '#2196F3',
      route: '/admin/products',
    },
    {
      title: 'Categorias',
      subtitle: `${stats.categories} categorias`,
      icon: 'category' as const,
      color: '#9C27B0',
      route: '/admin/categories',
    },
    {
      title: 'Usuários',
      subtitle: `${stats.totalUsers} usuários cadastrados`,
      icon: 'people' as const,
      color: '#FF9800',
      badge: stats.pendingUsers > 0 ? String(stats.pendingUsers) : undefined,
      route: '/admin/users',
    },
  ];

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, '#032847']} style={styles.headerGradient}>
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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadStats(); }} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <MaterialIcons name="inventory-2" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{stats.products}</Text>
            <Text style={styles.statLabel}>Produtos</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialIcons name="category" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{stats.categories}</Text>
            <Text style={styles.statLabel}>Categorias</Text>
          </View>
          <View style={styles.statCard}>
            <MaterialIcons name="people" size={24} color={COLORS.primary} />
            <Text style={styles.statValue}>{stats.totalUsers}</Text>
            <Text style={styles.statLabel}>Usuários</Text>
          </View>
        </View>

        {/* Pending Alert */}
        {stats.pendingUsers > 0 && (
          <TouchableOpacity
            style={styles.alertCard}
            onPress={() => router.push('/admin/users')}
          >
            <LinearGradient colors={[COLORS.secondary, '#FFD700']} style={styles.alertGradient}>
              <MaterialIcons name="notification-important" size={32} color={COLORS.primary} />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Aprovação Pendente</Text>
                <Text style={styles.alertSubtitle}>
                  {stats.pendingUsers} cadastro(s) aguardando aprovação
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={28} color={COLORS.primary} />
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Admin Actions */}
        <Text style={styles.sectionTitle}>Gerenciamento</Text>
        {adminCards.map((card, index) => (
          <TouchableOpacity
            key={index}
            style={styles.adminCard}
            onPress={() => router.push(card.route as any)}
            activeOpacity={0.9}
          >
            <View style={[styles.iconContainer, { backgroundColor: card.color }]}>
              <MaterialIcons name={card.icon} size={28} color={COLORS.white} />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
            </View>
            {card.badge && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{card.badge}</Text>
              </View>
            )}
            <MaterialIcons name="chevron-right" size={24} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ))}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Ações Rápidas</Text>
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/admin/products/new')}
          >
            <LinearGradient colors={[COLORS.success, '#10B981']} style={styles.quickActionGradient}>
              <MaterialIcons name="add-box" size={28} color={COLORS.white} />
              <Text style={styles.quickActionText}>Novo Produto</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => router.push('/admin/categories')}
          >
            <LinearGradient colors={['#8B5CF6', '#A78BFA']} style={styles.quickActionGradient}>
              <MaterialIcons name="create-new-folder" size={28} color={COLORS.white} />
              <Text style={styles.quickActionText}>Nova Categoria</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  safeArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: 18, color: COLORS.error },
  headerGradient: { paddingBottom: LAYOUT.spacing.lg },
  header: { paddingHorizontal: LAYOUT.spacing.lg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: LAYOUT.spacing.sm },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.white },
  headerSubtitle: { fontSize: 14, color: COLORS.white, opacity: 0.9 },
  scrollView: { flex: 1 },
  scrollContent: { padding: LAYOUT.spacing.lg },
  statsRow: { flexDirection: 'row', gap: LAYOUT.spacing.sm, marginBottom: LAYOUT.spacing.lg },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: LAYOUT.spacing.md,
    borderRadius: LAYOUT.borderRadius.lg,
    alignItems: 'center',
    elevation: 2,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statValue: { fontSize: 24, fontWeight: '800', color: COLORS.primary, marginTop: LAYOUT.spacing.xs },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  alertCard: { borderRadius: LAYOUT.borderRadius.lg, overflow: 'hidden', marginBottom: LAYOUT.spacing.lg, elevation: 4 },
  alertGradient: { flexDirection: 'row', alignItems: 'center', padding: LAYOUT.spacing.md, gap: LAYOUT.spacing.md },
  alertContent: { flex: 1 },
  alertTitle: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  alertSubtitle: { fontSize: 13, color: COLORS.primary, opacity: 0.8, marginTop: 2 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginBottom: LAYOUT.spacing.md, marginTop: LAYOUT.spacing.sm },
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
  iconContainer: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', marginRight: LAYOUT.spacing.md },
  cardContent: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  cardSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  badge: { backgroundColor: COLORS.error, paddingHorizontal: LAYOUT.spacing.sm, paddingVertical: 4, borderRadius: LAYOUT.borderRadius.full, marginRight: LAYOUT.spacing.sm },
  badgeText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  quickActions: { flexDirection: 'row', gap: LAYOUT.spacing.md, marginBottom: LAYOUT.spacing.xl },
  quickAction: { flex: 1, borderRadius: LAYOUT.borderRadius.lg, overflow: 'hidden', elevation: 3 },
  quickActionGradient: { padding: LAYOUT.spacing.lg, alignItems: 'center', justifyContent: 'center', minHeight: 100 },
  quickActionText: { color: COLORS.white, fontWeight: '700', fontSize: 13, marginTop: LAYOUT.spacing.xs, textAlign: 'center' },
});
