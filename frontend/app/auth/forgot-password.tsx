import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { Button, Input } from '@/src/components';
import { apiService } from '@/src/services/api';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!email) {
      Alert.alert('Erro', 'Por favor, insira seu email');
      return;
    }

    try {
      setLoading(true);
      await apiService.resetPassword(email.trim().toLowerCase());

      Alert.alert(
        'Email Enviado!',
        'Se o email estiver cadastrado, você receberá instruções para redefinir sua senha.',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível enviar o email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, '#032847']} style={styles.background}>
        <SafeAreaView style={styles.safeArea}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardView}
          >
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
              </TouchableOpacity>

              <View style={styles.header}>
                <MaterialIcons name="lock-reset" size={64} color={COLORS.secondary} />
                <Text style={styles.title}>Esqueceu a Senha?</Text>
                <Text style={styles.subtitle}>
                  Digite seu email e enviaremos instruções para redefinir sua senha
                </Text>
              </View>

              <View style={styles.form}>
                <Input
                  label="Email"
                  placeholder="seu@email.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  icon={<MaterialIcons name="email" size={20} color={COLORS.textSecondary} />}
                />

                <Button
                  title="Enviar Instruções"
                  onPress={handleResetPassword}
                  loading={loading}
                  variant="secondary"
                  style={styles.resetButton}
                />

                <TouchableOpacity
                  style={styles.backToLogin}
                  onPress={() => router.back()}
                >
                  <Text style={styles.backToLoginText}>Voltar para o Login</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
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
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: LAYOUT.spacing.lg,
  },
  backButton: {
    marginBottom: LAYOUT.spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: LAYOUT.spacing.xxl,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.white,
    marginTop: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.sm,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.white,
    opacity: 0.9,
    textAlign: 'center',
    paddingHorizontal: LAYOUT.spacing.lg,
  },
  form: {
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.xl,
    padding: LAYOUT.spacing.lg,
  },
  resetButton: {
    marginBottom: LAYOUT.spacing.md,
  },
  backToLogin: {
    alignItems: 'center',
    padding: LAYOUT.spacing.sm,
  },
  backToLoginText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
});