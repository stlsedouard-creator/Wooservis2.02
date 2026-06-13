import React, { useEffect, useState, useCallback } from 'react';
import AdminLayout from './AdminLayout';
import { CheckCircle2, XCircle, Smartphone, Save, Settings as SettingsIcon } from 'lucide-react';
import { admin as adminApi, catalog as catalogApi } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import ImagePicker from '../../components/ImagePicker';
import { toast } from '../../hooks/use-toast';

const TopupStatusBadge = ({ status }) => {
  if (status === 'validated') return <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30">Validée</Badge>;
  if (status === 'rejected') return <Badge className="bg-red-500/15 text-red-400 border-red-500/30">Rejetée</Badge>;
  return <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30">En cours</Badge>;
};

const PaymentMethodsConfig = () => {
  const { loadSettings } = useApp();
  const [methods, setMethods] = useState(null);
  const [wallets, setWallets] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const { settings } = await catalogApi.settings();
      setMethods(settings?.payment_methods || []);
      setWallets(settings?.crypto_wallets || []);
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateMethod = (id, patch) => {
    setMethods((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };
  const updateWallet = (id, patch) => {
    setWallets((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  };

  const save = async () => {
    setSaving(true);
    try {
      const normalized = methods.map((m) => ({
        id: m.id,
        name: m.name,
        number: m.number || '',
        holder: m.holder || '',
        qr_url: m.qr_url || '',
        dot_color: m.dot_color || m.dotColor || '#7c3aed',
      }));
      const cw = (wallets || []).map((w) => ({
        id: w.id,
        name: w.name,
        symbol: w.symbol,
        address: (w.address || '').trim(),
        network: (w.network || '').trim(),
      }));
      await adminApi.updateSettings({ payment_methods: normalized, crypto_wallets: cw });
      toast({ title: 'Paramètres de paiement mis à jour' });
      if (loadSettings) await loadSettings();
    } catch (e) {
      toast({ title: 'Erreur', description: e.message });
    }
    setSaving(false);
  };

  if (!methods || !wallets) return null;

  return (
    <div className="mb-8 p-5 rounded-2xl border border-violet-500/30 bg-violet-500/5" data-testid="payment-methods-config">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
            <SettingsIcon className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h2 className="font-bold text-lg">Configuration des paiements</h2>
            <p className="text-xs text-muted-foreground">Méthodes mobile + adresses crypto affichées aux clients.</p>
          </div>
        </div>
        <Button onClick={save} disabled={saving} className="bg-violet-500 hover:bg-violet-600 text-white" data-testid="save-payment-methods-btn">
          <Save className="w-4 h-4 mr-2" /> {saving ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </div>

      <h4 className="font-semibold text-sm mb-3">Mobile Money (NatCash / MonCash)</h4>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {methods.map((m) => (
          <div key={m.id} className="p-4 rounded-xl border border-border bg-card" data-testid={`pm-card-${m.id}`}>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.dot_color || m.dotColor || '#7c3aed' }} />
              <h3 className="font-semibold">{m.name}</h3>
              <Badge variant="outline" className="text-[10px] ml-auto">{m.id}</Badge>
            </div>

            <div className="space-y-3">
              <div>
                <Label className="text-xs font-semibold">Numéro affiché</Label>
                <Input
                  value={m.number || ''}
                  onChange={(e) => updateMethod(m.id, { number: e.target.value })}
                  placeholder="Ex: 33570527"
                  className="mt-1.5 font-mono"
                  data-testid={`pm-${m.id}-number`}
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Titulaire du compte</Label>
                <Input
                  value={m.holder || ''}
                  onChange={(e) => updateMethod(m.id, { holder: e.target.value })}
                  placeholder="Ex: Wooservis Haiti"
                  className="mt-1.5"
                  data-testid={`pm-${m.id}-holder`}
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">QR code (laisser vide pour QR auto)</Label>
                <div className="mt-1.5">
                  <ImagePicker
                    value={m.qr_url || ''}
                    onChange={(url) => updateMethod(m.id, { qr_url: url })}
                    testIdPrefix={`pm-${m.id}-qr`}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h4 className="font-semibold text-sm mb-3">Adresses Crypto (paiement panier)</h4>
      <p className="text-xs text-muted-foreground mb-3">Renseignez votre adresse et le réseau (TRC20, ERC20, BEP20…) pour chaque crypto que vous acceptez. Laissez l&apos;adresse vide pour désactiver une crypto.</p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3" data-testid="crypto-wallets-grid">
        {wallets.map((w) => (
          <div key={w.id} className="p-4 rounded-xl border border-border bg-card" data-testid={`wallet-card-${w.id}`}>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="font-semibold">{w.name}</h3>
              <Badge variant="outline" className="text-[10px] ml-auto">{w.symbol}</Badge>
            </div>
            <div className="space-y-3">
              <div>
                <Label className="text-xs font-semibold">Adresse {w.symbol}</Label>
                <Input
                  value={w.address || ''}
                  onChange={(e) => updateWallet(w.id, { address: e.target.value })}
                  placeholder={`Votre adresse ${w.symbol}…`}
                  className="mt-1.5 font-mono text-xs"
                  data-testid={`wallet-${w.id}-address`}
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Réseau / Chain</Label>
                <Input
                  value={w.network || ''}
                  onChange={(e) => updateWallet(w.id, { network: e.target.value })}
                  placeholder="Ex: TRC20, ERC20, BEP20…"
                  className="mt-1.5 font-mono"
                  data-testid={`wallet-${w.id}-network`}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminTopups = () => {
  const { fmtPrice } = useApp();
  const [topups, setTopups] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.listTopups();
      setTopups(data.topups);
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleValidate = async (t) => {
    try {
      await adminApi.validateTopup(t.id);
      toast({ title: 'Recharge validée', description: `${fmtPrice(t.amount)} crédité à ${t.user_email}` });
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };
  const handleReject = async (t) => {
    try {
      await adminApi.rejectTopup(t.id);
      toast({ title: 'Recharge rejetée', description: t.id });
      load();
    } catch (e) { toast({ title: 'Erreur', description: e.message }); }
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Recharges</h1>
        <p className="text-muted-foreground">{topups.length} demandes de recharge</p>
      </div>

      <PaymentMethodsConfig />

      <div className="mb-4">
        <h2 className="font-bold text-lg">Demandes de recharge</h2>
        <p className="text-xs text-muted-foreground">Valider ou rejeter les recharges envoyées par les clients.</p>
      </div>

      {loading ? (
        <div className="p-8 text-center text-muted-foreground">Chargement...</div>
      ) : topups.length === 0 ? (
        <div className="p-8 text-center text-muted-foreground">Aucune recharge en attente.</div>
      ) : (
        <div className="space-y-3">
          {topups.map((t) => (
            <div key={t.id} className="p-4 rounded-xl border border-border bg-card">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5 text-violet-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-mono text-xs text-muted-foreground">{t.id}</span>
                    <TopupStatusBadge status={t.status} />
                    <Badge variant="outline" className="text-[10px]">{t.method}</Badge>
                  </div>
                  <p className="font-medium text-sm truncate">{t.user_email}</p>
                  <p className="text-xs text-muted-foreground font-mono">TransCode : {t.trans_code}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-violet-400">{fmtPrice(t.amount)}</p>
                  <p className="text-[10px] text-muted-foreground">{new Date(t.created_at).toLocaleString('fr-FR')}</p>
                </div>
                {t.status === 'pending' && (
                  <div className="flex gap-2 shrink-0">
                    <Button size="sm" onClick={() => handleValidate(t)} className="bg-emerald-500 hover:bg-emerald-600 text-white" data-testid={`validate-topup-${t.id}`}>
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Valider
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleReject(t)} className="border-red-500/40 text-red-400 hover:bg-red-500/10" data-testid={`reject-topup-${t.id}`}>
                      <XCircle className="w-3.5 h-3.5 mr-1" /> Rejeter
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminTopups;
