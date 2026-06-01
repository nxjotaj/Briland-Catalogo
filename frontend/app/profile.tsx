import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { Button } from '@/src/components';
import { useAuth } from '@/src/contexts/AuthContext';

export default function ProfileScreen() {
  const { user, logout, isAuthenticated, isVisitor } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sair', 'Tem certeza que deseja sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/home');
        },
      },
    ]);
  };

  if (!isAuthenticated && !isVisitor) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[COLORS.primary, '#032847']}
          style={styles.background}
        >
          <SafeAreaView style={styles.safeArea}>
            <View style={styles.notLoggedIn}>
              <MaterialIcons name="account-circle" size={100} color={COLORS.white} />
              <Text style={styles.notLoggedInText}>Você não está logado</Text>
              <Button
                title="Fazer Login"
                onPress={() => router.push('/auth/login')}
                variant="secondary"
                style={styles.loginButton}
              />
            </View>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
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
            <Text style={styles.headerTitle}>Perfil</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <MaterialIcons name="person" size={48} color={COLORS.white} />
            </View>
            {isVisitor ? (
              <>
                <Text style={styles.userName}>Modo Visitante</Text>
                <Text style={styles.userEmail}>Acesso limitado</Text>
              </>
            ) : (
              <>
                <Text style={styles.userName}>{user?.nome}</Text>
                <Text style={styles.userEmail}>{user?.email}</Text>
              </>
            )}
          </View>
        </SafeAreaView>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!isVisitor && user && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações da Conta</Text>

            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <MaterialIcons name="business" size={20} color={COLORS.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Empresa</Text>
                  <Text style={styles.infoValue}>{user.empresa || 'Não informado'}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <MaterialIcons name="phone" size={20} color={COLORS.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Telefone</Text>
                  <Text style={styles.infoValue}>{user.telefone || 'Não informado'}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <MaterialIcons name="badge" size={20} color={COLORS.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>CNPJ</Text>
                  <Text style={styles.infoValue}>{user.cnpj || 'Não informado'}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.infoRow}>
                <MaterialIcons name="verified-user" size={20} color={COLORS.textSecondary} />
                <View style={styles.infoContent}>
                  <Text style={styles.infoLabel}>Status</Text>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>
                      {user.status === 'approved' ? 'Aprovado' : 'Pendente'}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}

        {isVisitor && (
          <View style={styles.visitorPrompt}>
            <MaterialIcons name="info" size={48} color={COLORS.secondary} />
            <Text style={styles.visitorTitle}>Modo Visitante</Text>
            <Text style={styles.visitorText}>
              Você está navegando em modo visitante. Crie uma conta ou faça login para ter acesso completo aos preços e informações comerciais.
            </Text>
            <Button
              title="Criar Conta"
              onPress={() => router.push('/auth/register')}
              variant="secondary"
              style={styles.ctaButton}
            />
            <Button
              title="Fazer Login"
              onPress={() => router.push('/auth/login')}
              variant="outline"
            />
          </View>
        )}

        {user?.role === 'admin' && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.adminButton}
              onPress={() => router.push('/admin/dashboard')}
            >
              <LinearGradient
                colors={[COLORS.secondary, '#FFD700']}
                style={styles.adminGradient}
              >
                <MaterialIcons name="admin-panel-settings" size={24} color={COLORS.primary} />
                <Text style={styles.adminButtonText}>Painel Administrativo</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.section}>
          <Button
            title={isVisitor ? 'Sair do Modo Visitante' : 'Sair da Conta'}
            onPress={handleLogout}
            variant="outline"
          />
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
  background: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  notLoggedIn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: LAYOUT.spacing.xl,
  },
  notLoggedInText: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.white,
    marginTop: LAYOUT.spacing.lg,
    marginBottom: LAYOUT.spacing.xl,
  },
  loginButton: {
    width: '100%',
  },
  headerGradient: {
    paddingBottom: LAYOUT.spacing.xl,
  },
  header: {
    paddingHorizontal: LAYOUT.spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: LAYOUT.spacing.lg,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
  },
  profileHeader: {
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: LAYOUT.spacing.md,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: LAYOUT.spacing.xs,
  },
  userEmail: {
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
  section: {
    marginBottom: LAYOUT.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: LAYOUT.spacing.md,
  },
  infoCard: {
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.lg,
    padding: LAYOUT.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: LAYOUT.spacing.sm,
  },
  infoContent: {
    flex: 1,
    marginLeft: LAYOUT.spacing.md,
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.gray,
    marginVertical: LAYOUT.spacing.xs,
  },
  statusBadge: {
    paddingHorizontal: LAYOUT.spacing.sm,
    paddingVertical: 4,
    backgroundColor: COLORS.secondary,
    borderRadius: LAYOUT.borderRadius.sm,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  visitorPrompt: {
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.xl,
    padding: LAYOUT.spacing.xl,
    alignItems: 'center',
    marginBottom: LAYOUT.spacing.lg,
  },
  visitorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.sm,
  },
  visitorText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: LAYOUT.spacing.lg,
    lineHeight: 20,
  },
  ctaButton: {
    width: '100%',
    marginBottom: LAYOUT.spacing.md,
  },
  adminButton: {
    borderRadius: LAYOUT.borderRadius.lg,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  adminGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: LAYOUT.spacing.md,
    gap: LAYOUT.spacing.sm,
  },
  adminButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
});