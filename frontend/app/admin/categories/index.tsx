import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Redirect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { Button, Input, Loading } from '@/src/components';
import { apiService } from '@/src/services/api';
import { Category } from '@/src/types';
import { useAuth } from '@/src/contexts/AuthContext';

export default function AdminCategoriesScreen() {
  const { user, loading: authLoading } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ nome: '', descricao: '' });

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      router.replace('/home');
      return;
    }
    loadCategories();
  }, [authLoading, user]);

  const loadCategories = async () => {
    try {
      const data = await apiService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingCategory(null);
    setFormData({ nome: '', descricao: '' });
    setShowModal(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setFormData({ nome: category.nome, descricao: category.descricao || '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!formData.nome.trim()) {
      Alert.alert('Erro', 'Nome da categoria é obrigatório');
      return;
    }

    try {
      if (editingCategory) {
        await apiService.updateCategory(editingCategory.id, formData);
      } else {
        await apiService.createCategory(formData);
      }
      setShowModal(false);
      await loadCategories();
      Alert.alert('Sucesso', `Categoria ${editingCategory ? 'atualizada' : 'criada'} com sucesso!`);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar a categoria');
    }
  };

  const handleDelete = (category: Category) => {
    Alert.alert(
      'Excluir Categoria',
      `Tem certeza que deseja excluir "${category.nome}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deleteCategory(category.id);
              await loadCategories();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir');
            }
          },
        },
      ]
    );
  };

  if (authLoading) {
    return <Loading />;
  }

  if (!user || user.role !== 'admin') {
    return <Loading />;
  }

  if (loading) return <Loading />;

  return (
    <View style={styles.container}>
      <LinearGradient colors={[COLORS.primary, '#032847']} style={styles.headerGradient}>
        <SafeAreaView edges={['top']} style={styles.header}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()}>
              <MaterialIcons name="arrow-back" size={24} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Categorias</Text>
            <TouchableOpacity onPress={openCreateModal}>
              <MaterialIcons name="add" size={28} color={COLORS.secondary} />
            </TouchableOpacity>
          </View>
          <Text style={styles.headerSubtitle}>
            {categories.length} categorias cadastradas
          </Text>
        </SafeAreaView>
      </LinearGradient>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={styles.categoryCard}>
            <View style={styles.iconContainer}>
              <MaterialIcons name="category" size={28} color={COLORS.primary} />
            </View>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>{item.nome}</Text>
              {item.descricao && <Text style={styles.categoryDesc} numberOfLines={2}>{item.descricao}</Text>}
            </View>
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => openEditModal(item)}
              >
                <MaterialIcons name="edit" size={18} color={COLORS.white} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDelete(item)}
              >
                <MaterialIcons name="delete" size={18} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowModal(false)} activeOpacity={1} />
          <View style={styles.modalContent}>
            <ScrollView>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
                </Text>
                <TouchableOpacity onPress={() => setShowModal(false)}>
                  <MaterialIcons name="close" size={24} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>

              <Input
                label="Nome *"
                placeholder="Ex: Palhetas"
                value={formData.nome}
                onChangeText={(text) => setFormData({ ...formData, nome: text })}
              />

              <Input
                label="Descrição"
                placeholder="Descrição da categoria"
                value={formData.descricao}
                onChangeText={(text) => setFormData({ ...formData, descricao: text })}
                multiline
                numberOfLines={3}
                style={{ minHeight: 80 }}
              />

              <Button
                title={editingCategory ? 'Atualizar' : 'Criar'}
                onPress={handleSave}
                variant="secondary"
                style={{ marginTop: LAYOUT.spacing.md }}
              />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerGradient: { paddingBottom: LAYOUT.spacing.md },
  header: { paddingHorizontal: LAYOUT.spacing.lg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: LAYOUT.spacing.sm },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  headerSubtitle: { fontSize: 13, color: COLORS.white, opacity: 0.8 },
  listContent: { padding: LAYOUT.spacing.lg },
  categoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.lg,
    padding: LAYOUT.spacing.md,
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
    backgroundColor: COLORS.lightGray,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: LAYOUT.spacing.md,
  },
  categoryInfo: { flex: 1 },
  categoryName: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  categoryDesc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  actions: { flexDirection: 'row', gap: LAYOUT.spacing.xs },
  actionButton: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  editButton: { backgroundColor: COLORS.info },
  deleteButton: { backgroundColor: COLORS.error },
  modalContainer: { flex: 1, justifyContent: 'flex-end' },
  modalOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: COLORS.overlay },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: LAYOUT.borderRadius.xl,
    borderTopRightRadius: LAYOUT.borderRadius.xl,
    padding: LAYOUT.spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: LAYOUT.spacing.lg },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
});
