import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS, CURRENCIES } from '../mock/mock';
import { auth as authApi, topups as topupsApi, orders as ordersApi, catalog as catalogApi } from '../lib/api';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [lang, setLang] = useState(() => localStorage.getItem('woo_lang') || 'fr');
  const [currency, setCurrency] = useState(() => localStorage.getItem('woo_curr') || 'USD');
  const [theme, setTheme] = useState(() => localStorage.getItem('woo_theme') || 'dark');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('woo_token') || null);
  const [authLoading, setAuthLoading] = useState(true);

  const [cart, setCart] = useState(() => {
    const raw = localStorage.getItem('woo_cart');
    return raw ? JSON.parse(raw) : [];
  });
  const [topups, setTopups] = useState([]);
  const [settings, setSettings] = useState(null);

  useEffect(() => { localStorage.setItem('woo_lang', lang); }, [lang]);
  useEffect(() => { localStorage.setItem('woo_curr', currency); }, [currency]);
  useEffect(() => {
    localStorage.setItem('woo_theme', theme);
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);
  useEffect(() => { localStorage.setItem('woo_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => {
    if (token) localStorage.setItem('woo_token', token);
    else localStorage.removeItem('woo_token');
  }, [token]);

  // Load user from token on mount
  useEffect(() => {
    const init = async () => {
      if (!token) { setAuthLoading(false); return; }
      try {
        const { user: u } = await authApi.me();
        setUser(u);
      } catch (e) {
        setToken(null);
        setUser(null);
      }
      setAuthLoading(false);
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const t = (key) => TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.fr[key] ?? key;
  const fmtPrice = (usd) => {
    let list = CURRENCIES;
    // Override HTG rate with the value from admin settings (if available)
    if (settings?.htg_rate) {
      list = CURRENCIES.map((c) => (c.code === 'HTG' ? { ...c, rate: settings.htg_rate } : c));
    }
    const c = list.find((x) => x.code === currency) || list[0];
    const value = (usd || 0) * c.rate;
    if (c.code === 'HTG') {
      // Display like "1 500,99 G HTG"
      const formatted = new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);
      return `${formatted} ${c.symbol} HTG`;
    }
    return `${c.symbol}${value.toFixed(value < 10 ? 2 : 0)}`;
  };

  // Cart
  const addToCart = (item) => {
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.productId === item.productId && x.amount === item.amount);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + (item.qty || 1) };
        return next;
      }
      return [...prev, { ...item, qty: item.qty || 1 }];
    });
  };
  const updateQty = (i, qty) => setCart((p) => p.map((it, idx) => (idx === i ? { ...it, qty: Math.max(1, qty) } : it)));
  const removeFromCart = (i) => setCart((p) => p.filter((_, idx) => idx !== i));
  const clearCart = () => setCart([]);

  // Auth
  const login = async (email, password) => {
    const { token: tk, user: u } = await authApi.login(email, password);
    setToken(tk);
    setUser(u);
    return u;
  };
  const register = async (email, password, name) => {
    const { token: tk, user: u } = await authApi.register(email, password, name);
    setToken(tk);
    setUser(u);
    return u;
  };
  const logout = () => {
    setToken(null);
    setUser(null);
  };
  // Used by AuthCallback after Google OAuth – persists the user state directly.
  const setUserFromGoogle = (u) => {
    setToken(localStorage.getItem('woo_token'));
    setUser(u);
  };
  const refreshUser = useCallback(async () => {
    if (!token) return;
    try {
      const { user: u } = await authApi.me();
      setUser(u);
    } catch (e) {
      setToken(null);
      setUser(null);
    }
  }, [token]);

  const loadSettings = useCallback(async () => {
    try {
      const { settings: s } = await catalogApi.settings();
      setSettings(s);
    } catch (e) { /* ignore */ }
  }, []);

  useEffect(() => { loadSettings(); }, [loadSettings]);
  const changePassword = async (current_password, new_password) => {
    await authApi.changePassword(current_password, new_password);
    await refreshUser();
  };

  // TopUps
  const loadTopups = useCallback(async () => {
    if (!token) { setTopups([]); return; }
    try {
      const { topups: list } = await topupsApi.mine();
      setTopups(list || []);
    } catch (e) { /* ignore */ }
  }, [token]);
  const createTopUp = async (payload) => {
    const { topup } = await topupsApi.create(payload);
    setTopups((prev) => [topup, ...prev]);
    return topup;
  };

  const balance = user?.balance || 0;

  return (
    <AppContext.Provider value={{
      lang, setLang, currency, setCurrency, theme, setTheme,
      user, token, authLoading, login, register, logout, setUserFromGoogle, refreshUser, changePassword,
      cart, addToCart, updateQty, removeFromCart, clearCart,
      balance, topups, loadTopups, createTopUp,
      settings, loadSettings,
      ordersApi,
      t, fmtPrice,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
