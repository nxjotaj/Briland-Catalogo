export interface User {
  id: string;
  nome: string;
  email: string;
  empresa?: string;
  cnpj?: string;
  telefone?: string;
  role: 'admin' | 'user' | 'visitor';
  status: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
}

export interface Category {
  id: string;
  nome: string;
  imagem: string; // base64
  descricao?: string;
  createdAt: Date;
}

export interface Product {
  id: string;
  nome: string;
  descricao: string;
  descricao_curta: string;
  categoria_id: string;
  categoria?: Category;
  preco?: number;
  sku: string;
  estoque?: number;
  destaque: boolean;
  liquidacao: boolean;
  lancamento: boolean;
  visitante_visivel: boolean;
  imagens: string[]; // base64 array
  aplicacoes?: string;
  especificacoes?: string;
  createdAt: Date;
}

export interface Contact {
  id: string;
  nome: string;
  empresa?: string;
  telefone: string;
  email: string;
  mensagem: string;
  createdAt: Date;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isVisitor: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: Partial<User> & { password?: string }) => Promise<void>;
  logout: () => void;
  setVisitorMode: () => void;
  loading: boolean;
}