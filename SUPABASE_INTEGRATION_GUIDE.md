# Guia de Integração Supabase - BRILAND

## 📋 Pré-requisitos

1. Criar projeto no Supabase (https://supabase.com)
2. Obter credenciais:
   - Project URL
   - Anon Key

## 🔧 Configuração

### 1. Instalar Dependências
```bash
cd /app/frontend
yarn expo install @supabase/supabase-js
```

### 2. Configurar .env
```env
EXPO_PUBLIC_SUPABASE_URL=sua_url_do_projeto
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key
```

### 3. Criar Cliente Supabase
Arquivo: `/app/frontend/src/services/supabase.ts`
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

## 🗄️ Estrutura do Banco de Dados

### Tabela: users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  empresa TEXT,
  cnpj TEXT,
  telefone TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'user', 'visitor')),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- RLS Policies
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own data"
  ON users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all users"
  ON users FOR SELECT
  USING (
    auth.jwt() ->> 'role' = 'admin'
  );
```

### Tabela: categories
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  descricao TEXT,
  imagem TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- RLS Policies
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read categories"
  ON categories FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Only admins can modify categories"
  ON categories FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');
```

### Tabela: products
```sql
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  descricao TEXT NOT NULL,
  descricao_curta TEXT,
  categoria_id UUID REFERENCES categories(id),
  preco DECIMAL(10,2),
  sku TEXT UNIQUE NOT NULL,
  estoque INTEGER DEFAULT 0,
  destaque BOOLEAN DEFAULT false,
  liquidacao BOOLEAN DEFAULT false,
  lancamento BOOLEAN DEFAULT false,
  visitante_visivel BOOLEAN DEFAULT true,
  imagens TEXT[],
  aplicacoes TEXT,
  especificacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_products_categoria ON products(categoria_id);
CREATE INDEX idx_products_destaque ON products(destaque);
CREATE INDEX idx_products_liquidacao ON products(liquidacao);

-- RLS Policies
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read products"
  ON products FOR SELECT
  TO authenticated, anon
  USING (true);

CREATE POLICY "Only admins can modify products"
  ON products FOR ALL
  USING (auth.jwt() ->> 'role' = 'admin');
```

### Tabela: contacts
```sql
CREATE TABLE contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome TEXT NOT NULL,
  empresa TEXT,
  telefone TEXT NOT NULL,
  email TEXT NOT NULL,
  mensagem TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- RLS Policies
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create contact"
  ON contacts FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Admins can read contacts"
  ON contacts FOR SELECT
  USING (auth.jwt() ->> 'role' = 'admin');
```

## 🔐 Autenticação

### Atualizar api.ts para usar Supabase

```typescript
import { supabase } from './supabase';

export const apiService = {
  // Auth
  login: async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data.user;
  },

  register: async (userData: Partial<User>) => {
    const { data, error } = await supabase.auth.signUp({
      email: userData.email!,
      password: userData.password!,
      options: {
        data: {
          nome: userData.nome,
          empresa: userData.empresa,
          cnpj: userData.cnpj,
          telefone: userData.telefone,
        },
      },
    });
    if (error) throw error;
    
    // Insert into users table
    const { error: insertError } = await supabase
      .from('users')
      .insert({
        id: data.user!.id,
        ...userData,
        role: 'user',
        status: 'pending',
      });
    
    if (insertError) throw insertError;
    return data.user;
  },

  // Products
  getProducts: async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*, categoria:categories(*)');
    if (error) throw error;
    return data;
  },

  getProductById: async (id: string) => {
    const { data, error } = await supabase
      .from('products')
      .select('*, categoria:categories(*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  // Categories
  getCategories: async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('nome');
    if (error) throw error;
    return data;
  },

  // Contacts
  sendContact: async (contact: Partial<Contact>) => {
    const { data, error } = await supabase
      .from('contacts')
      .insert(contact)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
```

## 📦 Storage para Imagens

### Criar Bucket
1. No Supabase Dashboard, vá em Storage
2. Crie um bucket chamado "product-images"
3. Configure políticas públicas de leitura

### Upload de Imagens
```typescript
export const uploadImage = async (file: File, folder: string) => {
  const fileName = `${Date.now()}_${file.name}`;
  const filePath = `${folder}/${fileName}`;

  const { data, error } = await supabase.storage
    .from('product-images')
    .upload(filePath, file);

  if (error) throw error;

  const { data: urlData } = supabase.storage
    .from('product-images')
    .getPublicUrl(filePath);

  return urlData.publicUrl;
};
```

## 🔔 Notificações Push (Opcional)

### Configurar Edge Function
```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

serve(async (req) => {
  const { userId, title, body } = await req.json();
  
  // Enviar notificação via Expo Push
  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      to: userPushToken,
      title,
      body,
    }),
  });

  return new Response(JSON.stringify({ success: true }));
});
```

## ✅ Checklist de Integração

- [ ] Criar projeto Supabase
- [ ] Configurar credenciais no .env
- [ ] Criar todas as tabelas
- [ ] Configurar RLS policies
- [ ] Criar bucket de storage
- [ ] Atualizar api.ts com funções Supabase
- [ ] Testar autenticação
- [ ] Testar CRUD de produtos
- [ ] Testar upload de imagens
- [ ] Popular categorias iniciais
- [ ] Criar usuário admin inicial
- [ ] Testar fluxo completo

## 📚 Documentação Oficial
- Supabase: https://supabase.com/docs
- Supabase JS Client: https://supabase.com/docs/reference/javascript
- Row Level Security: https://supabase.com/docs/guides/auth/row-level-security
