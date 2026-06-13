import React, { useEffect, useState, useCallback } from 'react';
import AdminLayout from './AdminLayout';
import {
  Search, MoreHorizontal, Ban, CheckCircle2, Clock, Trash2,
  Eye, X, Mail, Calendar, Wallet,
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
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { toast } from '../../hooks/use-toast';

const StatusBadge = ({ status }) => {
  if (status === 'blocked') return <Badge className="bg-red-500/15 text-red-400 border-red-500/30">Bloqué</Badge>;
  if (status === 'suspended') return <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30">Suspendu</Badge>;
  return <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30">Actif</Badge>;
};

const AdminUsers = () => {
  const { fmtPrice } = useApp();
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [suspendUser, setSuspendUser] = useState(null);
  const [suspendDays, setSuspendDays] = useState(7);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.listUsers({ q: q || undefined, status: statusFilter });
      setUsers(data.users);
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
    setLoading(false);
  }, [q, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleBlock = async (u) => {
    try { await adminApi.blockUser(u.id); toast({ title: 'Utilisateur bloqué', description: u.email }); load(); }
    catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };
  const handleUnblock = async (u) => {
    try { await adminApi.unblockUser(u.id); toast({ title: 'Utilisateur débloqué', description: u.email }); load(); }
    catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };
  const handleSuspend = async () => {
    try {
      await adminApi.suspendUser(suspendUser.id, parseInt(suspendDays));
      toast({ title: 'Utilisateur suspendu', description: `${suspendUser.email} — ${suspendDays} jours` });
      setSuspendUser(null);
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };
  const handleDelete = async () => {
    try {
      await adminApi.deleteUser(confirmDelete.id);
      toast({ title: 'Utilisateur supprimé', description: confirmDelete.email });
      setConfirmDelete(null);
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };
  const handleView = async (u) => {
    try {
      const data = await adminApi.getUser(u.id);
      setDetail(data);
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Utilisateurs</h1>
          <p className="text-muted-foreground">{users.length} comptes</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher par email ou nom..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous les statuts</SelectItem>
            <SelectItem value="active">Actifs</SelectItem>
            <SelectItem value="blocked">Bloqués</SelectItem>
            <SelectItem value="suspended">Suspendus</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Chargement...</div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">Aucun utilisateur trouvé.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left p-3 font-medium">Utilisateur</th>
                  <th className="text-left p-3 font-medium hidden md:table-cell">Email</th>
                  <th className="text-left p-3 font-medium hidden lg:table-cell">Inscrit le</th>
                  <th className="text-right p-3 font-medium">Solde</th>
                  <th className="text-center p-3 font-medium">Statut</th>
                  <th className="text-right p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-border hover:bg-secondary/30">
                    <td className="p-3">
                      <div className="font-medium">{u.name || '—'}</div>
                      <div className="text-xs text-muted-foreground md:hidden">{u.email}</div>
                    </td>
                    <td className="p-3 hidden md:table-cell text-muted-foreground">{u.email}</td>
                    <td className="p-3 hidden lg:table-cell text-muted-foreground text-xs">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString('fr-FR') : '—'}
                    </td>
                    <td className="p-3 text-right font-semibold text-violet-400">{fmtPrice(u.balance || 0)}</td>
                    <td className="p-3 text-center"><StatusBadge status={u.status} /></td>
                    <td className="p-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-8 w-8"><MoreHorizontal className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleView(u)}><Eye className="w-3.5 h-3.5 mr-2" /> Voir détails</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {u.status === 'blocked' ? (
                            <DropdownMenuItem onClick={() => handleUnblock(u)} className="text-emerald-400 focus:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Débloquer
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleBlock(u)} className="text-red-400 focus:text-red-400">
                              <Ban className="w-3.5 h-3.5 mr-2" /> Bloquer
                            </DropdownMenuItem>
                          )}
                          {u.status === 'suspended' ? (
                            <DropdownMenuItem onClick={() => handleUnblock(u)} className="text-emerald-400 focus:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Lever suspension
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => setSuspendUser(u)} className="text-amber-400 focus:text-amber-400">
                              <Clock className="w-3.5 h-3.5 mr-2" /> Suspendre
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => setConfirmDelete(u)} className="text-red-400 focus:text-red-400">
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Supprimer
                          </DropdownMenuItem>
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
        <DialogContent className="max-w-2xl">
          {detail && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{detail.user.name}</DialogTitle>
                <DialogDescription>Détails et historique d&apos;achats</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="p-3 rounded-lg bg-secondary/50">
                  <Mail className="w-4 h-4 text-violet-400 mb-1" />
                  <p className="text-xs text-muted-foreground">Email</p>
                  <p className="font-medium truncate">{detail.user.email}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50">
                  <Wallet className="w-4 h-4 text-violet-400 mb-1" />
                  <p className="text-xs text-muted-foreground">Solde</p>
                  <p className="font-medium text-violet-400">{fmtPrice(detail.user.balance || 0)}</p>
                </div>
                <div className="p-3 rounded-lg bg-secondary/50">
                  <Calendar className="w-4 h-4 text-violet-400 mb-1" />
                  <p className="text-xs text-muted-foreground">Inscrit</p>
                  <p className="font-medium text-xs">{detail.user.created_at ? new Date(detail.user.created_at).toLocaleDateString('fr-FR') : '—'}</p>
                </div>
              </div>

              <h4 className="font-semibold mt-2">Historique des commandes ({detail.orders.length})</h4>
              {detail.orders.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Aucune commande.</p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {detail.orders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between p-2.5 rounded-lg border border-border">
                      <div>
                        <p className="font-mono text-xs">{o.id}</p>
                        <p className="text-[11px] text-muted-foreground">{o.created_at ? new Date(o.created_at).toLocaleDateString('fr-FR') : '—'}</p>
                      </div>
                      <Badge variant="outline" className="text-[10px]">{o.status}</Badge>
                      <span className="font-bold text-violet-400">{fmtPrice(o.total)}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Suspend dialog */}
      <Dialog open={!!suspendUser} onOpenChange={() => setSuspendUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Suspendre l&apos;utilisateur</DialogTitle>
            <DialogDescription>{suspendUser?.email}</DialogDescription>
          </DialogHeader>
          <div>
            <label className="text-sm font-medium">Durée (jours)</label>
            <Input type="number" min="1" value={suspendDays} onChange={(e) => setSuspendDays(e.target.value)} className="mt-2" />
          </div>
          <div className="flex gap-2 justify-end mt-4">
            <Button variant="outline" onClick={() => setSuspendUser(null)}>Annuler</Button>
            <Button onClick={handleSuspend} className="bg-amber-500 hover:bg-amber-600 text-white">Suspendre</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cet utilisateur ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. L&apos;utilisateur <strong>{confirmDelete?.email}</strong> sera supprimé définitivement.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
};

export default AdminUsers;
