import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { User, Mail, Calendar, Package, LogOut, Wallet } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useApp } from '../context/AppContext';
import { orders as ordersApi } from '../lib/api';

const Profile = () => {
  const { t, user, logout, balance, fmtPrice } = useApp();
  const [myOrders, setMyOrders] = useState([]);

  useEffect(() => {
    if (!user) return;
    ordersApi.mine().then((d) => setMyOrders(d.orders || [])).catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground mb-4">Vous devez être connecté.</p>
        <Link to="/login"><Button className="bg-violet-500 hover:bg-violet-600 text-white">{t('login')}</Button></Link>
      </div>
    );
  }

  const totalSpent = myOrders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + (o.total || 0), 0);

  const stats = [
    { label: 'Commandes', value: myOrders.length, icon: Package },
    { label: 'Total dépensé', value: fmtPrice(totalSpent), icon: Wallet },
    { label: 'Solde actuel', value: fmtPrice(balance), icon: Wallet },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl sm:text-4xl font-bold mb-8">{t('profile')}</h1>

      <div className="p-6 rounded-2xl border border-border bg-card mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-violet-500/20 flex items-center justify-center text-violet-400">
            <User className="w-10 h-10" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <p className="text-muted-foreground inline-flex items-center gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5" /> {user.email}
            </p>
            {user.created_at && (
              <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5 mt-1">
                <Calendar className="w-3 h-3" /> Membre depuis le {new Date(user.created_at).toLocaleDateString('fr-FR')}
              </p>
            )}
          </div>
          <Button onClick={logout} variant="outline" className="text-red-400 border-red-500/30 hover:bg-red-500/10">
            <LogOut className="w-4 h-4 mr-2" /> {t('logout')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {stats.map((s) => (
          <div key={s.label} className="p-5 rounded-xl border border-border bg-card">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-lg bg-violet-500/10 flex items-center justify-center">
                <s.icon className="w-4 h-4 text-violet-400" />
              </div>
              <span className="text-sm text-muted-foreground">{s.label}</span>
            </div>
            <p className="text-2xl font-bold">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Link to="/orders">
          <Button variant="outline" className="w-full justify-start">
            <Package className="w-4 h-4 mr-2" /> Historique des commandes
          </Button>
        </Link>
        <Link to="/topup">
          <Button variant="outline" className="w-full justify-start">
            <Wallet className="w-4 h-4 mr-2" /> Recharger mon solde
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default Profile;
