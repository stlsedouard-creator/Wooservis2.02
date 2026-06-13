import React, { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import { Save, Settings as SettingsIcon } from 'lucide-react';
import { admin as adminApi, catalog as catalogApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import ImagePicker from '../../components/ImagePicker';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Textarea } from '../../components/ui/textarea';
import { Label } from '../../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { toast } from '../../hooks/use-toast';

const AdminSettings = () => {
  const { loadSettings } = useApp();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    catalogApi.settings().then((d) => setSettings(d.settings)).catch((e) => toast({ title: 'Erreur', description: e.message }));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await adminApi.updateSettings(settings);
      toast({ title: 'Paramètres mis à jour' });
      if (loadSettings) await loadSettings();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
    setSaving(false);
  };

  if (!settings) return <AdminLayout><div className="text-muted-foreground">Chargement...</div></AdminLayout>;

  const Field = ({ label, k, multiline = false, placeholder = '' }) => (
    <div>
      <Label className="font-medium">{label}</Label>
      {multiline ? (
        <Textarea value={settings[k] || ''} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} className="mt-1.5" rows={4} placeholder={placeholder} />
      ) : (
        <Input value={settings[k] || ''} onChange={(e) => setSettings({ ...settings, [k]: e.target.value })} className="mt-1.5" placeholder={placeholder} />
      )}
    </div>
  );

  return (
    <AdminLayout>
      <div className="mb-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center">
          <SettingsIcon className="w-5 h-5 text-violet-400" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Paramètres du site</h1>
          <p className="text-muted-foreground">Personnalisez Wooservis depuis cet espace.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
          <h3 className="font-bold">Identité</h3>
          <Field label="Nom du site" k="site_name" />
          <Field label="Slogan" k="site_tagline" />
          <div>
            <Label className="font-medium">Logo du site</Label>
            <div className="mt-1.5">
              <ImagePicker
                value={settings.logo_url}
                onChange={(url) => setSettings({ ...settings, logo_url: url })}
                testIdPrefix="site-logo"
              />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
          <h3 className="font-bold">Contact</h3>
          <Field label="Email" k="contact_email" placeholder="support@..." />
          <Field label="Téléphone" k="contact_phone" />
          <Field label="Adresse" k="contact_address" />
          <Field label="Lien WhatsApp" k="whatsapp_url" placeholder="https://wa.me/..." />
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
          <h3 className="font-bold">Page d&apos;accueil</h3>
          <Field label="Titre principal" k="hero_title" multiline />
          <Field label="Sous-titre" k="hero_subtitle" multiline />
        </div>

        <div className="p-5 rounded-2xl border border-border bg-card space-y-4">
          <h3 className="font-bold">Mentions légales</h3>
          <Field label="Conditions d&apos;utilisation" k="terms_text" multiline />
          <Field label="Politique de confidentialité" k="privacy_text" multiline />
        </div>

        <div className="p-5 rounded-2xl border border-violet-500/30 bg-violet-500/5 space-y-4 lg:col-span-2" data-testid="display-settings-card">
          <h3 className="font-bold">Affichage &amp; Devise</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="font-medium">Style d&apos;affichage des produits</Label>
              <Select
                value={settings.products_view_mode || 'grid'}
                onValueChange={(v) => setSettings({ ...settings, products_view_mode: v })}
              >
                <SelectTrigger className="mt-1.5" data-testid="view-mode-trigger">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="grid" data-testid="view-mode-grid">Grille (cartes – par défaut)</SelectItem>
                  <SelectItem value="list" data-testid="view-mode-list">Liste (lignes horizontales)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1.5">Choisit comment les produits apparaissent aux clients sur la page Produits.</p>
            </div>
            <div>
              <Label className="font-medium">Taux Gourde (HTG)</Label>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-xs text-muted-foreground">1 USD =</span>
                <Input
                  type="number"
                  step="0.01"
                  min="1"
                  value={settings.htg_rate ?? 131}
                  onChange={(e) => setSettings({ ...settings, htg_rate: parseFloat(e.target.value) || 0 })}
                  data-testid="htg-rate-input"
                  className="font-mono"
                />
                <span className="text-xs text-muted-foreground">HTG</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1.5">Le client peut choisir la devise depuis le menu Navbar.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end sticky bottom-4">
        <Button onClick={handleSave} disabled={saving} size="lg" className="bg-violet-500 hover:bg-violet-600 text-white shadow-lg shadow-violet-500/30">
          <Save className="w-4 h-4 mr-2" /> {saving ? 'Enregistrement...' : 'Enregistrer tout'}
        </Button>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
