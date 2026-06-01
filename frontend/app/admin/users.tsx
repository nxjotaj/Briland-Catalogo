import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, Redirect } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, LAYOUT } from '@/src/constants';
import { Loading } from '@/src/components';
import { apiService } from '@/src/services/api';
import { User } from '@/src/types';
import { useAuth } from '@/src/contexts/AuthContext';
import { showAlert, showConfirm } from '@/src/utils/alert';

type FilterType = 'pending' | 'approved' | 'rejected' | 'all';

export default function AdminUsersScreen() {
  const { user: currentUser, loading: authLoading } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<FilterType>('pending');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!currentUser || currentUser.role !== 'admin') {
      router.replace('/home');
      return;
    }
    loadUsers();
  }, [authLoading, currentUser]);

  const loadUsers = async () => {
    try {
      const data = await apiService.getUsers();
      setUsers(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleApprove = (user: User) => {
    showConfirm(
      'Aprovar Cadastro',
      `Aprovar acesso de ${user.nome}?`,
      async () => {
        try {
          await apiService.approveUser(user.id);
          await loadUsers();
          showAlert('Sucesso', `${user.nome} foi aprovado!`);
        } catch (error) {
          showAlert('Erro', 'Não foi possível aprovar o usuário');
        }
      },
      undefined,
      { confirmText: 'Aprovar' }
    );
  };

  const handleReject = (user: User) => {
    showConfirm(
      'Rejeitar Cadastro',
      `Rejeitar acesso de ${user.nome}?`,
      async () => {
        try {
          await apiService.rejectUser(user.id);
          await loadUsers();
          showAlert('Rejeitado', `${user.nome} foi rejeitado`);
        } catch (error) {
          showAlert('Erro', 'Não foi possível rejeitar o usuário');
        }
      },
      undefined,
      { confirmText: 'Rejeitar', destructive: true }
    );
  };

  const handleDelete = (user: User) => {
    if (user.role === 'admin') {
      showAlert('Atenção', 'Não é possível excluir administradores');
      return;
    }
    showConfirm(
      'Excluir Usuário',
      `Tem certeza que deseja excluir ${user.nome}?`,
      async () => {
        try {
          await apiService.deleteUser(user.id);
          await loadUsers();
          showAlert('Sucesso', 'Usuário excluído');
        } catch (error) {
          showAlert('Erro', 'Não foi possível excluir');
        }
      },
      undefined,
      { confirmText: 'Excluir', destructive: true }
    );
  };

  const filteredUsers = useMemo(() => {
    const byStatus =
      filter === 'all' ? users : users.filter((u) => u.status === filter);

    const q = searchQuery.trim().toLowerCase();
    if (!q) return byStatus;

    return byStatus.filter((u) => {
      const haystack = [u.nome, u.email, u.empresa, u.cnpj, u.telefone]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .replace(/[.\-/]/g, '');
      const qNorm = q.replace(/[.\-/]/g, '');
      return haystack.includes(qNorm);
    });
  }, [users, filter, searchQuery]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return COLORS.success;
      case 'pending': return COLORS.warning;
      case 'rejected': return COLORS.error;
      default: return COLORS.darkGray;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'approved': return 'Aprovado';
      case 'pending': return 'Pendente';
      case 'rejected': return 'Rejeitado';
      default: return status;
    }
  };

  const pendingCount = users.filter(u => u.status === 'pending').length;

  if (authLoading) {
    return <Loading />;
  }

  if (!currentUser || currentUser.role !== 'admin') {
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
            <Text style={styles.headerTitle}>Usuários</Text>
            <View style={{ width: 24 }} />
          </View>
          {pendingCount > 0 && (
            <View style={styles.alertBadge}>
              <MaterialIcons name="info" size={16} color={COLORS.primary} />
              <Text style={styles.alertText}>{pendingCount} cadastro(s) aguardando aprovação</Text>
            </View>
          )}
        </SafeAreaView>
      </LinearGradient>

      <View style={styles.searchBox}>
        <MaterialIcons name="search" size={22} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por nome, empresa, e-mail, CNPJ..."
          placeholderTextColor={COLORS.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <MaterialIcons name="close" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filters}>
        {(['pending', 'approved', 'rejected', 'all'] as FilterType[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'pending' && 'Pendentes'}
              {f === 'approved' && 'Aprovados'}
              {f === 'rejected' && 'Rejeitados'}
              {f === 'all' && 'Todos'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadUsers(); }} />
        }
        renderItem={({ item }) => (
          <View style={styles.userCard}>
            <View style={styles.userHeader}>
              <View style={styles.avatar}>
                <MaterialIcons name="person" size={24} color={COLORS.white} />
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.nome}</Text>
                <Text style={styles.userEmail}>{item.email}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                <Text style={styles.statusText}>{getStatusLabel(item.status)}</Text>
              </View>
            </View>

            <View style={styles.userDetails}>
              {item.empresa && (
                <View style={styles.detailRow}>
                  <MaterialIcons name="business" size={16} color={COLORS.textSecondary} />
                  <Text style={styles.detailText}>{item.empresa}</Text>
                </View>
              )}
              {item.cnpj && (
                <View style={styles.detailRow}>
                  <MaterialIcons name="badge" size={16} color={COLORS.textSecondary} />
                  <Text style={styles.detailText}>{item.cnpj}</Text>
                </View>
              )}
              {item.telefone && (
                <View style={styles.detailRow}>
                  <MaterialIcons name="phone" size={16} color={COLORS.textSecondary} />
                  <Text style={styles.detailText}>{item.telefone}</Text>
                </View>
              )}
            </View>

            {item.role !== 'admin' && (
              <View style={styles.userActions}>
                {item.status === 'pending' && (
                  <>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: COLORS.success }]}
                      onPress={() => handleApprove(item)}
                    >
                      <MaterialIcons name="check-circle" size={18} color={COLORS.white} />
                      <Text style={styles.actionBtnText}>Aprovar</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, { backgroundColor: COLORS.error }]}
                      onPress={() => handleReject(item)}
                    >
                      <MaterialIcons name="cancel" size={18} color={COLORS.white} />
                      <Text style={styles.actionBtnText}>Rejeitar</Text>
                    </TouchableOpacity>
                  </>
                )}
                {item.status === 'rejected' && (
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: COLORS.success }]}
                    onPress={() => handleApprove(item)}
                  >
                    <MaterialIcons name="check-circle" size={18} color={COLORS.white} />
                    <Text style={styles.actionBtnText}>Aprovar</Text>
                  </TouchableOpacity>
                )}
                {item.status === 'approved' && (
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: COLORS.warning }]}
                    onPress={() => handleReject(item)}
                  >
                    <MaterialIcons name="block" size={18} color={COLORS.white} />
                    <Text style={styles.actionBtnText}>Bloquear</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.actionBtn, styles.deleteBtn]}
                  onPress={() => handleDelete(item)}
                >
                  <MaterialIcons name="delete" size={18} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="people-outline" size={64} color={COLORS.textLight} />
            <Text style={styles.emptyText}>
              {searchQuery
                ? 'Nenhum usuário encontrado para esta busca'
                : `Nenhum usuário ${filter !== 'all' ? getStatusLabel(filter).toLowerCase() : ''}`}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  headerGradient: { paddingBottom: LAYOUT.spacing.md },
  header: { paddingHorizontal: LAYOUT.spacing.lg },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: LAYOUT.spacing.sm },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.white },
  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: LAYOUT.spacing.sm,
    paddingVertical: LAYOUT.spacing.xs,
    borderRadius: LAYOUT.borderRadius.md,
    gap: 6,
    alignSelf: 'flex-start',
  },
  alertText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: LAYOUT.spacing.lg,
    marginTop: LAYOUT.spacing.md,
    paddingHorizontal: LAYOUT.spacing.md,
    borderRadius: LAYOUT.borderRadius.md,
    borderWidth: 1,
    borderColor: COLORS.lightGray,
    minHeight: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: LAYOUT.spacing.sm,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  filters: {
    flexDirection: 'row',
    paddingHorizontal: LAYOUT.spacing.lg,
    paddingVertical: LAYOUT.spacing.md,
    gap: LAYOUT.spacing.sm,
    backgroundColor: COLORS.white,
  },
  filterChip: {
    paddingHorizontal: LAYOUT.spacing.md,
    paddingVertical: 6,
    borderRadius: LAYOUT.borderRadius.full,
    backgroundColor: COLORS.lightGray,
  },
  filterChipActive: { backgroundColor: COLORS.primary },
  filterText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  filterTextActive: { color: COLORS.white },
  listContent: { padding: LAYOUT.spacing.lg },
  userCard: {
    backgroundColor: COLORS.white,
    borderRadius: LAYOUT.borderRadius.lg,
    padding: LAYOUT.spacing.md,
    marginBottom: LAYOUT.spacing.md,
    elevation: 2,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  userHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: LAYOUT.spacing.sm },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: LAYOUT.spacing.sm,
  },
  userInfo: { flex: 1 },
  userName: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  userEmail: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  statusBadge: { paddingHorizontal: LAYOUT.spacing.sm, paddingVertical: 4, borderRadius: LAYOUT.borderRadius.sm },
  statusText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  userDetails: {
    paddingTop: LAYOUT.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGray,
    marginBottom: LAYOUT.spacing.sm,
  },
  detailRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, gap: 8 },
  detailText: { fontSize: 13, color: COLORS.textSecondary },
  userActions: { flexDirection: 'row', gap: LAYOUT.spacing.sm, marginTop: LAYOUT.spacing.xs },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: LAYOUT.spacing.sm,
    borderRadius: LAYOUT.borderRadius.md,
    gap: 4,
  },
  actionBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  deleteBtn: { flex: 0, backgroundColor: COLORS.darkGray, paddingHorizontal: LAYOUT.spacing.md },
  emptyContainer: { alignItems: 'center', paddingVertical: LAYOUT.spacing.xxl },
  emptyText: { fontSize: 16, color: COLORS.textSecondary, marginTop: LAYOUT.spacing.md },
});
