import React, { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import { Download, DollarSign, TrendingUp, RefreshCcw, FileSpreadsheet } from 'lucide-react';
import { admin as adminApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/button';
import { toast } from '../../hooks/use-toast';

const AdminFinance = () => {
  const { fmtPrice } = useApp();
  const [data, setData] = useState(null);

  useEffect(() => {
    adminApi.finance().then(setData).catch((e) => toast({ title: 'Erreur', description: e.message }));
  }, []);

  const handleExport = (kind) => {
    const url = adminApi.exportUrl(kind);
    // We need to authenticate the export. Use fetch with bearer then blob download.
    const token = localStorage.getItem('woo_token');
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.blob())
      .then((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `wooservis_${kind}.csv`;
        a.click();
        URL.revokeObjectURL(a.href);
        toast({ title: 'Export terminé', description: `${kind}.csv téléchargé` });
      })
      .catch((e) => toast({ title: 'Erreur export', description: e.message }));
  };

  if (!data) return <AdminLayout><div className="text-muted-foreground">Chargement...</div></AdminLayout>;

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Gestion financière</h1>
        <p className="text-muted-foreground">Revenus, remboursements et exports.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="p-5 rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-2 mb-2 text-muted-foreground text-sm">
            <DollarSign className="w-4 h-4 text-emerald-400" /> Revenus aujourd&apos;hui
          </div>
          <p className="text-3xl font-bold text-emerald-400">{fmtPrice(data.revenue.today)}</p>
        </div>
        <div className="p-5 rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-2 mb-2 text-muted-foreground text-sm">
            <TrendingUp className="w-4 h-4 text-emerald-400" /> Revenus du mois
          </div>
          <p className="text-3xl font-bold text-emerald-400">{fmtPrice(data.revenue.month)}</p>
        </div>
        <div className="p-5 rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-2 mb-2 text-muted-foreground text-sm">
            <DollarSign className="w-4 h-4 text-violet-400" /> Revenus totaux
          </div>
          <p className="text-3xl font-bold text-violet-400">{fmtPrice(data.revenue.total)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <div className="p-5 rounded-2xl border border-border bg-card">
          <h3 className="font-bold mb-3 flex items-center gap-2"><RefreshCcw className="w-4 h-4 text-amber-400" /> Remboursements</h3>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">Nombre</span>
            <span className="font-bold">{data.refunds.count}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Montant total</span>
            <span className="font-bold text-amber-400">{fmtPrice(data.refunds.amount)}</span>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card">
          <h3 className="font-bold mb-3">Par moyen de paiement</h3>
          {Object.keys(data.by_payment_method).length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucune donnée.</p>
          ) : (
            <div className="space-y-2">
              {Object.entries(data.by_payment_method).map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <span className="text-muted-foreground capitalize">{k}</span>
                  <span className="font-bold">{fmtPrice(v)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-5 rounded-2xl border border-border bg-card">
        <h3 className="font-bold mb-1 flex items-center gap-2"><FileSpreadsheet className="w-4 h-4 text-violet-400" /> Export des rapports</h3>
        <p className="text-sm text-muted-foreground mb-4">Téléchargez les données au format CSV.</p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => handleExport('orders')} className="bg-violet-500 hover:bg-violet-600 text-white">
            <Download className="w-4 h-4 mr-2" /> Commandes ({data.orders.total})
          </Button>
          <Button onClick={() => handleExport('users')} variant="outline">
            <Download className="w-4 h-4 mr-2" /> Utilisateurs
          </Button>
          <Button onClick={() => handleExport('topups')} variant="outline">
            <Download className="w-4 h-4 mr-2" /> Recharges
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminFinance;
