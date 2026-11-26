import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  collection, 
  doc, 
  onSnapshot, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp, 
  getDocs,
  getDoc,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { Product, Category, Order, StoreSettings, CartItem, AuditLog, OrderStatus } from '../types';
import { useAuth } from './AuthContext';

interface StoreContextType {
  settings: StoreSettings;
  products: Product[];
  categories: Category[];
  orders: Order[];
  auditLogs: AuditLog[];
  cart: CartItem[];
  loadingStore: boolean;
  addToCart: (product: Product, quantity?: number, selectedOption?: { name: string; priceModifier: number }) => void;
  removeFromCart: (productId: string, optionName?: string) => void;
  updateCartQuantity: (productId: string, quantity: number, optionName?: string) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
  createOrder: (characterName: string, playerId: string, paymentProofUrl?: string) => Promise<string>;
  updateOrderStatus: (orderId: string, status: OrderStatus, deliveryNotes?: string) => Promise<void>;
  saveProduct: (productData: Partial<Product>, productId?: string) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveCategory: (categoryData: Partial<Category>, categoryId?: string) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  updateStoreSettings: (newSettings: Partial<StoreSettings>) => Promise<void>;
  logAction: (action: string, details: string) => Promise<void>;
}

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'BELA VISTA RP STORE',
  logoUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=200&auto=format&fit=crop&q=80',
  bannerUrl: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1600&auto=format&fit=crop&q=80',
  primaryColor: '#dc2626', // red-600
  discordUrl: 'https://discord.gg/belavistarp',
  whatsapp: '+55 (11) 99999-9999',
  pixKey: 'financeiro@belavistarp.com.br',
  pixBeneficiary: 'Bela Vista RP Pagamentos LTDA',
  terms: 'Todas as doações e compras revertidas na loja são destinadas exclusivamente para a manutenção e melhoria do servidor Bela Vista RP. O reembolso não é permitido após a entrega do produto.',
  deliveryRules: 'A entrega dos itens (VIP, veículos, dinheiro) é realizada manualmente pela equipe administrativa dentro do jogo em até 24 horas úteis após a confirmação do pagamento do Pix.',
  announcement: '🔥 PROMOÇÃO DE INAUGURAÇÃO: Use o cupom BELAVISTA para 10% de desconto em VIPs!'
};

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-vip', name: 'VIPs Exclusivos', slug: 'vips', icon: 'Crown', order: 1 },
  { id: 'cat-cars', name: 'Veículos Importados', slug: 'veiculos', icon: 'Car', order: 2 },
  { id: 'cat-money', name: 'Dinheiro Virtual (Dinheiro Sujo/Limpo)', slug: 'dinheiro', icon: 'DollarSign', order: 3 },
  { id: 'cat-perks', name: 'Benefícios & Facilidades', slug: 'beneficios', icon: 'Shield', order: 4 },
  { id: 'cat-houses', name: 'Imóveis & Mansões', slug: 'casas', icon: 'Home', order: 5 },
  { id: 'cat-packs', name: 'Pacotes Especiais', slug: 'pacotes', icon: 'Package', order: 6 }
];

