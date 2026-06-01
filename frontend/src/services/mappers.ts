import { Category, Contact, Product, User } from '../types';

export type DbUser = {
  id: string;
  nome: string;
  email: string;
  empresa: string | null;
  cnpj: string | null;
  telefone: string | null;
  role: 'admin' | 'user';
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
};

export type DbCategory = {
  id: string;
  nome: string;
  imagem: string | null;
  descricao: string | null;
  created_at: string;
};

export type DbProduct = {
  id: string;
  nome: string;
  descricao: string;
  descricao_curta: string | null;
  categoria_id: string | null;
  preco: number | null;
  sku: string;
  estoque: number;
  destaque: boolean;
  liquidacao: boolean;
  lancamento: boolean;
  visitante_visivel: boolean;
  imagens: string[];
  aplicacoes: string | null;
  especificacoes: string | null;
  created_at: string;
};

export type DbContact = {
  id: string;
  nome: string;
  empresa: string | null;
  telefone: string;
  email: string;
  mensagem: string;
  created_at: string;
};

export function mapUser(row: DbUser): User {
  return {
    id: row.id,
    nome: row.nome,
    email: row.email,
    empresa: row.empresa ?? undefined,
    cnpj: row.cnpj ?? undefined,
    telefone: row.telefone ?? undefined,
    role: row.role,
    status: row.status,
    createdAt: new Date(row.created_at),
  };
}

export function mapCategory(row: DbCategory): Category {
  return {
    id: row.id,
    nome: row.nome,
    imagem: row.imagem ?? '',
    descricao: row.descricao ?? undefined,
    createdAt: new Date(row.created_at),
  };
}

export function mapProduct(row: DbProduct): Product {
  return {
    id: row.id,
    nome: row.nome,
    descricao: row.descricao,
    descricao_curta: row.descricao_curta ?? '',
    categoria_id: row.categoria_id ?? '',
    preco: row.preco != null ? Number(row.preco) : undefined,
    sku: row.sku,
    estoque: row.estoque,
    destaque: row.destaque,
    liquidacao: row.liquidacao,
    lancamento: row.lancamento,
    visitante_visivel: row.visitante_visivel,
    imagens: row.imagens ?? [],
    aplicacoes: row.aplicacoes ?? undefined,
    especificacoes: row.especificacoes ?? undefined,
    createdAt: new Date(row.created_at),
  };
}

export function mapContact(row: DbContact): Contact {
  return {
    id: row.id,
    nome: row.nome,
    empresa: row.empresa ?? undefined,
    telefone: row.telefone,
    email: row.email,
    mensagem: row.mensagem,
    createdAt: new Date(row.created_at),
  };
}

export function productToDb(product: Partial<Product>): Record<string, unknown> {
  return {
    nome: product.nome,
    descricao: product.descricao ?? '',
    descricao_curta: product.descricao_curta ?? '',
    categoria_id: product.categoria_id || null,
    preco: product.preco ?? null,
    sku: product.sku,
    estoque: product.estoque ?? 0,
    destaque: product.destaque ?? false,
    liquidacao: product.liquidacao ?? false,
    lancamento: product.lancamento ?? false,
    visitante_visivel: product.visitante_visivel ?? true,
    imagens: product.imagens ?? [],
    aplicacoes: product.aplicacoes ?? null,
    especificacoes: product.especificacoes ?? null,
  };
}
