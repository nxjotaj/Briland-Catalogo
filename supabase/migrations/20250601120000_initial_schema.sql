-- BRILAND Catálogo: schema inicial, funções, trigger e RLS

-- =============================================================================
-- Tabelas
-- =============================================================================

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null,
  email text not null unique,
  empresa text,
  cnpj text,
  telefone text,
  role text not null default 'user'
    check (role in ('admin', 'user')),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text,
  imagem text,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  descricao text not null default '',
  descricao_curta text default '',
  categoria_id uuid references public.categories (id) on delete set null,
  preco numeric(10, 2),
  sku text not null unique,
  estoque integer not null default 0,
  destaque boolean not null default false,
  liquidacao boolean not null default false,
  lancamento boolean not null default false,
  visitante_visivel boolean not null default true,
  imagens text[] not null default '{}',
  aplicacoes text,
  especificacoes text,
  created_at timestamptz not null default now()
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  empresa text,
  telefone text not null,
  email text not null,
  mensagem text not null,
  created_at timestamptz not null default now()
);

create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  token text not null,
  platform text check (platform in ('ios', 'android', 'web')),
  created_at timestamptz not null default now(),
  unique (user_id, token)
);

create index idx_products_categoria on public.products (categoria_id);
create index idx_products_destaque on public.products (destaque);
create index idx_products_liquidacao on public.products (liquidacao);
create index idx_users_status on public.users (status);

-- =============================================================================
-- Funções auxiliares (security definer)
-- =============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    where u.id = auth.uid()
      and u.role = 'admin'
      and u.status = 'approved'
  );
$$;

create or replace function public.is_approved_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    where u.id = auth.uid()
      and u.status = 'approved'
  );
$$;

-- =============================================================================
-- Trigger: perfil ao cadastrar no Auth
-- =============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, nome, email, empresa, cnpj, telefone, role, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', ''),
    new.email,
    new.raw_user_meta_data ->> 'empresa',
    new.raw_user_meta_data ->> 'cnpj',
    new.raw_user_meta_data ->> 'telefone',
    'user',
    'pending'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- =============================================================================
-- Row Level Security
-- =============================================================================

alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.contacts enable row level security;
alter table public.push_tokens enable row level security;

-- users
create policy "users_select_own"
  on public.users for select
  using (auth.uid() = id);

create policy "users_update_own"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "admin_select_users"
  on public.users for select
  using (public.is_admin());

create policy "admin_update_users"
  on public.users for update
  using (public.is_admin());

create policy "admin_delete_users"
  on public.users for delete
  using (public.is_admin());

-- categories
create policy "categories_select_all"
  on public.categories for select
  to anon, authenticated
  using (true);

create policy "admin_insert_categories"
  on public.categories for insert
  with check (public.is_admin());

create policy "admin_update_categories"
  on public.categories for update
  using (public.is_admin());

create policy "admin_delete_categories"
  on public.categories for delete
  using (public.is_admin());

-- products
create policy "products_select_catalog"
  on public.products for select
  to anon, authenticated
  using (
    visitante_visivel = true
    or public.is_approved_user()
    or public.is_admin()
  );

create policy "admin_insert_products"
  on public.products for insert
  with check (public.is_admin());

create policy "admin_update_products"
  on public.products for update
  using (public.is_admin());

create policy "admin_delete_products"
  on public.products for delete
  using (public.is_admin());

-- contacts
create policy "contacts_insert_anyone"
  on public.contacts for insert
  to anon, authenticated
  with check (true);

create policy "admin_select_contacts"
  on public.contacts for select
  using (public.is_admin());

-- push_tokens
create policy "push_tokens_own"
  on public.push_tokens for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
