# Configuração Supabase — BRILAND Catálogo

Projeto: **abfoyzfnimowgbsgbflw**  
URL: `https://abfoyzfnimowgbsgbflw.supabase.co`

## 1. Aplicar migrations no banco (obrigatório)

O Supabase está zerado até você rodar o SQL abaixo.

### Opção A — Supabase CLI (recomendado)

```bash
npm install -g supabase
supabase login
cd C:\Users\Jonatas\Projects\Briland-Catalogo
supabase link --project-ref abfoyzfnimowgbsgbflw
supabase db push
```

### Opção B — SQL Editor (Dashboard)

1. Abra [Supabase Dashboard](https://supabase.com/dashboard/project/abfoyzfnimowgbsgbflw/sql/new)
2. Execute **na ordem**, um arquivo por vez em `supabase/migrations/`:
   - `20250601120000_initial_schema.sql`
   - `20250601120001_storage.sql`
   - `20250601120002_seed_categories.sql`
   - `20250601120003_user_privilege_guard.sql`
   - `20250601120004_admin_delete_user.sql`

### Opção C — GitHub

Se o projeto Supabase está ligado ao repo, faça push desta branch; configure **Database Migrations** no Supabase para aplicar `supabase/migrations/`.

---

## 2. Criar usuário administrador

1. **Authentication → Users → Add user**  
   - Email: `admin@briland.com` (ou o seu)  
   - Senha: defina uma senha forte  

2. **SQL Editor**:

```sql
update public.users
set role = 'admin', status = 'approved', nome = 'Administrador BRILAND'
where email = 'admin@briland.com';
```

> O trigger `handle_new_user` cria a linha em `public.users` ao adicionar no Auth.

---

## 3. Auth (Dashboard)

**Authentication → Providers → Email**

- Habilitar Email  
- Para testes: desligar **Confirm email**  
- Em produção: ligar confirmação de e-mail  

**Authentication → URL configuration**

- Site URL: `briland://`  
- Redirect URLs: `briland://**`, `exp://**`

---

## 4. App Expo

```bash
cd frontend
cp .env.example .env   # já existe .env local com as chaves
npm install
npx expo start
```

Variáveis necessárias:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

---

## 5. O que foi criado no banco

| Recurso | Descrição |
|---------|-----------|
| `users` | Perfil B2B (ligado ao Auth) |
| `categories` | Linhas de produtos |
| `products` | Catálogo |
| `contacts` | Formulário de contato |
| `push_tokens` | Tokens Expo (push futuro) |
| RLS | Visitante, usuário aprovado e admin |
| Storage `product-images` | Fotos públicas; upload só admin |
| Seed | 9 categorias automotivas |

---

## 6. Fluxo de cadastro

1. Usuário se cadastra no app → `auth.signUp` + trigger → `status = pending`  
2. Admin aprova em **Admin → Usuários**  
3. Usuário faz login → vê preços e estoque  

---

## 7. Próximos passos (não feitos ainda)

- [ ] Push notifications (salvar token em `push_tokens`)  
- [ ] Tela admin de mensagens (`contacts`)  
- [ ] Edge Function para envio de push na aprovação  
