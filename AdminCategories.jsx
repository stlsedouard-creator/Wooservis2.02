import React, { useEffect, useState, useCallback } from 'react';
import AdminLayout from './AdminLayout';
import { Plus, Edit3, Trash2, Tag } from 'lucide-react';
import { admin as adminApi, catalog as catalogApi } from '../../lib/api';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '../../components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '../../components/ui/alert-dialog';
import { toast } from '../../hooks/use-toast';

const emptyCat = { name: '', name_en: '', name_es: '', icon: 'Tag' };

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await catalogApi.categories();
      setCategories(data.categories);
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSave = async () => {
    if (!editing.name) {
      toast({ title: 'Erreur', description: 'Nom requis' });
      return;
    }
    try {
      if (editing.id) {
        await adminApi.updateCategory(editing.id, editing);
        toast({ title: 'Catégorie mise à jour' });
      } else {
        await adminApi.createCategory(editing);
        toast({ title: 'Catégorie créée' });
      }
      setEditing(null);
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };

  const handleDelete = async () => {
    try {
      await adminApi.deleteCategory(confirmDelete.id);
      toast({ title: 'Catégorie supprimée' });
      setConfirmDelete(null);
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Catégories</h1>
          <p className="text-muted-foreground">{categories.length} catégories</p>
        </div>
        <Button onClick={() => setEditing({ ...emptyCat })} className="bg-violet-500 hover:bg-violet-600 text-white">
          <Plus className="w-4 h-4 mr-2" /> Nouvelle catégorie
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {categories.map((c) => (
          <div key={c.id} className="p-4 rounded-xl border border-border bg-card flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center">
              <Tag className="w-5 h-5 text-violet-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{c.name}</p>
              <p className="text-xs text-muted-foreground truncate">{c.icon} • {c.id}</p>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditing({ ...c })}>
              <Edit3 className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:bg-red-500/10" onClick={() => setConfirmDelete(c)}>
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
        <DialogContent>
          {editing && (
            <>
              <DialogHeader>
                <DialogTitle>{editing.id ? 'Modifier la catégorie' : 'Nouvelle catégorie'}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <Label>Nom (FR) *</Label>
                  <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label>Nom (EN)</Label>
                  <Input value={editing.name_en} onChange={(e) => setEditing({ ...editing, name_en: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label>Nom (ES)</Label>
                  <Input value={editing.name_es} onChange={(e) => setEditing({ ...editing, name_es: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label>Icône (nom lucide-react)</Label>
                  <Input value={editing.icon} onChange={(e) => setEditing({ ...editing, icon: e.target.value })} placeholder="Tag, ShoppingBag, Gamepad2..." className="mt-1" />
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
            <AlertDialogTitle>Supprimer cette catégorie ?</AlertDialogTitle>
            <AlertDialogDescription>
              <strong>{confirmDelete?.name}</strong> sera supprimée. Impossible si des produits l&apos;utilisent.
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

export default AdminCategories;
