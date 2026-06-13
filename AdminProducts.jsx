import React, { useEffect, useState, useCallback } from 'react';
import AdminLayout from './AdminLayout';
import {
  Plus, Search, MoreHorizontal, Edit3, Trash2, Power,
  Star, ImageIcon,
} from 'lucide-react';
import { admin as adminApi, catalog as catalogApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import ImagePicker from '../../components/ImagePicker';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Switch } from '../../components/ui/switch';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '../../components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from '../../components/ui/dropdown-menu';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '../../components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { toast } from '../../hooks/use-toast';

const emptyProduct = {
  name: '', category: '', logo: '', bg: '#7c3aed',
  description: '', min_amount: 5, max_amount: 100,
  denominations: [5, 10, 25, 50, 100],
  stock: -1, active: true, popular: false, rating: 4, reviews: 0,
  detail_view_mode: 'single', tiers: [],
};

const AdminProducts = () => {
  const { fmtPrice } = useApp();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.listProducts({
        q: q || undefined,
        category: catFilter,
        active: activeFilter,
      });
      setProducts(data.products);
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
    setLoading(false);
  }, [q, catFilter, activeFilter]);

  useEffect(() => {
    catalogApi.categories().then((d) => setCategories(d.categories || [])).catch(() => {});
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    if (!editing.name || !editing.category) {
      toast({ title: 'Erreur', description: 'Nom et catégorie requis' });
      return;
    }
    try {
      const payload = {
        ...editing,
        min_amount: parseFloat(editing.min_amount) || 0,
        max_amount: parseFloat(editing.max_amount) || 0,
        rating: parseInt(editing.rating) || 4,
        reviews: parseInt(editing.reviews) || 0,
        stock: parseInt(editing.stock) || -1,
        denominations: typeof editing.denominations === 'string'
          ? editing.denominations.split(',').map((x) => parseFloat(x.trim())).filter((x) => !isNaN(x))
          : editing.denominations,
        detail_view_mode: editing.detail_view_mode || 'single',
        tiers: (editing.tiers || [])
          .filter((tier) => tier && tier.label && parseFloat(tier.price) > 0)
          .map((tier) => ({
            label: String(tier.label).trim(),
            price: parseFloat(tier.price) || 0,
            image: tier.image || '',
          })),
      };
      if (editing.id) {
        await adminApi.updateProduct(editing.id, payload);
        toast({ title: 'Produit mis à jour' });
      } else {
        await adminApi.createProduct(payload);
        toast({ title: 'Produit créé' });
      }
      setEditing(null);
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };

  const handleToggle = async (p) => {
    try {
      await adminApi.toggleProduct(p.id);
      toast({ title: p.active ? 'Produit désactivé' : 'Produit activé', description: p.name });
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };

  const handleDelete = async () => {
    try {
      await adminApi.deleteProduct(confirmDelete.id);
      toast({ title: 'Produit supprimé' });
      setConfirmDelete(null);
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Produits</h1>
          <p className="text-muted-foreground">{products.length} produits</p>
        </div>
        <Button onClick={() => setEditing({ ...emptyProduct, category: categories[0]?.id || '' })} className="bg-violet-500 hover:bg-violet-600 text-white">
          <Plus className="w-4 h-4 mr-2" /> Nouveau produit
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Rechercher..." value={q} onChange={(e) => setQ(e.target.value)} className="pl-10" />
        </div>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-full sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes catégories</SelectItem>
            {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={activeFilter} onValueChange={setActiveFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="true">Actifs</SelectItem>
            <SelectItem value="false">Désactivés</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Chargement...</div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">Aucun produit.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/50 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left p-3 font-medium">Produit</th>
                  <th className="text-left p-3 font-medium hidden md:table-cell">Catégorie</th>
                  <th className="text-right p-3 font-medium hidden lg:table-cell">Prix</th>
                  <th className="text-right p-3 font-medium hidden lg:table-cell">Stock</th>
                  <th className="text-center p-3 font-medium">Actif</th>
                  <th className="text-right p-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t border-border hover:bg-secondary/30">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-md flex items-center justify-center shrink-0 overflow-hidden" style={{ backgroundColor: p.bg }}>
                          {p.logo ? (
                            <img src={p.logo} alt={p.name} className="max-h-7 max-w-[80%] object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
                          ) : <ImageIcon className="w-4 h-4 text-white/60" />}
                        </div>
                        <div>
                          <p className="font-medium">{p.name}</p>
                          {p.popular && <span className="inline-flex items-center gap-1 text-[10px] text-violet-400"><Star className="w-2.5 h-2.5 fill-current" /> Populaire</span>}
                        </div>
                      </div>
                    </td>
                    <td className="p-3 hidden md:table-cell text-muted-foreground">{p.category}</td>
                    <td className="p-3 hidden lg:table-cell text-right text-xs">{fmtPrice(p.min_amount)} - {fmtPrice(p.max_amount)}</td>
                    <td className="p-3 hidden lg:table-cell text-right">{p.stock === -1 ? '∞' : p.stock}</td>
                    <td className="p-3 text-center">
                      <Badge className={p.active ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' : 'bg-muted text-muted-foreground'}>
                        {p.active ? 'Actif' : 'Désactivé'}
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon" variant="ghost" className="h-8 w-8"><MoreHorizontal className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditing({ ...p, denominations: (p.denominations || []).join(', ') })}>
                            <Edit3 className="w-3.5 h-3.5 mr-2" /> Modifier
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleToggle(p)}>
                            <Power className="w-3.5 h-3.5 mr-2" /> {p.active ? 'Désactiver' : 'Activer'}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => setConfirmDelete(p)} className="text-red-400 focus:text-red-400">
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

      {/* Edit/Create dialog */}
      <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {editing && (
            <>
              <DialogHeader>
                <DialogTitle>{editing.id ? 'Modifier le produit' : 'Nouveau produit'}</DialogTitle>
                <DialogDescription>Les champs avec * sont obligatoires.</DialogDescription>
              </DialogHeader>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>Nom *</Label>
                  <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label>Catégorie *</Label>
                  <Select value={editing.category} onValueChange={(v) => setEditing({ ...editing, category: v })}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Choisir..." /></SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Label>Logo du produit (image)</Label>
                  <div className="mt-1">
                    <ImagePicker
                      value={editing.logo}
                      onChange={(url) => setEditing({ ...editing, logo: url })}
                      testIdPrefix="product-logo"
                    />
                  </div>
                  {editing.logo && (
                    <div className="mt-3 inline-block p-2 rounded-md" style={{ backgroundColor: editing.bg }} data-testid="product-logo-bg-preview">
                      <img src={editing.logo} alt="preview" className="max-h-12 max-w-32 object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
                    </div>
                  )}
                </div>
                <div>
                  <Label>Couleur de fond (hex)</Label>
                  <div className="flex gap-2 mt-1">
                    <Input value={editing.bg} onChange={(e) => setEditing({ ...editing, bg: e.target.value })} />
                    <input type="color" value={editing.bg} onChange={(e) => setEditing({ ...editing, bg: e.target.value })} className="w-11 h-10 rounded-md border border-border bg-transparent cursor-pointer" />
                  </div>
                </div>
                <div>
                  <Label>Note (1-5)</Label>
                  <Input type="number" min="1" max="5" value={editing.rating} onChange={(e) => setEditing({ ...editing, rating: e.target.value })} className="mt-1" />
                </div>
                <div className="sm:col-span-2">
                  <Label>Description</Label>
                  <Textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="mt-1" rows={3} />
                </div>
                <div>
                  <Label>Prix min ($)</Label>
                  <Input type="number" value={editing.min_amount} onChange={(e) => setEditing({ ...editing, min_amount: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label>Prix max ($)</Label>
                  <Input type="number" value={editing.max_amount} onChange={(e) => setEditing({ ...editing, max_amount: e.target.value })} className="mt-1" />
                </div>
                <div className="sm:col-span-2">
                  <Label>Montants disponibles (séparés par virgule)</Label>
                  <Input value={editing.denominations} onChange={(e) => setEditing({ ...editing, denominations: e.target.value })} placeholder="5, 10, 25, 50, 100" className="mt-1" />
                  <p className="text-[10px] text-muted-foreground mt-1">Utilisé en mode &quot;Standard&quot; (style A) de la fiche produit.</p>
                </div>

                {/* Detail view mode toggle */}
                <div className="sm:col-span-2 p-3 rounded-lg border border-violet-500/30 bg-violet-500/5">
                  <Label className="font-semibold">Style de la fiche produit (quand un client clique)</Label>
                  <Select
                    value={editing.detail_view_mode || 'single'}
                    onValueChange={(v) => setEditing({ ...editing, detail_view_mode: v })}
                  >
                    <SelectTrigger className="mt-2" data-testid="product-detail-mode-trigger">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single" data-testid="detail-mode-single">Standard (sélecteur de montants) — par défaut</SelectItem>
                      <SelectItem value="tiers" data-testid="detail-mode-tiers">Multi-paliers (liste de packs avec prix individuels)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] text-muted-foreground mt-1">
                    &quot;Multi-paliers&quot; : utile pour Free Fire, Diamants, packs de gemmes, etc.
                  </p>
                </div>

                {/* Tiers editor — only shown for tiers mode */}
                {editing.detail_view_mode === 'tiers' && (
                  <div className="sm:col-span-2 p-3 rounded-lg border border-border bg-card" data-testid="tiers-editor">
                    <div className="flex items-center justify-between mb-3">
                      <Label className="font-semibold">Paliers / Packs disponibles</Label>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setEditing({
                          ...editing,
                          tiers: [...(editing.tiers || []), { label: '', price: 0, image: '' }],
                        })}
                        data-testid="add-tier-btn"
                      >
                        <Plus className="w-3.5 h-3.5 mr-1" /> Ajouter un palier
                      </Button>
                    </div>
                    {(!editing.tiers || editing.tiers.length === 0) ? (
                      <p className="text-xs text-muted-foreground text-center py-3">
                        Aucun palier. Cliquez sur &quot;Ajouter un palier&quot;.<br/>
                        Ex : <span className="font-mono">100 + 10 Diamants • $1.49</span>
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {(editing.tiers || []).map((tier, idx) => (
                          <div key={idx} className="grid grid-cols-12 gap-2 items-start p-2 rounded-md bg-background/50 border border-border" data-testid={`tier-row-${idx}`}>
                            <div className="col-span-6">
                              <Label className="text-[10px]">Libellé</Label>
                              <Input
                                value={tier.label || ''}
                                onChange={(e) => {
                                  const newTiers = [...editing.tiers];
                                  newTiers[idx] = { ...newTiers[idx], label: e.target.value };
                                  setEditing({ ...editing, tiers: newTiers });
                                }}
                                placeholder="100 + 10 Diamants"
                                className="h-9 mt-0.5"
                                data-testid={`tier-label-${idx}`}
                              />
                            </div>
                            <div className="col-span-3">
                              <Label className="text-[10px]">Prix ($)</Label>
                              <Input
                                type="number"
                                step="0.01"
                                value={tier.price || ''}
                                onChange={(e) => {
                                  const newTiers = [...editing.tiers];
                                  newTiers[idx] = { ...newTiers[idx], price: e.target.value };
                                  setEditing({ ...editing, tiers: newTiers });
                                }}
                                placeholder="1.49"
                                className="h-9 mt-0.5"
                                data-testid={`tier-price-${idx}`}
                              />
                            </div>
                            <div className="col-span-2">
                              <Label className="text-[10px]">Image</Label>
                              <Input
                                value={tier.image || ''}
                                onChange={(e) => {
                                  const newTiers = [...editing.tiers];
                                  newTiers[idx] = { ...newTiers[idx], image: e.target.value };
                                  setEditing({ ...editing, tiers: newTiers });
                                }}
                                placeholder="URL"
                                className="h-9 mt-0.5"
                                data-testid={`tier-image-${idx}`}
                              />
                            </div>
                            <div className="col-span-1 flex items-end h-full">
                              <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="h-9 w-9 text-red-400 hover:bg-red-500/10 mt-4"
                                onClick={() => {
                                  const newTiers = (editing.tiers || []).filter((_, i) => i !== idx);
                                  setEditing({ ...editing, tiers: newTiers });
                                }}
                                data-testid={`remove-tier-${idx}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <div>
                  <Label>Stock (-1 = illimité)</Label>
                  <Input type="number" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label>Nb avis</Label>
                  <Input type="number" value={editing.reviews} onChange={(e) => setEditing({ ...editing, reviews: e.target.value })} className="mt-1" />
                </div>
                <div className="flex items-center gap-3">
                  <Switch checked={editing.active} onCheckedChange={(v) => setEditing({ ...editing, active: v })} />
                  <Label>Actif</Label>
                </div>
                <div className="flex items-center gap-3">
                  <Switch checked={editing.popular} onCheckedChange={(v) => setEditing({ ...editing, popular: v })} />
                  <Label>Mis en avant</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditing(null)}>Annuler</Button>
                <Button onClick={handleSave} className="bg-violet-500 hover:bg-violet-600 text-white">{editing.id ? 'Mettre à jour' : 'Créer'}</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce produit ?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{confirmDelete?.name}</strong> sera supprimé définitivement.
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

export default AdminProducts;
