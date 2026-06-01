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
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { Button, Input } from '@/src/components';
import { apiService } from '@/src/services/api';
import { showAlert } from '@/src/utils/alert';

export default function ContactScreen() {
  const [formData, setFormData] = useState({
    nome: '',
    empresa: '',
    telefone: '',
    email: '',
    mensagem: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!formData.nome || !formData.email || !formData.mensagem) {
      showAlert('Erro', 'Por favor, preencha os campos obrigatórios');
      return;
    }

    try {
      setLoading(true);
      await apiService.sendContact(formData);
      showAlert('Sucesso', 'Mensagem enviada com sucesso! Entraremos em contato em breve.');
      setFormData({
        nome: '',
        empresa: '',
        telefone: '',
        email: '',
        mensagem: '',
      });
    } catch (error) {
      showAlert('Erro', 'Não foi possível enviar a mensagem');
    } finally {
      setLoading(false);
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
        colors={[COLORS.primary, '#032847']}
        style={styles.headerGradient}
      >
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Contato</Text>
            <View style={{ width: 24 }} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Quick Contact */}
          <View style={styles.quickContact}>
            <Text style={styles.sectionTitle}>Fale Conosco</Text>
            
            <TouchableOpacity style={styles.contactItem} onPress={openWhatsApp}>
              <View style={styles.contactIcon}>
                <FontAwesome5 name="whatsapp" size={24} color={COLORS.white} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>WhatsApp</Text>
                <Text style={styles.contactValue}>+55 21 97363-6891</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactItem}
              onPress={() => Linking.openURL('tel:+5521973636891')}
            >
              <View style={styles.contactIcon}>
                <MaterialIcons name="phone" size={24} color={COLORS.white} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Telefone</Text>
                <Text style={styles.contactValue}>+55 21 97363-6891</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.contactItem}
              onPress={() => Linking.openURL('mailto:contato@briland.com.br')}
            >
              <View style={styles.contactIcon}>
                <MaterialIcons name="email" size={24} color={COLORS.white} />
              </View>
              <View style={styles.contactInfo}>
                <Text style={styles.contactLabel}>Email</Text>
                <Text style={styles.contactValue}>contato@briland.com.br</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Contact Form */}
          <View style={styles.form}>
            <Text style={styles.formTitle}>Envie uma Mensagem</Text>

            <Input
              label="Nome Completo *"
              placeholder="Seu nome"
              value={formData.nome}
              onChangeText={(text) => setFormData({ ...formData, nome: text })}
              icon={<MaterialIcons name="person" size={20} color={COLORS.textSecondary} />}
            />

            <Input
              label="Empresa"
              placeholder="Nome da sua empresa"
              value={formData.empresa}
              onChangeText={(text) => setFormData({ ...formData, empresa: text })}
              icon={<MaterialIcons name="business" size={20} color={COLORS.textSecondary} />}
            />

            <Input
              label="Telefone"
              placeholder="(00) 00000-0000"
              value={formData.telefone}
              onChangeText={(text) => setFormData({ ...formData, telefone: text })}
              keyboardType="phone-pad"
              icon={<MaterialIcons name="phone" size={20} color={COLORS.textSecondary} />}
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

            <View style={styles.textareaContainer}>
              <Text style={styles.textareaLabel}>Mensagem *</Text>
              <Input
                placeholder="Digite sua mensagem..."
                value={formData.mensagem}
                onChangeText={(text) => setFormData({ ...formData, mensagem: text })}
                multiline
                numberOfLines={5}
                style={{ minHeight: 120 }}
              />
            </View>

            <Button
              title="Enviar Mensagem"
              onPress={handleSubmit}
              loading={loading}
              variant="secondary"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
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
  quickContact: {
    marginBottom: LAYOUT.spacing.xl,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: LAYOUT.spacing.md,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: LAYOUT.spacing.md,
    borderRadius: LAYOUT.borderRadius.md,
    marginBottom: LAYOUT.spacing.sm,
    elevation: 2,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  contactIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: LAYOUT.spacing.md,
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  form: {
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.xl,
    padding: LAYOUT.spacing.lg,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: LAYOUT.spacing.md,
  },
  textareaContainer: {
    marginBottom: LAYOUT.spacing.md,
  },
  textareaLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: LAYOUT.spacing.xs,
  },
});