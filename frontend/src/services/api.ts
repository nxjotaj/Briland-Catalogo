import axios from 'axios';
import { User, Product, Category, Contact } from '../types';
import { storage } from '../utils/storage';

const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL || '';

const api = axios.create({
  baseURL: `${BACKEND_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ============== MOCK DATA ==============
// Storage keys for mock persistence
const MOCK_KEYS = {
  PRODUCTS: 'mock_products',
  CATEGORIES: 'mock_categories',
  USERS: 'mock_users',
  CONTACTS: 'mock_contacts',
};

const defaultCategories: Category[] = [
  { id: '1', nome: 'Palhetas', descricao: 'Palhetas de limpador de para-brisa', imagem: '', createdAt: new Date() },
  { id: '2', nome: 'Pneus', descricao: 'Pneus para todos os tipos de veículos', imagem: '', createdAt: new Date() },
  { id: '3', nome: 'Acessórios', descricao: 'Acessórios automotivos diversos', imagem: '', createdAt: new Date() },
  { id: '4', nome: 'Lâmpadas', descricao: 'Lâmpadas automotivas LED e halógenas', imagem: '', createdAt: new Date() },
  { id: '5', nome: 'Amortecedores', descricao: 'Amortecedores de porta malas', imagem: '', createdAt: new Date() },
  { id: '6', nome: 'Buzinas', descricao: 'Buzinas automotivas', imagem: '', createdAt: new Date() },
  { id: '7', nome: 'Ferramentas', descricao: 'Ferramentas automotivas profissionais', imagem: '', createdAt: new Date() },
  { id: '8', nome: 'Elétrica', descricao: 'Componentes elétricos', imagem: '', createdAt: new Date() },
  { id: '9', nome: 'Lubrificantes', descricao: 'Óleos e lubrificantes', imagem: '', createdAt: new Date() },
];

const defaultProducts: Product[] = [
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

const defaultUsers: User[] = [
  {
    id: 'admin-1',
    nome: 'Administrador BRILAND',
    email: 'admin@briland.com',
    empresa: 'BRILAND',
    cnpj: '00.000.000/0001-00',
    telefone: '(21) 97363-6891',
    role: 'admin',
    status: 'approved',
    createdAt: new Date(),
  },
  {
    id: 'user-1',
    nome: 'Usuário Teste',
    email: 'usuario@teste.com',
    empresa: 'Empresa Teste LTDA',
    cnpj: '00.000.000/0001-99',
    telefone: '(21) 99999-9999',
    role: 'user',
    status: 'approved',
    createdAt: new Date(),
  },
  {
    id: 'user-pending-1',
    nome: 'João da Silva',
    email: 'joao@empresa.com',
    empresa: 'Auto Peças Silva',
    cnpj: '12.345.678/0001-90',
    telefone: '(21) 98888-7777',
    role: 'user',
    status: 'pending',
    createdAt: new Date(),
  },
  {
    id: 'user-pending-2',
    nome: 'Maria Oliveira',
    email: 'maria@autocenter.com',
    empresa: 'Auto Center Oliveira',
    cnpj: '98.765.432/0001-10',
    telefone: '(21) 97777-6666',
    role: 'user',
    status: 'pending',
    createdAt: new Date(),
  },
];

// Initialize mock storage
let mockProducts: Product[] = [...defaultProducts];
let mockCategoriesArr: Category[] = [...defaultCategories];
let mockUsers: User[] = [...defaultUsers];
let mockContacts: Contact[] = [];

const loadMockData = async () => {
  // Skip on SSR
  if (typeof window === 'undefined') return;
  
  try {
    const storedProducts = await storage.getItem(MOCK_KEYS.PRODUCTS, '');
    const storedCategories = await storage.getItem(MOCK_KEYS.CATEGORIES, '');
    const storedUsers = await storage.getItem(MOCK_KEYS.USERS, '');

    if (storedProducts && typeof storedProducts === 'string' && storedProducts.length > 0) {
      mockProducts = JSON.parse(storedProducts);
    }
    if (storedCategories && typeof storedCategories === 'string' && storedCategories.length > 0) {
      mockCategoriesArr = JSON.parse(storedCategories);
    }
    if (storedUsers && typeof storedUsers === 'string' && storedUsers.length > 0) {
      mockUsers = JSON.parse(storedUsers);
    }
  } catch (e) {
    console.warn('Failed to load mock data', e);
  }
};

const saveProducts = async () => {
  if (typeof window === 'undefined') return;
  await storage.setItem(MOCK_KEYS.PRODUCTS, JSON.stringify(mockProducts));
};

const saveCategories = async () => {
  if (typeof window === 'undefined') return;
  await storage.setItem(MOCK_KEYS.CATEGORIES, JSON.stringify(mockCategoriesArr));
};

const saveUsers = async () => {
  if (typeof window === 'undefined') return;
  await storage.setItem(MOCK_KEYS.USERS, JSON.stringify(mockUsers));
};

// Load on import (only on client)
if (typeof window !== 'undefined') {
  loadMockData();
}

export const mockCategories = defaultCategories;
export const mockProductsList = defaultProducts;

// ============== API SERVICE ==============
export const apiService = {
  // Auth
  login: async (email: string, password: string): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const emailLower = email.toLowerCase().trim();

    if (emailLower === 'admin@briland.com' && password === 'admin123') {
      return mockUsers.find(u => u.email === emailLower) || defaultUsers[0];
    }
    if (emailLower === 'usuario@teste.com' && password === 'teste123') {
      return mockUsers.find(u => u.email === emailLower) || defaultUsers[1];
    }

    // Check registered users
    const found = mockUsers.find(u => u.email === emailLower);
    if (found && found.status === 'approved' && password.length >= 6) {
      return found;
    }
    if (found && found.status === 'pending') {
      throw new Error('Sua conta está pendente de aprovação');
    }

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
    await new Promise(resolve => setTimeout(resolve, 500));
    const newUser: User = {
      id: 'user-' + Date.now(),
      nome: userData.nome || '',
      email: userData.email || '',
      empresa: userData.empresa,
      cnpj: userData.cnpj,
      telefone: userData.telefone,
      role: 'user',
      status: 'pending',
      createdAt: new Date(),
    };
    mockUsers.push(newUser);
    await saveUsers();
    return newUser;
  },

  // ============== PRODUCTS CRUD ==============
  getProducts: async (): Promise<Product[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return [...mockProducts];
  },

  getProductById: async (id: string): Promise<Product | null> => {
    return mockProducts.find(p => p.id === id) || null;
  },

  searchProducts: async (query: string): Promise<Product[]> => {
    return mockProducts.filter(p =>
      p.nome.toLowerCase().includes(query.toLowerCase())
    );
  },

  createProduct: async (product: Partial<Product>): Promise<Product> => {
    const newProduct: Product = {
      id: 'prod-' + Date.now(),
      nome: product.nome || '',
      descricao: product.descricao || '',
      descricao_curta: product.descricao_curta || '',
      categoria_id: product.categoria_id || '',
      preco: product.preco,
      sku: product.sku || '',
      estoque: product.estoque || 0,
      destaque: product.destaque || false,
      liquidacao: product.liquidacao || false,
      lancamento: product.lancamento || false,
      visitante_visivel: product.visitante_visivel ?? true,
      imagens: product.imagens || [],
      aplicacoes: product.aplicacoes,
      especificacoes: product.especificacoes,
      createdAt: new Date(),
    };
    mockProducts.push(newProduct);
    await saveProducts();
    return newProduct;
  },

  updateProduct: async (id: string, updates: Partial<Product>): Promise<Product> => {
    const index = mockProducts.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Produto não encontrado');
    mockProducts[index] = { ...mockProducts[index], ...updates };
    await saveProducts();
    return mockProducts[index];
  },

  deleteProduct: async (id: string): Promise<void> => {
    mockProducts = mockProducts.filter(p => p.id !== id);
    await saveProducts();
  },

  // ============== CATEGORIES CRUD ==============
  getCategories: async (): Promise<Category[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return [...mockCategoriesArr];
  },

  createCategory: async (category: Partial<Category>): Promise<Category> => {
    const newCategory: Category = {
      id: 'cat-' + Date.now(),
      nome: category.nome || '',
      descricao: category.descricao,
      imagem: category.imagem || '',
      createdAt: new Date(),
    };
    mockCategoriesArr.push(newCategory);
    await saveCategories();
    return newCategory;
  },

  updateCategory: async (id: string, updates: Partial<Category>): Promise<Category> => {
    const index = mockCategoriesArr.findIndex(c => c.id === id);
    if (index === -1) throw new Error('Categoria não encontrada');
    mockCategoriesArr[index] = { ...mockCategoriesArr[index], ...updates };
    await saveCategories();
    return mockCategoriesArr[index];
  },

  deleteCategory: async (id: string): Promise<void> => {
    mockCategoriesArr = mockCategoriesArr.filter(c => c.id !== id);
    await saveCategories();
  },

  // ============== USERS CRUD ==============
  getUsers: async (): Promise<User[]> => {
    await new Promise(resolve => setTimeout(resolve, 200));
    return [...mockUsers];
  },

  getPendingUsers: async (): Promise<User[]> => {
    return mockUsers.filter(u => u.status === 'pending');
  },

  approveUser: async (id: string): Promise<User> => {
    const index = mockUsers.findIndex(u => u.id === id);
    if (index === -1) throw new Error('Usuário não encontrado');
    mockUsers[index].status = 'approved';
    await saveUsers();
    return mockUsers[index];
  },

  rejectUser: async (id: string): Promise<User> => {
    const index = mockUsers.findIndex(u => u.id === id);
    if (index === -1) throw new Error('Usuário não encontrado');
    mockUsers[index].status = 'rejected';
    await saveUsers();
    return mockUsers[index];
  },

  deleteUser: async (id: string): Promise<void> => {
    mockUsers = mockUsers.filter(u => u.id !== id);
    await saveUsers();
  },

  // Contact
  sendContact: async (contact: Partial<Contact>): Promise<Contact> => {
    const newContact: Contact = {
      id: Date.now().toString(),
      nome: contact.nome || '',
      empresa: contact.empresa,
      telefone: contact.telefone || '',
      email: contact.email || '',
      mensagem: contact.mensagem || '',
      createdAt: new Date(),
    };
    mockContacts.push(newContact);
    return newContact;
  },
};

export default api;
