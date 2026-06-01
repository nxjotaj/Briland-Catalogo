import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  Linking,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { COLORS, LAYOUT } from '@/src/constants';
import { Button } from '@/src/components';
import { useAuth } from '@/src/contexts/AuthContext';
import { BRILAND_LOGO } from '@/src/constants/assets';

export default function HomeScreen() {
  const { isAuthenticated, isVisitor, user, setVisitorMode } = useAuth();
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [pendingRoute, setPendingRoute] = useState<string | null>(null);

  const handleProtectedAction = (action: string, route: string) => {
    if (isAuthenticated || isVisitor) {
      router.push(route as any);
    } else {
      setPendingRoute(route);
      setShowAccessModal(true);
    }
  };

  const handleLogin = () => {
    setShowAccessModal(false);
    router.push('/auth/login');
  };

  const handleVisitorMode = async () => {
    setShowAccessModal(false);
    await setVisitorMode();
    // Navegar para a rota que o usuário tentou acessar
    if (pendingRoute) {
      router.push(pendingRoute as any);
      setPendingRoute(null);
    }
  };

  const openWhatsApp = () => {
    const phone = '5521973636891';
    const message = 'Olá! Gostaria de falar com um consultor da BRILAND.';
    const url = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(message)}`;
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, '#032847', '#0D3D5A']}
        style={styles.background}
      >
        <SafeAreaView style={styles.safeArea}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.header}>
              <Image source={BRILAND_LOGO} style={styles.logo} resizeMode="contain" />
              {isAuthenticated && user ? (
                <TouchableOpacity
                  style={styles.profileButton}
                  onPress={() => router.push('/profile')}
                >
                  <Ionicons name="person-circle" size={32} color={COLORS.white} />
                </TouchableOpacity>
              ) : (
                <View style={styles.headerAuth}>
                  <TouchableOpacity
                    style={styles.headerAuthBtn}
                    onPress={() => router.push('/auth/login')}
                  >
                    <Text style={styles.headerAuthBtnText}>Entrar</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Welcome Text */}
            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeTitle}>Catálogo Briland</Text>
              <Text style={styles.welcomeSubtitle}>Produtos Automotivos de Qualidade</Text>
            </View>

            {!isAuthenticated && (
              <View style={styles.authCard}>
                <Text style={styles.authCardTitle}>
                  {isVisitor ? 'Quer ver preços e estoque?' : 'Acesse o catálogo completo'}
                </Text>
                <Text style={styles.authCardSubtitle}>
                  Faça login ou crie sua conta para aprovação da equipe BRILAND
                </Text>
                <Button
                  title="Entrar na minha conta"
                  onPress={() => router.push('/auth/login')}
                  variant="secondary"
                  style={styles.authCardButton}
                />
                <Button
                  title="Criar conta"
                  onPress={() => router.push('/auth/register')}
                  variant="outline"
                  style={[styles.authCardButton, styles.authOutlineButton]}
                  textStyle={styles.authOutlineText}
                />
                {isVisitor && (
                  <Text style={styles.visitorHint}>
                    Você está navegando como visitante (sem preços comerciais).
                  </Text>
                )}
              </View>
            )}

            {/* Main Action Buttons */}
            <View style={styles.mainButtons}>
              <TouchableOpacity
                style={styles.mainButton}
                onPress={() => handleProtectedAction('search', '/products/search')}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={[COLORS.secondary, '#FFD700']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.buttonGradient}
                >
                  <MaterialIcons name="search" size={32} color={COLORS.primary} />
                  <Text style={styles.mainButtonText}>Pesquisar Produtos</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mainButton}
                onPress={() => handleProtectedAction('categories', '/products/categories')}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#1E3A5F', '#2C5282']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.buttonGradient}
                >
                  <MaterialIcons name="category" size={32} color={COLORS.white} />
                  <Text style={[styles.mainButtonText, styles.whiteText]}>Nossas Linhas</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mainButton}
                onPress={() => handleProtectedAction('clearance', '/products/clearance')}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#DC2626', '#EF4444']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.buttonGradient}
                >
                  <MaterialIcons name="local-offer" size={32} color={COLORS.white} />
                  <Text style={[styles.mainButtonText, styles.whiteText]}>Liquidação</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.mainButton}
                onPress={() => router.push('/contact')}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={['#059669', '#10B981']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.buttonGradient}
                >
                  <MaterialIcons name="contact-phone" size={32} color={COLORS.white} />
                  <Text style={[styles.mainButtonText, styles.whiteText]}>Contato</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {/* Social Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerTitle}>Siga-nos nas redes sociais</Text>
              <View style={styles.socialButtons}>
                <TouchableOpacity style={styles.socialButton}>
                  <FontAwesome5 name="instagram" size={24} color={COLORS.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialButton} onPress={openWhatsApp}>
                  <FontAwesome5 name="whatsapp" size={24} color={COLORS.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialButton}>
                  <FontAwesome5 name="linkedin" size={24} color={COLORS.white} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialButton}>
                  <FontAwesome5 name="youtube" size={24} color={COLORS.white} />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.consultantButton} onPress={openWhatsApp}>
                <LinearGradient
                  colors={[COLORS.secondary, '#FFD700']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.consultantGradient}
                >
                  <FontAwesome5 name="whatsapp" size={20} color={COLORS.primary} />
                  <Text style={styles.consultantText}>Falar com Consultor</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>

      {/* Access Modal */}
      <Modal
        visible={showAccessModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Tem Cadastro?</Text>
            <Text style={styles.modalSubtitle}>
              Faça login para ter acesso completo aos preços e informações comerciais
            </Text>

            <Button
              title="Entrar"
              onPress={handleLogin}
              variant="primary"
              style={styles.modalButton}
            />

            <Button
              title="Ver como Visitante"
              onPress={handleVisitorMode}
              variant="outline"
              style={styles.modalButton}
            />

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowAccessModal(false)}
            >
              <Text style={styles.closeButtonText}>Voltar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: LAYOUT.spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: LAYOUT.spacing.xl,
  },
  logo: {
    width: 180,
    height: 72,
  },
  profileButton: {
    padding: LAYOUT.spacing.xs,
  },
  headerAuth: {
    flexDirection: 'row',
    gap: LAYOUT.spacing.xs,
  },
  headerAuthBtn: {
    paddingHorizontal: LAYOUT.spacing.md,
    paddingVertical: LAYOUT.spacing.sm,
    borderRadius: LAYOUT.borderRadius.full,
    backgroundColor: COLORS.secondary,
  },
  headerAuthBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  authCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: LAYOUT.borderRadius.lg,
    padding: LAYOUT.spacing.lg,
    marginBottom: LAYOUT.spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(252, 185, 0, 0.35)',
  },
  authCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.white,
    marginBottom: LAYOUT.spacing.xs,
  },
  authCardSubtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    marginBottom: LAYOUT.spacing.md,
  },
  authCardButton: {
    width: '100%',
    marginBottom: LAYOUT.spacing.sm,
  },
  authOutlineButton: {
    borderColor: COLORS.white,
    backgroundColor: 'transparent',
  },
  authOutlineText: {
    color: COLORS.white,
  },
  visitorHint: {
    fontSize: 12,
    color: COLORS.secondary,
    textAlign: 'center',
    marginTop: LAYOUT.spacing.xs,
  },
  welcomeContainer: {
    marginBottom: LAYOUT.spacing.xxl,
  },
  welcomeTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: LAYOUT.spacing.xs,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
  },
  mainButtons: {
    gap: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.xxl,
  },
  mainButton: {
    borderRadius: LAYOUT.borderRadius.lg,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: LAYOUT.spacing.lg,
    gap: LAYOUT.spacing.md,
  },
  mainButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  whiteText: {
    color: COLORS.white,
  },
  footer: {
    alignItems: 'center',
    paddingTop: LAYOUT.spacing.xl,
  },
  footerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.white,
    marginBottom: LAYOUT.spacing.md,
  },
  socialButtons: {
    flexDirection: 'row',
    gap: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.lg,
  },
  socialButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  consultantButton: {
    borderRadius: LAYOUT.borderRadius.lg,
    overflow: 'hidden',
    width: '100%',
  },
  consultantGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: LAYOUT.spacing.md,
    gap: LAYOUT.spacing.sm,
  },
  consultantText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.overlay,
  },
  modalContent: {
    width: '85%',
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.xl,
    padding: LAYOUT.spacing.xl,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: LAYOUT.spacing.sm,
  },
  modalSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: LAYOUT.spacing.xl,
  },
  modalButton: {
    width: '100%',
    marginBottom: LAYOUT.spacing.md,
  },
  closeButton: {
    marginTop: LAYOUT.spacing.sm,
    padding: LAYOUT.spacing.sm,
  },
  closeButtonText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});