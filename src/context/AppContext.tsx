import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Product, Customer, Order, Supplier, AppSettings } from '../types';
import {
  initialProducts,
  initialCustomers,
  initialOrders,
  initialSuppliers,
  defaultSettings,
} from '../data/mockData';

interface AppContextType {
  products: Product[];
  customers: Customer[];
  orders: Order[];
  suppliers: Supplier[];
  settings: AppSettings;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  addOrder: (order: Order) => void;
  updateProductStock: (productId: string, delta: number) => void;
  discoverFeature: (featureId: string) => void;
  hasDiscovered: (featureId: string) => boolean;
  toast: ToastMessage | null;
  showToast: (message: string, type?: ToastType) => void;
}

type ToastType = 'success' | 'error' | 'info' | 'warning';
interface ToastMessage {
  message: string;
  type: ToastType;
  id: number;
}

const AppContext = createContext<AppContextType | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => load('mashtela_products', initialProducts));
  const [customers, setCustomers] = useState<Customer[]>(() => load('mashtela_customers', initialCustomers));
  const [orders, setOrders] = useState<Order[]>(() => load('mashtela_orders', initialOrders));
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => load('mashtela_suppliers', initialSuppliers));
  const [settings, setSettings] = useState<AppSettings>(() => load('mashtela_settings', defaultSettings));
  const [toast, setToast] = useState<ToastMessage | null>(null);
  let toastId = 0;

  useEffect(() => { localStorage.setItem('mashtela_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('mashtela_customers', JSON.stringify(customers)); }, [customers]);
  useEffect(() => { localStorage.setItem('mashtela_orders', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('mashtela_suppliers', JSON.stringify(suppliers)); }, [suppliers]);
  useEffect(() => { localStorage.setItem('mashtela_settings', JSON.stringify(settings)); }, [settings]);

  const showToast = (message: string, type: ToastType = 'success') => {
    const id = ++toastId;
    setToast({ message, type, id });
    setTimeout(() => setToast(t => (t?.id === id ? null : t)), 3500);
  };

  const addOrder = (order: Order) => {
    setOrders(prev => [order, ...prev]);
    order.items.forEach(item => updateProductStock(item.productId, -item.quantity));
    setSettings(s => ({ ...s, nextInvoiceNumber: s.nextInvoiceNumber + 1 }));
  };

  const updateProductStock = (productId: string, delta: number) => {
    setProducts(prev =>
      prev.map(p => p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta), updatedAt: new Date().toISOString().split('T')[0] } : p)
    );
  };

  const discoverFeature = (featureId: string) => {
    setSettings(s => ({
      ...s,
      featuresDiscovered: s.featuresDiscovered.includes(featureId)
        ? s.featuresDiscovered
        : [...s.featuresDiscovered, featureId],
    }));
  };

  const hasDiscovered = (featureId: string) => settings.featuresDiscovered.includes(featureId);

  return (
    <AppContext.Provider value={{
      products, customers, orders, suppliers, settings,
      setProducts, setCustomers, setOrders, setSuppliers, setSettings,
      addOrder, updateProductStock, discoverFeature, hasDiscovered,
      toast, showToast,
    }}>
      {children}
      {toast && <ToastNotification toast={toast} onClose={() => setToast(null)} />}
    </AppContext.Provider>
  );
}

function ToastNotification({ toast, onClose }: { toast: ToastMessage; onClose: () => void }) {
  const colors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    warning: 'bg-amber-500',
    info: 'bg-blue-600',
  };
  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 ${colors[toast.type]} text-white px-6 py-3 rounded-xl shadow-lg flex items-center gap-3 text-sm font-medium`}>
      {toast.message}
      <button onClick={onClose} className="opacity-70 hover:opacity-100 mr-2">✕</button>
    </div>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
