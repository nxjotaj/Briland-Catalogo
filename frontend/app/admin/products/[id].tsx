import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { Button, Input, ImageUploader, Loading } from '@/src/components';
import { apiService } from '@/src/services/api';
import { Product, Category } from '@/src/types';
import { showAlert } from '@/src/utils/alert';

export default function ProductFormScreen() {
  const { id } = useLocalSearchParams();
  const isNew = id === 'new';

  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);

  const [formData, setFormData] = useState<Partial<Product>>({
    nome: '',
    descricao: '',
    descricao_curta: '',
    categoria_id: '',
    preco: 0,
    sku: '',
    estoque: 0,
    destaque: false,
    liquidacao: false,
    lancamento: false,
    visitante_visivel: true,
    imagens: [],
    aplicacoes: '',
    especificacoes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const cats = await apiService.getCategories();
      setCategories(cats);

      if (!isNew && id) {
        const product = await apiService.getProductById(id as string);
        if (product) setFormData(product);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.nome || !formData.sku || !formData.categoria_id) {
      showAlert('Campos obrigatórios', 'Preencha: Nome, SKU e Categoria');
      return;
    }

    try {
      setSaving(true);
      if (isNew) {
        const result = await apiService.createProduct(formData);
        console.log('Produto criado:', result.id);
        showAlert('Sucesso', 'Produto criado com sucesso!');
        router.back();
      } else {
        const result = await apiService.updateProduct(id as string, formData);
        console.log('Produto atualizado:', result.id);
        showAlert('Sucesso', 'Produto atualizado com sucesso!');
        router.back();
      }
    } catch (error: any) {
      console.error('Erro ao salvar:', error);
      showAlert('Erro', error?.message || 'Não foi possível salvar o produto');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  const selectedCategory = categories.find(c => c.id === formData.categoria_id);

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, '#032847']} style={styles.headerGradient}>
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>
              {isNew ? 'Novo Produto' : 'Editar Produto'}
            </Text>
            <View style={{ width: 24 }} />
          </View>
        </SafeAreaView>
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            <ImageUploader
              images={formData.imagens || []}
              onImagesChange={(imagens) => setFormData({ ...formData, imagens })}
              label="Imagens do Produto"
              maxImages={5}
            />

            <Input
              label="Nome do Produto *"
              placeholder="Ex: Palheta Dianteira 24''"
              value={formData.nome}
              onChangeText={(text) => setFormData({ ...formData, nome: text })}
            />

            <Input
              label="SKU / Código *"
              placeholder="Ex: PAL-UNI-24"
              value={formData.sku}
              onChangeText={(text) => setFormData({ ...formData, sku: text })}
            />

            <View style={{ marginBottom: LAYOUT.spacing.md }}>
              <Text style={styles.label}>Categoria *</Text>
              <TouchableOpacity
                style={styles.pickerButton}
                onPress={() => setShowCategoryPicker(!showCategoryPicker)}
              >
                <Text style={styles.pickerText}>
                  {selectedCategory?.nome || 'Selecione uma categoria'}
                </Text>
                <MaterialIcons
                  name={showCategoryPicker ? 'expand-less' : 'expand-more'}
                  size={24}
                  color={COLORS.textSecondary}
                />
              </TouchableOpacity>
              {showCategoryPicker && (
                <View style={styles.pickerList}>
                  {categories.map(cat => (
                    <TouchableOpacity
                      key={cat.id}
                      style={styles.pickerItem}
                      onPress={() => {
                        setFormData({ ...formData, categoria_id: cat.id });
                        setShowCategoryPicker(false);
                      }}
                    >
                      <Text style={styles.pickerItemText}>{cat.nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <Input
              label="Descrição Curta"
              placeholder="Descrição breve do produto"
              value={formData.descricao_curta}
              onChangeText={(text) => setFormData({ ...formData, descricao_curta: text })}
            />

            <Input
              label="Descrição Completa"
              placeholder="Descrição detalhada"
              value={formData.descricao}
              onChangeText={(text) => setFormData({ ...formData, descricao: text })}
              multiline
              numberOfLines={4}
              style={{ minHeight: 100 }}
            />

            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: LAYOUT.spacing.sm }}>
                <Input
                  label="Preço (R$)"
                  placeholder="0,00"
                  value={String(formData.preco || '')}
                  onChangeText={(text) => setFormData({ ...formData, preco: parseFloat(text.replace(',', '.')) || 0 })}
                  keyboardType="decimal-pad"
                />
              </View>
              <View style={{ flex: 1, marginLeft: LAYOUT.spacing.sm }}>
                <Input
                  label="Estoque"
                  placeholder="0"
                  value={String(formData.estoque || '')}
                  onChangeText={(text) => setFormData({ ...formData, estoque: parseInt(text) || 0 })}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <Input
              label="Aplicações"
              placeholder="Ex: Gol, Palio, Uno"
              value={formData.aplicacoes}
              onChangeText={(text) => setFormData({ ...formData, aplicacoes: text })}
            />

            <Input
              label="Especificações Técnicas"
              placeholder="Material, dimensões, garantia..."
              value={formData.especificacoes}
              onChangeText={(text) => setFormData({ ...formData, especificacoes: text })}
              multiline
              numberOfLines={3}
              style={{ minHeight: 80 }}
            />

            <Text style={styles.sectionTitle}>Marcações</Text>

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Destaque</Text>
                <Text style={styles.switchHint}>Exibir em destaques</Text>
              </View>
              <Switch
                value={formData.destaque}
                onValueChange={(v) => setFormData({ ...formData, destaque: v })}
                trackColor={{ false: COLORS.gray, true: COLORS.secondary }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Liquidação</Text>
                <Text style={styles.switchHint}>Produto em oferta</Text>
              </View>
              <Switch
                value={formData.liquidacao}
                onValueChange={(v) => setFormData({ ...formData, liquidacao: v })}
                trackColor={{ false: COLORS.gray, true: COLORS.error }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Lançamento</Text>
                <Text style={styles.switchHint}>Marcar como novo</Text>
              </View>
              <Switch
                value={formData.lancamento}
                onValueChange={(v) => setFormData({ ...formData, lancamento: v })}
                trackColor={{ false: COLORS.gray, true: COLORS.success }}
                thumbColor={COLORS.white}
              />
            </View>

            <View style={styles.switchRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.switchLabel}>Visível para Visitantes</Text>
                <Text style={styles.switchHint}>Sem preço/estoque para visitantes</Text>
              </View>
              <Switch
                value={formData.visitante_visivel}
                onValueChange={(v) => setFormData({ ...formData, visitante_visivel: v })}
                trackColor={{ false: COLORS.gray, true: COLORS.info }}
                thumbColor={COLORS.white}
              />
            </View>

            <Button
              title={isNew ? 'Criar Produto' : 'Salvar Alterações'}
              onPress={handleSave}
              loading={saving}
              variant="secondary"
              style={{ marginTop: LAYOUT.spacing.lg }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerGradient: { paddingBottom: LAYOUT.spacing.md },
  header: { paddingHorizontal: LAYOUT.spacing.lg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  keyboardView: { flex: 1 },
  scrollContent: { padding: LAYOUT.spacing.lg },
  form: { backgroundColor: COLORS.white, borderRadius: LAYOUT.borderRadius.lg, padding: LAYOUT.spacing.lg },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginBottom: LAYOUT.spacing.xs },
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.md,
    borderWidth: 1,
    borderColor: COLORS.gray,
    paddingHorizontal: LAYOUT.spacing.md,
    paddingVertical: LAYOUT.spacing.md,
    minHeight: LAYOUT.touchTarget.minHeight,
  },
  pickerText: { fontSize: 16, color: COLORS.textPrimary },
  pickerList: {
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.md,
    borderWidth: 1,
    borderColor: COLORS.gray,
    marginTop: 4,
    maxHeight: 200,
  },
  pickerItem: { padding: LAYOUT.spacing.md, borderBottomWidth: 1, borderBottomColor: COLORS.lightGray },
  pickerItemText: { fontSize: 14, color: COLORS.textPrimary },
  row: { flexDirection: 'row' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.primary, marginTop: LAYOUT.spacing.md, marginBottom: LAYOUT.spacing.sm },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: LAYOUT.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGray,
  },
  switchLabel: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  switchHint: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
