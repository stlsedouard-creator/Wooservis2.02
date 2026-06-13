import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Copy, Check, Wallet, Shield, Lock, Clock,
  CheckCircle2, XCircle, ArrowLeft, Smartphone,
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { useApp } from '../context/AppContext';
import { PAYMENT_METHODS as DEFAULT_PAYMENT_METHODS } from '../mock/mock';
import { toast } from '../hooks/use-toast';

const StatusBadge = ({ status }) => {
  if (status === 'validated') {
    return <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/15"><CheckCircle2 className="w-3 h-3 mr-1" /> Validée</Badge>;
  }
  if (status === 'rejected') {
    return <Badge className="bg-red-500/15 text-red-400 border-red-500/30 hover:bg-red-500/15"><XCircle className="w-3 h-3 mr-1" /> Rejetée</Badge>;
  }
  return <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500/15"><Clock className="w-3 h-3 mr-1" /> En cours</Badge>;
};

const TopUp = () => {
  const navigate = useNavigate();
  const { user, balance, topups, loadTopups, createTopUp, refreshUser, fmtPrice, settings } = useApp();

  // Build payment methods from settings (admin-editable) with fallback to mock defaults.
  const PAYMENT_METHODS = (settings?.payment_methods?.length ? settings.payment_methods : DEFAULT_PAYMENT_METHODS).map((m) => ({
    id: m.id,
    name: m.name,
    number: m.number || '',
    holder: m.holder || '',
    qr_url: m.qr_url || '',
    dotColor: m.dotColor || m.dot_color || '#7c3aed',
  }));

  const [method, setMethod] = useState(PAYMENT_METHODS[0].id);
  const [amount, setAmount] = useState('');
  const [transCode, setTransCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const current = PAYMENT_METHODS.find((m) => m.id === method) || PAYMENT_METHODS[0];

  useEffect(() => {
    if (user) loadTopups();
  }, [user, loadTopups]);

  // Auto-refresh balance every 15s in case admin validated
  useEffect(() => {
    if (!user) return;
    const id = setInterval(() => {
      refreshUser();
      loadTopups();
    }, 15000);
    return () => clearInterval(id);
  }, [user, refreshUser, loadTopups]);

  const copyNumber = () => {
    navigator.clipboard.writeText(current.number);
    setCopied(true);
    toast({ title: 'Numéro copié', description: current.number });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login?redirect=/topup');
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      toast({ title: 'Montant invalide', description: 'Saisissez un montant supérieur à 0.' });
      return;
    }
    if (!transCode || transCode.trim().length < 4) {
      toast({ title: 'TransCode invalide', description: 'Entrez le code de transaction reçu par SMS.' });
      return;
    }
    setSubmitting(true);
    try {
      const tx = await createTopUp({
        method: current.name,
        phone: current.number,
        amount: parseFloat(amount),
        trans_code: transCode,
      });
      toast({
        title: 'Demande envoyée',
        description: `${tx.id} • En attente de validation par l'admin.`,
      });
      setAmount('');
      setTransCode('');
    } catch (err) {
      toast({ title: 'Erreur', description: err.message });
    }
    setSubmitting(false);
  };

  const autoQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&bgcolor=ffffff&color=000000&margin=8&data=${encodeURIComponent(`${current.name}:${current.number}`)}`;
  const qrUrl = current.qr_url || autoQrUrl;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <button onClick={() => navigate(-1)} className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4 mr-1" /> Retour
      </button>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold">Recharger mon compte</h1>
          <p className="text-muted-foreground mt-1">Ajoutez du solde via NatCash ou MonCash.</p>
        </div>
        <div className="px-5 py-3 rounded-xl border border-violet-500/30 bg-violet-500/5">
          <p className="text-xs text-muted-foreground">Solde actuel</p>
          <p className="text-2xl font-bold text-violet-400">{fmtPrice(balance)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        {PAYMENT_METHODS.map((m) => {
          const active = method === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setMethod(m.id)}
              className={`p-4 rounded-xl border-2 flex items-center justify-center gap-2 transition-all ${
                active ? 'border-violet-500 bg-violet-500/10' : 'border-border hover:border-violet-500/40'
              }`}
              data-testid={`topup-method-${m.id}`}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: m.dotColor }} />
              <span className="font-semibold text-base">{m.name}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Step 1 */}
          <div className="p-5 sm:p-6 rounded-2xl border border-border bg-card">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-violet-500 text-white flex items-center justify-center text-sm font-bold shrink-0">1</span>
                <h3 className="font-semibold text-base">
                  Envoyez le paiement à ce numéro
                </h3>
              </div>
              <Badge variant="outline" className="border-border text-xs shrink-0">
                <span className="w-1.5 h-1.5 rounded-full mr-1.5" style={{ backgroundColor: current.dotColor }} />
                {current.name}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr,auto] gap-6 items-center">
                <div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Numéro {current.name}</p>
                  <p className="text-4xl sm:text-5xl font-bold tracking-tight tabular-nums mb-1">{current.number}</p>
                  <p className="text-muted-foreground text-sm mb-4">{current.holder}</p>
                  <Button onClick={copyNumber} variant="outline" className="border-violet-500/40 text-violet-400 hover:bg-violet-500/10">
                    {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                    {copied ? 'Copié !' : 'Copier le numéro'}
                  </Button>
                </div>
                <div className="flex flex-col items-center justify-center">
                  <div className="p-2 rounded-xl bg-white">
                    <img src={qrUrl} alt={`QR ${current.name}`} className="w-32 h-32 sm:w-40 sm:h-40 object-contain" />
                  </div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-2">Scanner avec {current.name}</p>
                </div>
              </div>
          </div>

          {/* Step 2 */}
          <div className="p-5 sm:p-6 rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-3 mb-2">
              <span className="w-8 h-8 rounded-full border-2 border-violet-500/40 text-violet-400 flex items-center justify-center text-sm font-bold shrink-0">2</span>
              <h3 className="font-semibold text-base">
                Vous recevrez un SMS avec un TransCode :
              </h3>
            </div>
            <div className="ml-11 inline-block px-3 py-1.5 rounded-md bg-violet-500/10 border border-violet-500/30 font-mono text-sm text-violet-300">
              {current.name === 'MonCash' ? 'MC-2026XXXXXXXX' : '26042056XXXXXXXX'}
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-5 sm:p-6 rounded-2xl border border-border bg-card">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 rounded-full border-2 border-violet-500/40 text-violet-400 flex items-center justify-center text-sm font-bold shrink-0">3</span>
              <h3 className="font-semibold text-base">Entrez le TransCode et le montant envoyé</h3>
            </div>

            {!user ? (
              <div className="ml-0 sm:ml-11 p-4 rounded-lg bg-secondary/50 border border-border flex items-center gap-3">
                <Lock className="w-5 h-5 text-violet-400 shrink-0" />
                <p className="text-sm">
                  Vous devez{' '}
                  <Link to="/login?redirect=/topup" className="text-violet-400 underline font-semibold">vous connecter</Link>
                  {' '}pour recharger votre solde.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="ml-0 sm:ml-11 space-y-4">
                <div>
                  <Label className="font-semibold text-sm">Montant envoyé (USD)</Label>
                  <Input type="number" min="1" step="0.01" placeholder="Ex: 25.00" value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-2 h-11" />
                </div>
                <div>
                  <Label className="font-semibold text-sm">TransCode (reçu par SMS)</Label>
                  <Input placeholder={current.name === 'MonCash' ? 'MC-2026XXXXXXXX' : '26042056XXXXXXXX'} value={transCode} onChange={(e) => setTransCode(e.target.value)} className="mt-2 h-11 font-mono" />
                </div>
                <Button type="submit" disabled={submitting} size="lg" className="w-full bg-violet-500 hover:bg-violet-600 text-white">
                  <Wallet className="w-4 h-4 mr-2" /> {submitting ? 'Envoi...' : 'Soumettre la recharge'}
                </Button>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Shield className="w-3 h-3" /> Votre transaction sera validée manuellement par un administrateur sous 24h.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Right: history */}
        <div>
          <div className="p-5 rounded-2xl border border-border bg-card sticky top-20">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-violet-400" /> Mes recharges
            </h3>
            {!user ? (
              <p className="text-sm text-muted-foreground text-center py-8">Connectez-vous pour voir vos recharges.</p>
            ) : topups.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Aucune recharge pour le moment.</p>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {topups.map((t) => (
                  <div key={t.id} className="p-3 rounded-lg border border-border bg-background/50">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-mono text-muted-foreground">{t.id}</span>
                      <StatusBadge status={t.status} />
                    </div>
                    <p className="text-lg font-bold text-violet-400">{fmtPrice(t.amount)}</p>
                    <p className="text-[11px] text-muted-foreground">{t.method} • {new Date(t.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</p>
                    <p className="text-[10px] text-muted-foreground font-mono mt-1 truncate">TransCode : {t.trans_code}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopUp;
