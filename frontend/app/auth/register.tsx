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
import { useAuth } from '@/src/contexts/AuthContext';
import { showAlert } from '@/src/utils/alert';

export default function RegisterScreen() {
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    empresa: '',
    cnpj: '',
    telefone: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async () => {
    if (!formData.nome || !formData.email || !formData.telefone || !formData.password) {
      showAlert('Erro', 'Por favor, preencha os campos obrigatórios');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      showAlert('Erro', 'As senhas não coincidem');
      return;
    }

    if (formData.password.length < 6) {
      showAlert('Erro', 'A senha deve ter pelo menos 6 caracteres');
      return;
    }

    try {
      setLoading(true);
      await register({
        nome: formData.nome,
        email: formData.email,
        empresa: formData.empresa,
        cnpj: formData.cnpj,
        telefone: formData.telefone,
        password: formData.password,
      });

      showAlert(
        'Cadastro Realizado!',
        'Seu cadastro foi enviado para aprovação. Você receberá um email assim que for aprovado.'
      );
      router.replace('/auth/login');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Não foi possível realizar o cadastro';
      showAlert('Erro', message);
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
                <Text style={styles.title}>Criar Conta</Text>
                <Text style={styles.subtitle}>Cadastre-se para ter acesso completo</Text>
              </View>

              <View style={styles.form}>
                <Input
                  label="Nome Completo *"
                  placeholder="João Silva"
                  value={formData.nome}
                  onChangeText={(text) => setFormData({ ...formData, nome: text })}
                  icon={<MaterialIcons name="person" size={20} color={COLORS.textSecondary} />}
                />

                <Input
                  label="Email *"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  icon={<MaterialIcons name="email" size={20} color={COLORS.textSecondary} />}
                />

                <Input
                  label="Empresa"
                  placeholder="Nome da Empresa"
                  value={formData.empresa}
                  onChangeText={(text) => setFormData({ ...formData, empresa: text })}
                  icon={<MaterialIcons name="business" size={20} color={COLORS.textSecondary} />}
                />

                <Input
                  label="CNPJ"
                  placeholder="00.000.000/0000-00"
                  value={formData.cnpj}
                  onChangeText={(text) => setFormData({ ...formData, cnpj: text })}
                  keyboardType="numeric"
                  icon={<MaterialIcons name="badge" size={20} color={COLORS.textSecondary} />}
                />

                <Input
                  label="Telefone *"
                  placeholder="(00) 00000-0000"
                  value={formData.telefone}
                  onChangeText={(text) => setFormData({ ...formData, telefone: text })}
                  keyboardType="phone-pad"
                  icon={<MaterialIcons name="phone" size={20} color={COLORS.textSecondary} />}
                />

                <Input
                  label="Senha *"
                  placeholder="Mínimo 6 caracteres"
                  value={formData.password}
                  onChangeText={(text) => setFormData({ ...formData, password: text })}
                  secureTextEntry={!showPassword}
                  icon={
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                      <MaterialIcons
                        name={showPassword ? 'visibility-off' : 'visibility'}
                        size={20}
                        color={COLORS.textSecondary}
                      />
                    </TouchableOpacity>
                  }
                />

                <Input
                  label="Confirmar Senha *"
                  placeholder="Digite a senha novamente"
                  value={formData.confirmPassword}
                  onChangeText={(text) => setFormData({ ...formData, confirmPassword: text })}
                  secureTextEntry={!showPassword}
                  icon={<MaterialIcons name="lock" size={20} color={COLORS.textSecondary} />}
                />

                <Text style={styles.infoText}>
                  * Campos obrigatórios{'\n\n'}Seu cadastro será analisado por nossa equipe. Você receberá um email de confirmação assim que for aprovado.
                </Text>

                <Button
                  title="Criar Conta"
                  onPress={handleRegister}
                  loading={loading}
                  variant="secondary"
                  style={styles.registerButton}
                />

                <TouchableOpacity
                  style={styles.loginLink}
                  onPress={() => router.back()}
                >
                  <Text style={styles.loginLinkText}>
                    Já tem uma conta? <Text style={styles.loginLinkBold}>Entrar</Text>
                  </Text>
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
    marginBottom: LAYOUT.spacing.lg,
  },
  header: {
    marginBottom: LAYOUT.spacing.xl,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: LAYOUT.spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.white,
    opacity: 0.9,
  },
  form: {
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.xl,
    padding: LAYOUT.spacing.lg,
  },
  infoText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: LAYOUT.spacing.md,
    lineHeight: 18,
  },
  registerButton: {
    marginBottom: LAYOUT.spacing.md,
  },
  loginLink: {
    alignItems: 'center',
    padding: LAYOUT.spacing.sm,
  },
  loginLinkText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  loginLinkBold: {
    color: COLORS.primary,
    fontWeight: '700',
  },
});