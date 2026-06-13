import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Star } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useApp } from '../context/AppContext';
import { orders as ordersApi } from '../lib/api';
import { toast } from '../hooks/use-toast';
import RateProductModal from '../components/RateProductModal';

const STATUS_LABELS = {
  pending: 'En attente', validated: 'Validée',
  delivered: 'Livrée', cancelled: 'Annulée',
};
const STATUS_COLORS = {
  pending: 'border-amber-500/40 text-amber-400',
  validated: 'border-blue-500/40 text-blue-400',
  delivered: 'border-emerald-500/40 text-emerald-400',
  cancelled: 'border-red-500/40 text-red-400',
};

const OrderHistory = () => {
  const { t, user, fmtPrice } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rateProduct, setRateProduct] = useState(null);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    ordersApi.mine()
      .then((d) => setOrders(d.orders || []))
      .catch((e) => toast({ title: 'Erreur', description: e.message }))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground mb-4">Vous devez être connecté pour voir vos commandes.</p>
        <Link to="/login"><Button className="bg-violet-500 hover:bg-violet-600 text-white">{t('login')}</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-3xl sm:text-4xl font-bold mb-2">{t('orderHistory')}</h1>
      <p className="text-muted-foreground mb-8">{loading ? 'Chargement...' : `${orders.length} commandes`}</p>

      {loading ? null : orders.length === 0 ? (
        <div className="p-10 text-center rounded-xl border border-border bg-card">
          <Package className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Aucune commande pour le moment.</p>
          <Link to="/products"><Button className="mt-4 bg-violet-500 hover:bg-violet-600 text-white">Découvrir les produits</Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="p-4 sm:p-5 rounded-xl border border-border bg-card" data-testid={`order-card-${o.id}`}>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-muted-foreground">{o.id}</span>
                    <Badge variant="outline" className={STATUS_COLORS[o.status]}>{STATUS_LABELS[o.status] || o.status}</Badge>
                  </div>
                  <h3 className="font-semibold text-sm">
                    {(o.items || []).map((it) => `${it.name} ×${it.qty}`).join(', ')}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {o.created_at ? new Date(o.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : '—'}
                    {' · '}{o.payment_method}
                  </p>
                </div>
                <span className="text-lg font-bold text-violet-400">{fmtPrice(o.total)}</span>
              </div>

              {/* Rate products (only for delivered orders) */}
              {o.status === 'delivered' && (o.items || []).length > 0 && (
                <div className="mt-3 pt-3 border-t border-border/50 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-muted-foreground mr-1">Noter :</span>
                  {(o.items || []).map((it) => (
                    <Button
                      key={`${o.id}-${it.product_id}`}
                      size="sm"
                      variant="outline"
                      className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10 h-8 text-xs"
                      onClick={() => setRateProduct({ id: it.product_id, name: it.name })}
                      data-testid={`rate-product-btn-${o.id}-${it.product_id}`}
                    >
                      <Star className="w-3.5 h-3.5 mr-1" /> {it.name}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <RateProductModal
        open={!!rateProduct}
        onOpenChange={(o) => { if (!o) setRateProduct(null); }}
        product={rateProduct}
      />
    </div>
  );
};

export default OrderHistory;