const DEFAULT_PRODUCTS: Partial<Product>[] = [
  {
    name: 'VIP DIAMANTE (30 Dias)',
    description: 'Cargo exclusivo no Discord e na Cidade, Prioridade alta na fila, +$500.000 de salário bônus diário, 3 veículos exclusivos na garagem VIP.',
    price: 99.90,
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-vip',
    featured: true,
    active: true,
    stock: 999
  },
  {
    name: 'VIP PLATINUM (Permanente)',
    description: 'O nível máximo de privilégios na cidade. Prioridade máxima na fila, Salário diário de $1.000.000, Mansão exclusiva em Vinewood e 5 veículos customizados.',
    price: 249.90,
    image: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-vip',
    featured: true,
    active: true,
    stock: 999
  },
  {
    name: 'Pfister 811 - Super Sport',
    description: 'Veículo importado tunado no talo, velocidade máxima absurda, manuseio impecável para fugas e rachas.',
    price: 79.90,
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-cars',
    featured: true,
    active: true,
    stock: 50
  },
  {
    name: 'Pegassi Zentorno Custom',
    description: 'Lenda das ruas de Los Santos. Blindagem reforçada, motor remapeado e aerodinâmica agressiva.',
    price: 69.90,
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-cars',
    featured: false,
    active: true,
    stock: 30
  },
  {
    name: '$2.000.000 (Dois Milhões na Conta)',
    description: 'Injeção imediata de capital limpo no banco da sua character para comprar empresas, mansões e armamentos pesados.',
    price: 49.90,
    image: 'https://images.unsplash.com/photo-1621416894569-0f39ed31d247?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-money',
    featured: true,
    active: true,
    stock: 999
  },
  {
    name: 'Kit Organização / Gangue',
    description: 'Pacote completo para facção: Armazém VIP, 3 furgões blindados, rádio criptografado e suporte prioritário.',
    price: 199.90,
    image: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=600&auto=format&fit=crop&q=80',
    categoryId: 'cat-packs',
    featured: true,
    active: true,
    stock: 10
  }
];

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userProfile, currentUser } = useAuth();
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [orders, setOrders] = useState<Order[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loadingStore, setLoadingStore] = useState<boolean>(true);

  // Initialize store seed data if empty
  useEffect(() => {
    const initializeStoreData = async () => {
      try {
        // Check settings
        const settingsRef = doc(db, 'storeSettings', 'config');
        const settingsSnap = await getDoc(settingsRef);
        
        if (!settingsSnap || !settingsSnap.exists()) {
          await setDoc(settingsRef, DEFAULT_SETTINGS);
        } else {
          setSettings(settingsSnap.data() as StoreSettings);
        }

        // Check categories
        const catSnap = await getDocs(collection(db, 'categories'));
        if (catSnap.empty) {
          for (const cat of DEFAULT_CATEGORIES) {
            await setDoc(doc(db, 'categories', cat.id), cat);
          }
        }

        // Check products
        const prodSnap = await getDocs(collection(db, 'products'));
        if (prodSnap.empty) {
          for (let i = 0; i < DEFAULT_PRODUCTS.length; i++) {
            const p = DEFAULT_PRODUCTS[i];
            const pId = `prod-${i + 1}`;
            await setDoc(doc(db, 'products', pId), {
              ...p,
              id: pId,
              createdAt: serverTimestamp()
            });
          }
        }
      } catch (err) {
        console.error('Error initializing store seed data:', err);
      }
    };

    initializeStoreData();
  }, []);

  // Real-time listeners
  useEffect(() => {
    const unsubSettings = onSnapshot(doc(db, 'storeSettings', 'config'), (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as StoreSettings);
      }
    });

    const unsubCategories = onSnapshot(collection(db, 'categories'), (snapshot) => {
      const cats: Category[] = [];
      snapshot.forEach((d) => cats.push({ id: d.id, ...d.data() } as Category));
      if (cats.length > 0) setCategories(cats);
    });

    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      const prods: Product[] = [];
      snapshot.forEach((d) => prods.push({ id: d.id, ...d.data() } as Product));
      setProducts(prods);
    });

    const unsubOrders = onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (snapshot) => {
      const ords: Order[] = [];
      snapshot.forEach((d) => ords.push({ id: d.id, ...d.data() } as Order));
      setOrders(ords);
    });

    const unsubLogs = onSnapshot(query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc')), (snapshot) => {
      const logs: AuditLog[] = [];
      snapshot.forEach((d) => logs.push({ id: d.id, ...d.data() } as AuditLog));
      setAuditLogs(logs);
      setLoadingStore(false);
    });

    return () => {
      unsubSettings();
      unsubCategories();
      unsubProducts();
      unsubOrders();
      unsubLogs();
    };
  }, []);

  const logAction = async (action: string, details: string) => {
    try {
      await addDoc(collection(db, 'auditLogs'), {
        userEmail: currentUser?.email || userProfile?.email || 'Sistema',
        action,
        details,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.error('Error recording audit log:', err);
    }
  };

  const addToCart = (product: Product, quantity = 1, selectedOption?: { name: string; priceModifier: number }) => {
    setCart(prev => {
      const optName = selectedOption?.name;
      const existingIndex = prev.findIndex(item => item.product.id === product.id && item.selectedOption?.name === optName);
      if (existingIndex > -1) {
        const copy = [...prev];
        copy[existingIndex].quantity += quantity;
        return copy;
      }
      return [...prev, { product, quantity, selectedOption }];
    });
  };

  const removeFromCart = (productId: string, optionName?: string) => {
    setCart(prev => prev.filter(item => !(item.product.id === productId && item.selectedOption?.name === optionName)));
  };

  const updateCartQuantity = (productId: string, quantity: number, optionName?: string) => {
    if (quantity <= 0) {
      removeFromCart(productId, optionName);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.product.id === productId && item.selectedOption?.name === optionName) {
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((sum, item) => {
    const basePrice = item.product.price + (item.selectedOption?.priceModifier || 0);
    return sum + (basePrice * item.quantity);
  }, 0);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const createOrder = async (characterName: string, playerId: string, paymentProofUrl?: string): Promise<string> => {
    if (!currentUser || !userProfile) throw new Error('Usuário não autenticado.');
    if (cart.length === 0) throw new Error('Carrinho vazio.');

    const orderRef = doc(collection(db, 'orders'));
    const orderData: Order = {
      id: orderRef.id,
      userId: currentUser.uid,
      userEmail: userProfile.email,
      characterName,
      playerId,
      items: cart.map(i => ({
        productId: i.product.id,
        productName: i.product.name,
        price: i.product.price + (i.selectedOption?.priceModifier || 0),
        quantity: i.quantity,
        selectedOption: i.selectedOption?.name
      })),
      total: cartTotal,
      status: 'AGUARDANDO PAGAMENTO',
      paymentProofUrl: paymentProofUrl || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };

    await setDoc(orderRef, orderData);
    await logAction('CRIAR_PEDIDO', `Pedido #${orderRef.id.slice(0, 6)} criado por ${userProfile.email} (Personagem: ${characterName}, ID: ${playerId})`);
    clearCart();
    return orderRef.id;
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus, deliveryNotes?: string) => {
    const orderRef = doc(db, 'orders', orderId);
    const updatePayload: any = {
      status,
      updatedAt: serverTimestamp(),
      updatedBy: userProfile?.email || 'Admin'
    };
    if (deliveryNotes !== undefined) {
      updatePayload.deliveryNotes = deliveryNotes;
    }
    await updateDoc(orderRef, updatePayload);
    await logAction('ATUALIZAR_PEDIDO', `Status do pedido #${orderId.slice(0, 6)} alterado para "${status}" por ${userProfile?.email}`);
  };

  const saveProduct = async (productData: Partial<Product>, productId?: string) => {
    if (productId) {
      await updateDoc(doc(db, 'products', productId), {
        ...productData,
        updatedAt: serverTimestamp()
      });
      await logAction('EDITAR_PRODUTO', `Produto "${productData.name}" atualizado.`);
    } else {
      const newRef = doc(collection(db, 'products'));
      await setDoc(newRef, {
        ...productData,
        id: newRef.id,
        active: productData.active ?? true,
        createdAt: serverTimestamp()
      });
      await logAction('CRIAR_PRODUTO', `Produto "${productData.name}" criado.`);
    }
  };

  const deleteProduct = async (productId: string) => {
    await deleteDoc(doc(db, 'products', productId));
    await logAction('EXCLUIR_PRODUTO', `Produto ID ${productId} excluído.`);
  };

  const saveCategory = async (categoryData: Partial<Category>, categoryId?: string) => {
    if (categoryId) {
      await updateDoc(doc(db, 'categories', categoryId), categoryData);
    } else {
      const newRef = doc(collection(db, 'categories'));
      await setDoc(newRef, {
        ...categoryData,
        id: newRef.id
      });
    }
  };

  const deleteCategory = async (categoryId: string) => {
    await deleteDoc(doc(db, 'categories', categoryId));
  };

  const updateStoreSettings = async (newSettings: Partial<StoreSettings>) => {
    const settingsRef = doc(db, 'storeSettings', 'config');
    await updateDoc(settingsRef, newSettings);
    await logAction('ATUALIZAR_CONFIG', `Configurações da loja atualizadas por ${userProfile?.email}`);
  };

  return (
    <StoreContext.Provider value={{
      settings,
      products,
      categories,
      orders,
      auditLogs,
      cart,
      loadingStore,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      cartTotal,
      cartCount,
      createOrder,
      updateOrderStatus,
      saveProduct,
      deleteProduct,
      saveCategory,
      deleteCategory,
      updateStoreSettings,
      logAction
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within a StoreProvider');
  return context;
};
