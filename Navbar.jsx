import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, User, Sun, Moon, Globe, Menu, X, Bitcoin, Wallet, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
} from './ui/dropdown-menu';
import { CURRENCIES } from '../mock/mock';

const LANGS = [
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
];

const Navbar = () => {
  const { t, theme, setTheme, lang, setLang, currency, setCurrency, cart, user, logout, balance, fmtPrice, settings } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  const submitSearch = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/products?q=${encodeURIComponent(q.trim())}`);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/80 border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center shadow-lg shadow-violet-500/30 overflow-hidden">
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt="logo" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; }} />
            ) : (
              <Bitcoin className="w-5 h-5 text-white" strokeWidth={2.5} />
            )}
          </div>
          <span className="hidden sm:block font-bold text-lg tracking-tight">{settings?.site_name || 'Wooservis'}</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          <Link to="/" className="px-3 py-2 text-sm hover:text-violet-400 transition-colors">{t('home')}</Link>
          <Link to="/products" className="px-3 py-2 text-sm hover:text-violet-400 transition-colors">{t('products')}</Link>
          <Link to="/faq" className="px-3 py-2 text-sm hover:text-violet-400 transition-colors">{t('faq')}</Link>
        </nav>

        {/* Search bar - desktop */}
        <form onSubmit={submitSearch} className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('search')}
              className="pl-10 bg-secondary/50 border-border focus-visible:ring-violet-500"
            />
          </div>
        </form>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSearchOpen((v) => !v)}>
            <Search className="w-5 h-5" />
          </Button>

          {/* WhatsApp quick contact */}
          {(settings?.whatsapp_url || true) && (
            <a
              href={settings?.whatsapp_url || 'https://wa.me/qr/EZGPQPAES6UOG1'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-9 w-9 rounded-md bg-[#25d366]/15 hover:bg-[#25d366]/25 text-[#25d366] transition-colors"
              aria-label="Contactez-nous sur WhatsApp"
              data-testid="navbar-whatsapp-btn"
            >
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="currentColor" aria-hidden="true">
                <path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.043-.53-.043-.302 0-.53.115-.746.315-.688.645-1.032 1.318-1.06 2.264v.114c-.015.99.472 1.977 1.017 2.78 1.23 1.82 2.506 3.41 4.554 4.34.616.287 2.035.787 2.722.787.817 0 2.15-.43 2.522-1.232.187-.4.187-.86.13-1.273-.058-.4-.358-.4-.659-.487zM16 25.952c-1.59 0-3.117-.387-4.477-1.075l-.43-.215-3.247.96.974-3.16-.215-.43A8.95 8.95 0 0 1 7.05 16c0-4.95 4-9 9-9s9 4 9 9-4 9.95-9 9.95zM16 5C9.78 5 5 9.78 5 16c0 1.95.5 3.87 1.45 5.55L5 27l5.55-1.475C12.17 26.5 14.08 27 16 27c6.22 0 11.05-4.83 11.05-11.05S22.22 5 16 5z" />
              </svg>
            </a>
          )}

          {/* Recharger / Balance */}
          <Link to="/topup" className="hidden sm:inline-flex">
            <Button
              size="sm"
              className="h-9 gap-2 bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white shadow-md shadow-violet-500/20"
            >
              <Wallet className="w-4 h-4" />
              {user ? (
                <span className="font-semibold tabular-nums">{fmtPrice(balance)}</span>
              ) : (
                <span className="font-semibold">Recharger</span>
              )}
              <Plus className="w-3.5 h-3.5 -ml-0.5 opacity-90" />
            </Button>
          </Link>
          <Link to="/topup" className="sm:hidden">
            <Button size="icon" className="bg-violet-500 hover:bg-violet-600 text-white h-9 w-9">
              <Wallet className="w-4 h-4" />
            </Button>
          </Link>

          {/* Language / Currency */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex gap-1.5">
                <Globe className="w-4 h-4" />
                <span className="text-xs font-medium">{lang.toUpperCase()} · {currency}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Langue</DropdownMenuLabel>
              {LANGS.map((l) => (
                <DropdownMenuItem key={l.code} onClick={() => setLang(l.code)} className={lang === l.code ? 'bg-violet-500/10 text-violet-400' : ''}>
                  <span className="mr-2">{l.flag}</span> {l.label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Devise</DropdownMenuLabel>
              {CURRENCIES.map((c) => (
                <DropdownMenuItem key={c.code} onClick={() => setCurrency(c.code)} className={currency === c.code ? 'bg-violet-500/10 text-violet-400' : ''}>
                  <span className="mr-2 w-5 inline-block">{c.symbol}</span> {c.code}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme */}
          <Button variant="ghost" size="icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </Button>

          {/* Cart */}
          <Link to="/cart" className="relative">
            <Button variant="ghost" size="icon">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-violet-500 text-white text-[10px] flex items-center justify-center font-bold">{cartCount}</span>
              )}
            </Button>
          </Link>

          {/* User */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="border-violet-500/40 text-violet-400 hover:bg-violet-500/10">
                  <User className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel className="truncate">{user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')}>{t('profile')}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/topup')}>
                  <Wallet className="w-4 h-4 mr-2" /> Recharger
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/orders')}>{t('orders')}</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-red-400 focus:text-red-400">{t('logout')}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login">
              <Button variant="outline" size="icon" className="border-violet-500/40 text-violet-400 hover:bg-violet-500/10">
                <User className="w-5 h-5" />
              </Button>
            </Link>
          )}

          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen((v) => !v)}>
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile search */}
      {searchOpen && (
        <form onSubmit={submitSearch} className="md:hidden px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} className="pl-10" autoFocus />
          </div>
        </form>
      )}

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border px-4 py-3 space-y-1">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-md hover:bg-secondary">{t('home')}</Link>
          <Link to="/products" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-md hover:bg-secondary">{t('products')}</Link>
          <Link to="/topup" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-md hover:bg-secondary text-violet-400 font-medium">Recharger mon compte</Link>
          <Link to="/faq" onClick={() => setMobileOpen(false)} className="block px-3 py-2 rounded-md hover:bg-secondary">{t('faq')}</Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
