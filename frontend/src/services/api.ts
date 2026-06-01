import axios from 'axios';
import { User, Product, Category, Contact } from '../types';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Mock data for initial development
export const mockCategories: Category[] = [
  {
    id: '1',
    nome: 'Palhetas',
    descricao: 'Palhetas de limpador de para-brisa',
    imagem: '',
    createdAt: new Date(),
  },
  {
    id: '2',
    nome: 'Pneus',
    descricao: 'Pneus para todos os tipos de veículos',
    imagem: '',
    createdAt: new Date(),
  },
  {
    id: '3',
    nome: 'Acessórios',
    descricao: 'Acessórios automotivos diversos',
    imagem: '',
    createdAt: new Date(),
  },
  {
    id: '4',
    nome: 'Lâmpadas',
    descricao: 'Lâmpadas automotivas LED e halógenas',
    imagem: '',
    createdAt: new Date(),
  },
  {
    id: '5',
    nome: 'Amortecedores',
    descricao: 'Amortecedores de porta malas',
    imagem: '',
    createdAt: new Date(),
  },
  {
    id: '6',
    nome: 'Buzinas',
    descricao: 'Buzinas automotivas',
    imagem: '',
    createdAt: new Date(),
  },
  {
    id: '7',
    nome: 'Ferramentas',
    descricao: 'Ferramentas automotivas profissionais',
    imagem: '',
    createdAt: new Date(),
  },
  {
    id: '8',
    nome: 'Elétrica',
    descricao: 'Componentes elétricos',
    imagem: '',
    createdAt: new Date(),
  },
  {
    id: '9',
    nome: 'Lubrificantes',
    descricao: 'Óleos e lubrificantes',
    imagem: '',
    createdAt: new Date(),
  },
];

export const mockProducts: Product[] = [
  {
    id: '1',
    nome: 'Palheta Dianteira Universal 24"',
    descricao_curta: 'Palheta universal de alta qualidade',
    descricao: 'Palheta de limpador de para-brisa dianteira universal com 24 polegadas. Tecnologia de última geração para limpeza perfeita em qualquer condição climática.',
    categoria_id: '1',
    preco: 89.90,
    sku: 'PAL-UNI-24',
    estoque: 150,
    destaque: true,
    liquidacao: false,
    lancamento: true,
    visitante_visivel: true,
    imagens: [],
    aplicacoes: 'Universal para diversos modelos',
    especificacoes: 'Tamanho: 24", Material: Borracha premium, Garantia: 12 meses',
    createdAt: new Date(),
  },
  {
    id: '2',
    nome: 'Pneu 175/70 R14',
    descricao_curta: 'Pneu de alta performance',
    descricao: 'Pneu radial 175/70 R14 com excelente aderência e durabilidade. Perfeito para carros compactos e médios.',
    categoria_id: '2',
    preco: 329.90,
    sku: 'PNE-175-70-14',
    estoque: 80,
    destaque: false,
    liquidacao: true,
    lancamento: false,
    visitante_visivel: true,
    imagens: [],
    aplicacoes: 'Gol, Palio, Uno, Celta',
    especificacoes: 'Medida: 175/70 R14, Índice de carga: 84, Índice de velocidade: T',
    createdAt: new Date(),
  },
];

// API Service (prepared for Supabase integration)
export const apiService = {
  // Auth
  login: async (email: string, password: string): Promise<User> => {
    // Mock implementation - reconhece usuários de teste
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const emailLower = email.toLowerCase().trim();
    
    // Admin user
    if (emailLower === 'admin@briland.com' && password === 'admin123') {
      return {
        id: 'admin-1',
        nome: 'Administrador BRILAND',
        email: emailLower,
        empresa: 'BRILAND',
        cnpj: '00.000.000/0001-00',
        telefone: '(21) 97363-6891',
        role: 'admin',
        status: 'approved',
        createdAt: new Date(),
      };
    }
    
    // Regular approved user
    if (emailLower === 'usuario@teste.com' && password === 'teste123') {
      return {
        id: 'user-1',
        nome: 'Usuário Teste',
        email: emailLower,
        empresa: 'Empresa Teste LTDA',
        cnpj: '00.000.000/0001-99',
        telefone: '(21) 99999-9999',
        role: 'user',
        status: 'approved',
        createdAt: new Date(),
      };
    }
    
    // Qualquer outro usuário (para fins de demo)
    if (password.length >= 6) {
      return {
        id: 'user-' + Date.now(),
        nome: 'Usuário Demo',
        email: emailLower,
        role: 'user',
        status: 'approved',
        createdAt: new Date(),
      };
    }
    
    throw new Error('Credenciais inválidas');
  },
  
  register: async (userData: Partial<User>): Promise<User> => {
    // Mock implementation
    return {
      id: '2',
      ...userData,
      role: 'user',
      status: 'pending',
      createdAt: new Date(),
    } as User;
  },
  
  // Products
  getProducts: async (): Promise<Product[]> => {
    return mockProducts;
  },
  
  getProductById: async (id: string): Promise<Product | null> => {
    return mockProducts.find(p => p.id === id) || null;
  },
  
  searchProducts: async (query: string): Promise<Product[]> => {
    return mockProducts.filter(p => 
      p.nome.toLowerCase().includes(query.toLowerCase())
    );
  },
  
  // Categories
  getCategories: async (): Promise<Category[]> => {
    return mockCategories;
  },
  
  // Contact
  sendContact: async (contact: Partial<Contact>): Promise<Contact> => {
    return {
      id: Date.now().toString(),
      ...contact,
      createdAt: new Date(),
    } as Contact;
  },
};

export default api;