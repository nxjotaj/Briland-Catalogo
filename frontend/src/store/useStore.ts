import { create } from 'zustand';
import { User, Product, Category } from '../types';

interface AppState {
  // User & Auth
  user: User | null;
  isAuthenticated: boolean;
  isVisitor: boolean;
  setUser: (user: User | null) => void;
  setVisitorMode: (isVisitor: boolean) => void;
  logout: () => void;
  
  // Products
  products: Product[];
  setProducts: (products: Product[]) => void;
  
  // Categories
  categories: Category[];
  setCategories: (categories: Category[]) => void;
  
  // Search & Filters
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (categoryId: string | null) => void;
  
  // Loading states
  loading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  // User & Auth
  user: null,
  isAuthenticated: false,
  isVisitor: false,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setVisitorMode: (isVisitor) => set({ isVisitor }),
  logout: () => set({ user: null, isAuthenticated: false, isVisitor: false }),
  
  // Products
  products: [],
  setProducts: (products) => set({ products }),
  
  // Categories
  categories: [],
  setCategories: (categories) => set({ categories }),
  
  // Search & Filters
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
  selectedCategory: null,
  setSelectedCategory: (categoryId) => set({ selectedCategory: categoryId }),
  
  // Loading
  loading: false,
  setLoading: (loading) => set({ loading }),
}));