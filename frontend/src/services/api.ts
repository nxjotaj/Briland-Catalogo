import { User, Product, Category, Contact } from '../types';
import { withTimeout } from '../utils/with-timeout';
import { supabase, isSupabaseConfigured } from './supabase';
import {
  mapUser,
  mapCategory,
  mapProduct,
  mapContact,
  productToDb,
  DbUser,
  DbCategory,
  DbProduct,
  DbContact,
} from './mappers';

const BUCKET = 'product-images';

function assertConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase não configurado. Defina EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY no arquivo .env'
    );
  }
}

async function fetchProfile(userId: string): Promise<User> {
  const { data, error } = await withTimeout(
    supabase.from('users').select('*').eq('id', userId).single(),
    8000
  );

  if (error || !data) {
    throw new Error('Perfil de usuário não encontrado');
  }
  return mapUser(data as DbUser);
}

async function uploadProductImage(uri: string): Promise<string> {
  const isPng = uri.includes('png');
  const ext = isPng ? 'png' : 'jpeg';
  const contentType = isPng ? 'image/png' : 'image/jpeg';
  const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

  let body: ArrayBuffer;
  if (uri.startsWith('data:')) {
    const base64 = uri.split(',')[1] ?? '';
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    body = bytes.buffer;
  } else {
    const response = await fetch(uri);
    body = await response.arrayBuffer();
  }

  const { error } = await supabase.storage.from(BUCKET).upload(path, body, {
    contentType,
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

async function resolveProductImages(imagens: string[] = []): Promise<string[]> {
  const resolved: string[] = [];
  for (const img of imagens) {
    if (img.startsWith('data:') || img.startsWith('file://') || img.startsWith('content://')) {
      resolved.push(await uploadProductImage(img));
    } else {
      resolved.push(img);
    }
  }
  return resolved;
}

export const apiService = {
  // ---------------------------------------------------------------------------
  // Auth
  // ---------------------------------------------------------------------------
  login: async (email: string, password: string): Promise<User> => {
    assertConfigured();
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });

    if (authError) {
      throw new Error(authError.message === 'Invalid login credentials' ? 'Credenciais inválidas' : authError.message);
    }

    if (!authData.user) {
      throw new Error('Credenciais inválidas');
    }

    const profile = await fetchProfile(authData.user.id);

    if (profile.status === 'pending') {
      await supabase.auth.signOut();
      throw new Error('Sua conta está pendente de aprovação');
    }
    if (profile.status === 'rejected') {
      await supabase.auth.signOut();
      throw new Error('Seu cadastro foi rejeitado. Entre em contato com a BRILAND.');
    }

    return profile;
  },

  register: async (
    userData: Partial<User> & { password?: string }
  ): Promise<User> => {
    assertConfigured();
    if (!userData.email || !userData.password) {
      throw new Error('Email e senha são obrigatórios');
    }

    const { data, error } = await supabase.auth.signUp({
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      options: {
        data: {
          nome: userData.nome ?? '',
          empresa: userData.empresa ?? null,
          cnpj: userData.cnpj ?? null,
          telefone: userData.telefone ?? null,
        },
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (!data.user) {
      throw new Error('Não foi possível criar a conta');
    }

    // Perfil criado pelo trigger; busca para retorno
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profileError) {
      throw new Error(profileError.message);
    }

    if (profile) {
      return mapUser(profile as DbUser);
    }

    return {
      id: data.user.id,
      nome: userData.nome ?? '',
      email: userData.email,
      empresa: userData.empresa,
      cnpj: userData.cnpj,
      telefone: userData.telefone,
      role: 'user',
      status: 'pending',
      createdAt: new Date(),
    };
  },

  resetPassword: async (email: string): Promise<void> => {
    assertConfigured();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase());
    if (error) {
      throw new Error(error.message);
    }
  },

  getSessionProfile: async (): Promise<User | null> => {
    if (!isSupabaseConfigured) return null;
    const { data: sessionData } = await withTimeout(supabase.auth.getSession(), 5000);
    if (!sessionData.session?.user) {
      return null;
    }
    try {
      return await fetchProfile(sessionData.session.user.id);
    } catch {
      return null;
    }
  },

  logout: async (): Promise<void> => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
  },

  // ---------------------------------------------------------------------------
  // Products
  // ---------------------------------------------------------------------------
  getProducts: async (): Promise<Product[]> => {
    assertConfigured();
    const { data, error } = await withTimeout(
      supabase.from('products').select('*').order('nome'),
      10000
    );

    if (error) throw new Error(error.message);
    return (data as DbProduct[]).map(mapProduct);
  },

  getProductById: async (id: string): Promise<Product | null> => {
    assertConfigured();
    const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();

    if (error) throw new Error(error.message);
    return data ? mapProduct(data as DbProduct) : null;
  },

  searchProducts: async (query: string): Promise<Product[]> => {
    const products = await apiService.getProducts();
    return products.filter((p) => p.nome.toLowerCase().includes(query.toLowerCase()));
  },

  createProduct: async (product: Partial<Product>): Promise<Product> => {
    assertConfigured();
    const imagens = await resolveProductImages(product.imagens ?? []);
    const payload = { ...productToDb(product), imagens };

    const { data, error } = await supabase.from('products').insert(payload).select().single();

    if (error) throw new Error(error.message);
    return mapProduct(data as DbProduct);
  },

  updateProduct: async (id: string, updates: Partial<Product>): Promise<Product> => {
    assertConfigured();
    const payload = productToDb(updates);
    if (updates.imagens) {
      payload.imagens = await resolveProductImages(updates.imagens);
    }

    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapProduct(data as DbProduct);
  },

  deleteProduct: async (id: string): Promise<void> => {
    assertConfigured();
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // ---------------------------------------------------------------------------
  // Categories
  // ---------------------------------------------------------------------------
  getCategories: async (): Promise<Category[]> => {
    assertConfigured();
    const { data, error } = await withTimeout(
      supabase.from('categories').select('*').order('nome'),
      10000
    );

    if (error) throw new Error(error.message);
    return (data as DbCategory[]).map(mapCategory);
  },

  createCategory: async (category: Partial<Category>): Promise<Category> => {
    assertConfigured();
    const { data, error } = await supabase
      .from('categories')
      .insert({
        nome: category.nome,
        descricao: category.descricao ?? null,
        imagem: category.imagem ?? null,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapCategory(data as DbCategory);
  },

  updateCategory: async (id: string, updates: Partial<Category>): Promise<Category> => {
    assertConfigured();
    const { data, error } = await supabase
      .from('categories')
      .update({
        nome: updates.nome,
        descricao: updates.descricao,
        imagem: updates.imagem,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapCategory(data as DbCategory);
  },

  deleteCategory: async (id: string): Promise<void> => {
    assertConfigured();
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // ---------------------------------------------------------------------------
  // Users (admin)
  // ---------------------------------------------------------------------------
  getUsers: async (): Promise<User[]> => {
    assertConfigured();
    const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data as DbUser[]).map(mapUser);
  },

  getPendingUsers: async (): Promise<User[]> => {
    const users = await apiService.getUsers();
    return users.filter((u) => u.status === 'pending');
  },

  approveUser: async (id: string): Promise<User> => {
    assertConfigured();
    const { data, error } = await supabase
      .from('users')
      .update({ status: 'approved' })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapUser(data as DbUser);
  },

  rejectUser: async (id: string): Promise<User> => {
    assertConfigured();
    const { data, error } = await supabase
      .from('users')
      .update({ status: 'rejected' })
      .eq('id', id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapUser(data as DbUser);
  },

  deleteUser: async (id: string): Promise<void> => {
    assertConfigured();
    const { error } = await supabase.rpc('admin_delete_user', { target_id: id });
    if (error) throw new Error(error.message);
  },

  // ---------------------------------------------------------------------------
  // Contacts
  // ---------------------------------------------------------------------------
  sendContact: async (contact: Partial<Contact>): Promise<Contact> => {
    assertConfigured();
    const { data, error } = await supabase
      .from('contacts')
      .insert({
        nome: contact.nome,
        empresa: contact.empresa ?? null,
        telefone: contact.telefone,
        email: contact.email,
        mensagem: contact.mensagem,
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return mapContact(data as DbContact);
  },
};

export { supabase };
