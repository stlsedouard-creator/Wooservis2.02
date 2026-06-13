import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, Minus, Plus, Check, Copy, Wallet, Bitcoin } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useApp } from '../context/AppContext';
import { CRYPTOS } from '../mock/mock';
import { toast } from '../hooks/use-toast';
import { orders as ordersApi } from '../lib/api';

const Cart = () => {
  const { t, cart, fmtPrice, updateQty, removeFromCart, clearCart, user, balance, refreshUser, settings } = useApp();
  const navigate = useNavigate();
  const [selectedCrypto, setSelectedCrypto] = useState(CRYPTOS[0].id);
  const [payMethod, setPayMethod] = useState('balance'); // balance | crypto
  const [step, setStep] = useState('cart'); // cart -> pay -> success
  const [submitting, setSubmitting] = useState(false);
  const [lastOrderId, setLastOrderId] = useState(null);
  const [cryptoTransCode, setCryptoTransCode] = useState('');

  const subtotal = cart.reduce((s, i) => s + i.amount * i.qty, 0);
  const fees = subtotal > 0 ? 0.5 : 0;
  const total = subtotal + fees;
  const crypto = CRYPTOS.find((c) => c.id === selectedCrypto);
  const cryptoAmount = (total * crypto.rate).toFixed(crypto.rate < 1 ? 8 : 2);

  // Admin-configured wallet for the selected crypto (with network label like "TRC20")
  const adminWallet = (settings?.crypto_wallets || []).find((w) => w.id === selectedCrypto);
  const cryptoAddress = adminWallet?.address || '';
  const cryptoNetwork = adminWallet?.network || '';

  const canPayWithBalance = balance >= total;

  if (cart.length === 0 && step === 'cart') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-violet-500/10 flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-violet-400" />
        </div>
        <h1 className="text-2xl font-bold mb-2">{t('empty')}</h1>
        <p className="text-muted-foreground mb-6">Découvrez nos meilleures cartes-cadeaux.</p>
        <Link to="/products">
          <Button className="bg-violet-500 hover:bg-violet-600 text-white">{t('continueShopping')}</Button>
        </Link>
      </div>
    );
  }

  const handleCheckout = () => {
    if (!user) {
      toast({ title: 'Connectez-vous', description: 'Vous devez vous connecter pour passer commande.' });
      navigate('/login?redirect=/cart');
      return;
    }
    setStep('pay');
  };

  const submitOrder = async (method) => {
    if (method === 'crypto' && !cryptoTransCode.trim()) {
      toast({ title: 'Transaction ID requis', description: 'Veuillez saisir l\'ID de transaction de votre paiement crypto.', variant: 'destructive' });
      return;
    }
    if (method === 'crypto' && !cryptoAddress) {
      toast({ title: 'Adresse non configurée', description: 'Choisissez une autre crypto ou contactez le support.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        items: cart.map((c) => ({
          product_id: c.productId, name: c.name, amount: c.amount,
          qty: c.qty, logo: c.logo, bg: c.bg,
        })),
        payment_method: method,
        crypto: method === 'crypto' ? crypto.symbol : null,
        trans_code: method === 'crypto' ? cryptoTransCode.trim() : null,
      };
      const { order } = await ordersApi.create(payload);
      setLastOrderId(order.id);
      await refreshUser();
      clearCart();
      setCryptoTransCode('');
      setStep('success');
    } catch (e) {
      toast({ title: 'Erreur', description: e.message });
    }
    setSubmitting(false);
  };

  if (step === 'success') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center mb-6">
          <Check className="w-10 h-10 text-emerald-400" strokeWidth={3} />
        </div>
        <h1 className="text-3xl font-bold mb-2">Commande créée !</h1>
        {lastOrderId && <p className="text-sm text-muted-foreground mb-2 font-mono">{lastOrderId}</p>}
        <p className="text-muted-foreground mb-8">
          {payMethod === 'balance'
            ? 'Votre commande a été validée. Vous recevrez votre code par email.'
            : 'Votre commande est en attente de confirmation du paiement crypto.'}
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link to="/orders"><Button variant="outline">Voir mes commandes</Button></Link>
          <Link to="/products"><Button className="bg-violet-500 hover:bg-violet-600 text-white">Continuer</Button></Link>
        </div>
      </div>
    );
  }

  if (step === 'pay') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-6">Mode de paiement</h1>

        {/* Method choice */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <button
            onClick={() => setPayMethod('balance')}
            disabled={!canPayWithBalance}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              payMethod === 'balance' ? 'border-violet-500 bg-violet-500/10' : 'border-border hover:border-violet-500/40'
            } ${!canPayWithBalance ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Wallet className="w-5 h-5 text-violet-400 mb-2" />
            <p className="font-semibold">Mon solde</p>
            <p className="text-sm text-muted-foreground">{fmtPrice(balance)} disponible</p>
            {!canPayWithBalance && <p className="text-xs text-red-400 mt-1">Solde insuffisant</p>}
          </button>
          <button
            onClick={() => setPayMethod('crypto')}
            className={`p-4 rounded-xl border-2 text-left transition-all ${
              payMethod === 'crypto' ? 'border-violet-500 bg-violet-500/10' : 'border-border hover:border-violet-500/40'
            }`}
          >
            <Bitcoin className="w-5 h-5 text-violet-400 mb-2" />
            <p className="font-semibold">Crypto</p>
            <p className="text-sm text-muted-foreground">BTC, ETH, USDT, +20</p>
          </button>
        </div>

        {payMethod === 'crypto' && (
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-3">Choisir une crypto</label>
              <div className="grid grid-cols-3 gap-2">
                {CRYPTOS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCrypto(c.id)}
                    className={`p-3 rounded-lg border-2 transition-all flex flex-col items-center gap-1 ${
                      selectedCrypto === c.id ? 'border-violet-500 bg-violet-500/10' : 'border-border hover:border-violet-500/50'
                    }`}
                  >
                    <span className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold" style={{ backgroundColor: c.color }}>{c.icon}</span>
                    <span className="text-xs font-semibold">{c.symbol}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card mb-4">
              <p className="text-sm text-muted-foreground mb-1">Montant à envoyer</p>
              <p className="text-3xl font-bold text-violet-400 mb-4">{cryptoAmount} {crypto.symbol}</p>

              <div className="flex items-baseline gap-2 mb-1 flex-wrap">
                <p className="text-sm text-muted-foreground">Adresse {crypto.name}</p>
                {cryptoNetwork && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-violet-500/15 text-violet-300 border border-violet-500/40" data-testid="crypto-network-badge">
                    Réseau&nbsp;: {cryptoNetwork}
                  </span>
                )}
              </div>

              {cryptoAddress ? (
                <div className="flex items-center gap-2 p-3 bg-secondary rounded-lg">
                  <code className="flex-1 text-xs break-all" data-testid="crypto-address-text">{cryptoAddress}</code>
                  <button
                    onClick={() => { navigator.clipboard.writeText(cryptoAddress); toast({ title: 'Copié !' }); }}
                    className="p-1.5 hover:bg-background rounded"
                    data-testid="copy-crypto-address-btn"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="p-3 bg-amber-500/5 border border-amber-500/30 rounded-lg text-xs text-amber-300" data-testid="crypto-address-missing">
                  Adresse {crypto.symbol} non configurée par l&apos;administrateur.
                  Veuillez choisir une autre méthode de paiement ou contacter le support.
                </div>
              )}
            </div>

            {cryptoAddress && (
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Transaction ID (hash de la transaction) <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={cryptoTransCode}
                  onChange={(e) => setCryptoTransCode(e.target.value)}
                  placeholder="0x... ou hash de votre transaction"
                  className="w-full h-11 px-3 rounded-lg bg-card border border-border focus:border-violet-500 focus:outline-none font-mono text-sm"
                  data-testid="crypto-trans-code-input"
                />
                <p className="text-[10px] text-muted-foreground mt-1.5">
                  Copiez le hash de transaction depuis votre wallet (TXID/hash). Obligatoire pour validation.
                </p>
              </div>
            )}
          </>
        )}

        {payMethod === 'balance' && (
          <div className="p-5 rounded-xl border border-border bg-card mb-4">
            <div className="flex items-center justify-between mb-3 text-sm">
              <span className="text-muted-foreground">Solde actuel</span>
              <span className="font-semibold">{fmtPrice(balance)}</span>
            </div>
            <div className="flex items-center justify-between mb-3 text-sm">
              <span className="text-muted-foreground">Total à payer</span>
              <span className="font-semibold">{fmtPrice(total)}</span>
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-border font-bold">
              <span>Solde après paiement</span>
              <span className="text-violet-400">{fmtPrice(Math.max(0, balance - total))}</span>
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => setStep('cart')} className="flex-1">Retour</Button>
          <Button
            disabled={submitting || (payMethod === 'balance' && !canPayWithBalance)}
            onClick={() => submitOrder(payMethod)}
            className="flex-1 bg-violet-500 hover:bg-violet-600 text-white"
          >
            {submitting ? 'Traitement...' : (payMethod === 'balance' ? 'Payer avec mon solde' : 'J\u2019ai pay\u00e9')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl sm:text-4xl font-bold mb-8">{t('yourCart')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          {cart.map((item, i) => (
            <div key={i} className="flex gap-4 p-4 rounded-xl border border-border bg-card">
              <div className="w-20 h-20 rounded-lg flex items-center justify-center shrink-0 overflow-hidden relative" style={{ backgroundColor: item.bg }}>
                <img
                  src={item.logo} alt={item.name}
                  className="max-h-12 max-w-[80%] object-contain"
                  onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }}
                />
                <span className="hidden text-[10px] font-bold text-center px-1" style={{ color: item.bg === '#ffffff' || item.bg.toLowerCase() === '#fff' ? '#000' : '#fff' }}>{item.name}</span>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{item.name}</h3>
                <p className="text-sm text-muted-foreground">{fmtPrice(item.amount)}</p>
                <div className="mt-2 inline-flex items-center border border-border rounded-lg">
                  <button onClick={() => updateQty(i, item.qty - 1)} className="p-1.5 hover:bg-secondary"><Minus className="w-3 h-3" /></button>
                  <span className="px-3 text-sm font-semibold tabular-nums">{item.qty}</span>
                  <button onClick={() => updateQty(i, item.qty + 1)} className="p-1.5 hover:bg-secondary"><Plus className="w-3 h-3" /></button>
                </div>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button onClick={() => removeFromCart(i)} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
                <span className="font-bold text-violet-400">{fmtPrice(item.amount * item.qty)}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="p-6 rounded-xl border border-border bg-card sticky top-20">
            <h3 className="font-bold text-lg mb-4">Résumé</h3>
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">{t('subtotal')}</span><span>{fmtPrice(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">{t('fees')}</span><span>{fmtPrice(fees)}</span></div>
            </div>
            <div className="pt-4 border-t border-border flex justify-between text-lg font-bold mb-4">
              <span>{t('total')}</span><span className="text-violet-400">{fmtPrice(total)}</span>
            </div>
            <Button onClick={handleCheckout} className="w-full bg-violet-500 hover:bg-violet-600 text-white" size="lg">{t('checkout')}</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
