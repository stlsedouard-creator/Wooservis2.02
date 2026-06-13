import React, { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import {
  Users as UsersIcon, ShoppingBag, Package, DollarSign,
  TrendingUp, Activity, Clock, CheckCircle2,
} from 'lucide-react';
import { admin as adminApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge } from '../../components/ui/badge';

const StatCard = ({ icon: Icon, label, value, sub, accent = 'violet' }) => (
  <div className="p-5 rounded-2xl border border-border bg-card">
    <div className="flex items-center gap-3 mb-3">
      <div className={`w-10 h-10 rounded-lg bg-${accent}-500/10 flex items-center justify-center`}>
        <Icon className={`w-5 h-5 text-${accent}-400`} />
      </div>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
    <p className="text-3xl font-bold tabular-nums">{value}</p>
    {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
  </div>
);

const AdminDashboard = () => {
  const { fmtPrice } = useApp();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.dashboard().then(setData).catch((e) => setError(e.message));
  }, []);

  if (error) return <AdminLayout><div className="text-red-400">{error}</div></AdminLayout>;
  if (!data) return <AdminLayout><div className="text-muted-foreground">Chargement...</div></AdminLayout>;

  const { stats, top_products, recent_orders, recent_users, recent_logs } = data;

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Tableau de bord</h1>
        <p className="text-muted-foreground">Vue d&apos;ensemble de Wooservis</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard icon={UsersIcon} label="Clients" value={stats.users} />
        <StatCard icon={ShoppingBag} label="Commandes" value={stats.orders} sub={`${stats.orders_pending} en attente`} />
        <StatCard icon={Package} label="Produits" value={stats.products} />
        <StatCard icon={DollarSign} label="CA total" value={fmtPrice(stats.revenue_total)} accent="emerald" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Revenus du jour</p>
          <p className="text-2xl font-bold text-emerald-400">{fmtPrice(stats.revenue_today)}</p>
        </div>
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Revenus du mois</p>
          <p className="text-2xl font-bold text-emerald-400">{fmtPrice(stats.revenue_month)}</p>
        </div>
        <div className="p-4 rounded-xl border border-border bg-card">
          <p className="text-xs text-muted-foreground">Livrées</p>
          <p className="text-2xl font-bold">{stats.orders_delivered}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top products */}
        <div className="p-5 rounded-2xl border border-border bg-card">
          <h3 className="font-bold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-violet-400" /> Produits les plus vendus</h3>
          {top_products.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Aucune vente pour le moment.</p>
          ) : (
            <div className="space-y-3">
              {top_products.map((p, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-violet-500/15 text-violet-400 flex items-center justify-center text-xs font-bold">{i + 1}</span>
                    <span className="font-medium">{p.name}</span>
                  </span>
                  <span className="text-sm text-muted-foreground">{p.sold} vendus</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent orders */}
        <div className="p-5 rounded-2xl border border-border bg-card">
          <h3 className="font-bold mb-4 flex items-center gap-2"><Clock className="w-4 h-4 text-violet-400" /> Commandes récentes</h3>
          {recent_orders.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Aucune commande.</p>
          ) : (
            <div className="space-y-2.5">
              {recent_orders.map((o) => (
                <div key={o.id} className="flex items-center justify-between text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs truncate">{o.id}</p>
                    <p className="text-xs text-muted-foreground truncate">{o.user_email}</p>
                  </div>
                  <span className="font-bold text-violet-400 mx-3">{fmtPrice(o.total)}</span>
                  <Badge variant="outline" className="text-[10px]">{o.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent activity */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl border border-border bg-card">
          <h3 className="font-bold mb-4 flex items-center gap-2"><UsersIcon className="w-4 h-4 text-violet-400" /> Nouveaux utilisateurs</h3>
          {recent_users.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Aucun utilisateur.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {recent_users.map((u) => (
                <div key={u.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <Badge variant="outline" className="text-[10px]">{u.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card">
          <h3 className="font-bold mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-violet-400" /> Activité admin récente</h3>
          {recent_logs.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">Aucune activité.</p>
          ) : (
            <div className="space-y-2 text-sm">
              {recent_logs.map((l, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-3.5 h-3.5 text-violet-400 mt-1 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs">
                      <span className="font-mono text-violet-300">{l.action}</span> → <span className="text-muted-foreground">{l.target || '—'}</span>
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      par {l.admin} · {new Date(l.timestamp).toLocaleString('fr-FR')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
