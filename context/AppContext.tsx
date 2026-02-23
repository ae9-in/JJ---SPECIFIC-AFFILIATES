
import React, { useState, useEffect, useMemo, createContext, useContext } from 'react';
import { useAuth } from './AuthContext';
import { User, Vertical, Product, CartItem, Order, GlobalState, DeliveryAddress } from '../types';
import { VERTICALS, PRODUCTS } from '../data/constants';
import { backendService } from '../services/backendService';
import { orderService } from '../services/orderService';

export interface AppContextType {
  state: GlobalState;
  register: (name: string, email: string, contact: string) => Promise<void>;
  login: (email: string) => Promise<void>;
  logout: () => void;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  decreaseQuantity: (productId: string) => void;
  setActiveVertical: (id: string | null) => void;
  setDeliveryAddress: (address: DeliveryAddress) => void;
  placeOrder: () => Promise<Order | undefined>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  // Initialize cart from localStorage for persistence
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('jj_cart');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Initialize address from localStorage
  const [deliveryAddress, setDeliveryAddressState] = useState<DeliveryAddress | null>(() => {
    try {
      const saved = localStorage.getItem('jj_address');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [orders, setOrders] = useState<Order[]>([]);
  const [activeVerticalId, setActiveVerticalId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { user: authUser, signOut: authSignOut } = useAuth();

  // Sync AppContext user with AuthContext user
  useEffect(() => {
    setUser(authUser);
    if (authUser) {
      backendService.getOrders(authUser.id).then(setOrders);
    } else {
      setOrders([]);
      setCart([]);
    }
  }, [authUser]);

  // Persist cart changes
  useEffect(() => {
    localStorage.setItem('jj_cart', JSON.stringify(cart));
  }, [cart]);

  // Persist address changes
  useEffect(() => {
    if (deliveryAddress) {
      localStorage.setItem('jj_address', JSON.stringify(deliveryAddress));
    }
  }, [deliveryAddress]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + 1 } : p);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const decreaseQuantity = (productId: string) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === productId);
      if (existing && existing.quantity > 1) {
        return prev.map(p => p.id === productId ? { ...p, quantity: p.quantity - 1 } : p);
      }
      return prev.filter(p => p.id !== productId);
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(p => p.id !== productId));
  };

  const setDeliveryAddress = (address: DeliveryAddress) => {
    setDeliveryAddressState(address);
  };

  const register = async (name: string, email: string, contact: string) => {
    const newUser = await backendService.register(name, email, contact);
    setUser(newUser);
  };

  const login = async (email: string) => {
    const loggedInUser = await backendService.login(email);
    setUser(loggedInUser);
    const userOrders = await backendService.getOrders(loggedInUser.id);
    setOrders(userOrders);
  };

  const logout = () => {
    authSignOut();
    setDeliveryAddressState(null);
    localStorage.removeItem('jj_cart');
    localStorage.removeItem('jj_address');
    window.location.hash = '/';
  };

  const placeOrder = async () => {
    if (!user) return undefined;
    setIsLoading(true);
    try {
      let order: Order | undefined;

      // Try Supabase first
      try {
        const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const supabaseOrder = await orderService.createOrder(cart, totalAmount);
        if (supabaseOrder) {
          order = supabaseOrder;
        }
      } catch (supabaseError) {
        console.warn('Supabase order creation failed, falling back to local:', supabaseError);
        // Fallback to local backend service
        order = await backendService.placeOrder(user.id, cart);
      }

      if (order) {
        setOrders(prev => [order, ...prev]);
        setCart([]);
        return order;
      } else {
        throw new Error('Failed to create order');
      }
    } catch (e) {
      console.error(e);
      throw e;
    } finally {
      setIsLoading(false);
    }
  };

  const contextValue = useMemo(() => ({
    state: {
      user,
      cart,
      verticals: VERTICALS,
      products: PRODUCTS,
      orders,
      activeVerticalId,
      isLoading,
      deliveryAddress
    },
    register,
    login,
    logout,
    addToCart,
    removeFromCart,
    decreaseQuantity,
    setActiveVertical: setActiveVerticalId,
    setDeliveryAddress,
    placeOrder
  }), [user, cart, orders, activeVerticalId, isLoading, deliveryAddress]);

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

