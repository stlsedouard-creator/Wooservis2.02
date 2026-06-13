import React, { useEffect, useState, useCallback } from 'react';
import AdminLayout from './AdminLayout';
import {
  Search, MoreHorizontal, CheckCircle2, XCircle, Truck, Eye,
} from 'lucide-react';
import { admin as adminApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../../components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from '../../components/ui/dropdown-menu';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '../../components/ui/dialog';
import { toast } from '../../hooks/use-toast';

const STATUS_COLORS = {
  pending: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  validated: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  delivered: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  cancelled: 'bg-red-500/15 text-red-400 border-red-500/30',
};
const STATUS_LABELS = {
  pending: 'En attente', validated: 'Validée',
  delivered: 'Livrée', cancelled: 'Annulée',
};

const AdminOrders = () => {
  const { fmtPrice } = useApp();
  const [orders, setOrders] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.listOrders({ q: q || undefined, status: statusFilter });
      setOrders(data.orders);
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
    setLoading(false);
  }, [q, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleAction = async (action, o) => {
    try {
      if (action === 'validate') await adminApi.validateOrder(o.id);
      if (action === 'cancel') await adminApi.cancelOrder(o.id);
      if (action === 'deliver') await adminApi.deliverOrder(o.id);
      toast({ title: 'Commande mise à jour', description: `${o.id} → ${action}` });
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };

  const handleView = async (o) => {
    try {
      const data = await adminApi.getOrder(o.id);
      setDetail(data.order);
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Commandes</h1>
        <p className="text-muted-foreground">{orders.length} commandes</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher par ID ou email..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="pending">En attente</SelectItem>
            <SelectItem value="validated">Validées</SelectItem>
            <SelectItem value="delivered">Livrées</SelectItem>
            <SelectItem value="cancelled">Annulées</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Chargement...</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">Aucune commande trouvée.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left p-3 font-medium">N° commande</th>
                  <th className="text-left p-3 font-medium hidden md:table-cell">Client</th>
                  <th className="text-left p-3 font-medium hidden lg:table-cell">Date</th>
                  <th className="text-right p-3 font-medium">Total</th>
                  <th className="text-center p-3 font-medium">Statut</th>
                  <th className="text-right p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t border-border hover:bg-secondary/30">
                    <td className="p-3 font-mono text-xs">{o.id}</td>
                    <td className="p-3 hidden md:table-cell text-muted-foreground">{o.user_email}</td>
                    <td className="p-3 hidden lg:table-cell text-muted-foreground text-xs">
                      {o.created_at ? new Date(o.created_at).toLocaleDateString('fr-FR') : '—'}
                    </td>
                    <td className="p-3 text-right font-bold text-violet-400">{fmtPrice(o.total)}</td>
                    <td className="p-3 text-center">
                      <Badge className={STATUS_COLORS[o.status] || ''}>{STATUS_LABELS[o.status] || o.status}</Badge>
                    </td>
                    <td className="p-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-8 w-8"><MoreHorizontal className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleView(o)}><Eye className="w-3.5 h-3.5 mr-2" /> Voir détails</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {o.status === 'pending' && (
                            <DropdownMenuItem onClick={() => handleAction('validate', o)} className="text-blue-400 focus:text-blue-400">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Valider
                            </DropdownMenuItem>
                          )}
                          {(o.status === 'pending' || o.status === 'validated') && (
                            <DropdownMenuItem onClick={() => handleAction('deliver', o)} className="text-emerald-400 focus:text-emerald-400">
                              <Truck className="w-3.5 h-3.5 mr-2" /> Marquer livrée
                            </DropdownMenuItem>
                          )}
                          {o.status !== 'cancelled' && o.status !== 'delivered' && (
                            <DropdownMenuItem onClick={() => handleAction('cancel', o)} className="text-red-400 focus:text-red-400">
                              <XCircle className="w-3.5 h-3.5 mr-2" /> Annuler
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail dialog */}
      <Dialog open={!!detail} onOpenChange={() => setDetail(null)}>
        <DialogContent className="max-w-xl">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle className="font-mono">{detail.id}</DialogTitle>
                <DialogDescription>
                  {detail.user_email} · {detail.created_at ? new Date(detail.created_at).toLocaleString('fr-FR') : '—'}
                </DialogDescription>
              </DialogHeader>
              <div className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                <Badge className={STATUS_COLORS[detail.status]}>{STATUS_LABELS[detail.status]}</Badge>
                <span className="text-xs text-muted-foreground">Paiement : {detail.payment_method}</span>
              </div>

              <h4 className="font-semibold mt-2">Articles</h4>
              <div className="space-y-2">
                {(detail.items || []).map((it, i) => (
                  <div key={i} className="flex items-center gap-3 p-2 rounded-lg border border-border">
                    <div className="w-10 h-10 rounded-md flex items-center justify-center text-[10px] font-bold text-white" style={{ backgroundColor: it.bg || '#7c3aed' }}>
                      {it.name?.slice(0, 2)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{it.name}</p>
                      <p className="text-xs text-muted-foreground">{fmtPrice(it.amount)} × {it.qty}</p>
                    </div>
                    <span className="font-bold text-violet-400">{fmtPrice(it.amount * it.qty)}</span>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-border space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-muted-foreground">Sous-total</span><span>{fmtPrice(detail.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Frais réseau</span><span>{fmtPrice(detail.fees)}</span></div>
                <div className="flex justify-between font-bold text-base pt-2 border-t border-border">
                  <span>Total</span><span className="text-violet-400">{fmtPrice(detail.total)}</span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminOrders;
