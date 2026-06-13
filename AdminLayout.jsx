import React from 'react';
import { Link, NavLink, Navigate, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, ShoppingBag, Wallet, LogOut,
  Shield, ArrowLeft, Menu, Package, FolderTree, Settings, DollarSign,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/button';

const NAV = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Utilisateurs', icon: Users },
  { to: '/admin/orders', label: 'Commandes', icon: ShoppingBag },
  { to: '/admin/products', label: 'Produits', icon: Package },
  { to: '/admin/categories', label: 'Catégories', icon: FolderTree },
  { to: '/admin/topups', label: 'Recharges', icon: Wallet },
  { to: '/admin/finance', label: 'Finance', icon: DollarSign },
  { to: '/admin/settings', label: 'Paramètres', icon: Settings },
];

const Sidebar = ({ onNavigate, onLogout }) => (
  <aside className="w-64 shrink-0 h-full border-r border-border bg-card flex flex-col">
    <div className="p-5 border-b border-border">
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-lg bg-violet-500 flex items-center justify-center">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-sm leading-tight">Wooservis</p>
          <p className="text-[10px] uppercase tracking-wider text-violet-400">Admin</p>
        </div>
      </div>
    </div>
    <nav className="flex-1 p-3 space-y-1">
      {NAV.map((n) => (
        <NavLink
          key={n.to} to={n.to} end={n.end}
          onClick={() => onNavigate && onNavigate()}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive
                ? 'bg-violet-500/15 text-violet-300'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`
          }
        >
          <n.icon className="w-4 h-4" />
          {n.label}
        </NavLink>
      ))}
    </nav>
    <div className="p-3 border-t border-border space-y-1">
      <Link to="/" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary">
        <ArrowLeft className="w-4 h-4" /> Retour au site
      </Link>
      <button
        onClick={onLogout}
        className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10"
      >
        <LogOut className="w-4 h-4" /> Déconnexion
      </button>
    </div>
  </aside>
);

const AdminLayout = ({ children }) => {
  const { user, authLoading, logout } = useApp();
  const navigate = useNavigate();
  const [openMobile, setOpenMobile] = React.useState(false);

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Chargement...</div>;
  }
  if (!user) return <Navigate to="/login?redirect=/admin" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  if (user.must_change_password) return <Navigate to="/admin/change-password" replace />;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen">
        <Sidebar onLogout={handleLogout} />
      </div>

      {/* Mobile sidebar */}
      {openMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpenMobile(false)} />
          <div className="relative h-full animate-in slide-in-from-left">
            <Sidebar onNavigate={() => setOpenMobile(false)} onLogout={handleLogout} />
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-30 bg-background/80 backdrop-blur border-b border-border h-14 flex items-center justify-between px-4">
          <Button variant="ghost" size="icon" onClick={() => setOpenMobile(true)}>
            <Menu className="w-5 h-5" />
          </Button>
          <span className="font-bold">Wooservis Admin</span>
          <div className="w-9" />
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
