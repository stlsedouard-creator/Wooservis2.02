import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Star, ShoppingCart, ArrowLeft, Zap, Shield, EyeOff, Minus, Plus, Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useApp } from '../context/AppContext';
import { catalog as catalogApi } from '../lib/api';
import { toast } from '../hooks/use-toast';
import ProductTierRow from '../components/ProductTierRow';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, fmtPrice, addToCart } = useApp();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    catalogApi.product(id)
      .then((d) => {
        setProduct(d.product);
        const denoms = d.product.denominations || [];
        setAmount(denoms[1] || denoms[0] || d.product.min_amount || 25);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-muted-foreground">Chargement...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <p className="text-muted-foreground">Produit introuvable.</p>
        <Link to="/products" className="text-violet-400 mt-4 inline-block">Retour aux produits</Link>
      </div>
    );
  }

  const handleAdd = () => {
    addToCart({ productId: product.id, name: product.name, amount, logo: product.logo, bg: product.bg, qty });
    toast({ title: 'Ajouté au panier', description: `${product.name} — ${fmtPrice(amount)} × ${qty}` });
  };

  const handleBuyNow = () => {
    addToCart({ productId: product.id, name: product.name, amount, logo: product.logo, bg: product.bg, qty });
    navigate('/cart');
  };

  const handleAddTier = (tier, tierQty) => {
    addToCart({
      productId: product.id,
      name: `${product.name} — ${tier.label}`,
      amount: parseFloat(tier.price) || 0,
      logo: tier.image || product.logo,
      bg: product.bg,
      qty: tierQty,
    });
    toast({ title: 'Ajouté au panier', description: `${tier.label} × ${tierQty}` });
  };

  const denoms = product.denominations || [];
  const isTiersMode = product.detail_view_mode === 'tiers' && Array.isArray(product.tiers) && product.tiers.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4 mr-1" /> {t('back')}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="rounded-2xl border border-border overflow-hidden">
          <div className="h-80 sm:h-96 flex items-center justify-center p-12 relative" style={{ backgroundColor: product.bg }}>
            <img
              src={product.logo} alt={product.name}
              className="max-h-32 max-w-[70%] object-contain"
              onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }}
            />
            <span
              className="hidden font-extrabold text-4xl sm:text-5xl tracking-tight"
              style={{ color: product.bg === '#ffffff' || (product.bg || '').toLowerCase() === '#fff' ? '#000' : '#fff' }}
            >
              {product.name}
            </span>
          </div>
        </div>

        <div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">{product.name}</h1>
          <div className="flex items-center gap-2 mb-6">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} className={`w-4 h-4 ${s <= product.rating ? 'fill-violet-400 text-violet-400' : 'text-muted-foreground/40'}`} />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">{product.reviews} {t('reviews')}</span>
          </div>

          <p className="text-muted-foreground mb-6">{product.description || product.desc}</p>

          {isTiersMode ? (
            /* === Multi-tiers view (Style B) === */
            <div className="space-y-3" data-testid="product-tiers-view">
              <p className="text-sm font-semibold mb-2">Choisissez votre pack :</p>
              {product.tiers.map((tier, i) => (
                <ProductTierRow
                  key={`${tier.label}-${i}`}
                  idx={i}
                  tier={tier}
                  product={product}
                  fmtPrice={fmtPrice}
                  category={product.category}
                  onAdd={handleAddTier}
                />
              ))}
              <Link to="/cart" className="block">
                <Button className="w-full bg-violet-500 hover:bg-violet-600 text-white mt-4" size="lg" data-testid="go-to-cart-btn">
                  <ShoppingCart className="w-4 h-4 mr-2" /> Voir mon panier
                </Button>
              </Link>
            </div>
          ) : (
            /* === Standard view (Style A) === */
            <div data-testid="product-single-view">
              {denoms.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium mb-3">{t('selectAmount')}</label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {denoms.map((d) => (
                      <button
                        key={d}
                        onClick={() => setAmount(d)}
                        className={`px-3 py-3 rounded-lg border-2 text-sm font-semibold transition-all ${
                          amount === d
                            ? 'border-violet-500 bg-violet-500/10 text-violet-300'
                            : 'border-border hover:border-violet-500/50'
                        }`}
                      >
                        {fmtPrice(d)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-6">
                <label className="block text-sm font-medium mb-3">{t('quantity')}</label>
                <div className="inline-flex items-center border border-border rounded-lg">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 hover:bg-secondary rounded-l-lg">
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-6 font-semibold tabular-nums">{qty}</span>
                  <button onClick={() => setQty(qty + 1)} className="p-3 hover:bg-secondary rounded-r-lg">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-card border border-border mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t('total')}</span>
                  <span className="text-2xl font-bold text-violet-400">{fmtPrice(amount * qty)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mb-6">
                <Button onClick={handleAdd} variant="outline" size="lg" className="flex-1 border-violet-500/40 text-violet-400 hover:bg-violet-500/10">
                  <ShoppingCart className="w-4 h-4 mr-2" /> {t('addToCart')}
                </Button>
                <Button onClick={handleBuyNow} size="lg" className="flex-1 bg-violet-500 hover:bg-violet-600 text-white">
                  {t('payWithCrypto')}
                </Button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {[
              { icon: Zap, label: t('instant') }, { icon: Shield, label: t('secure') }, { icon: EyeOff, label: t('noKyc') },
            ].map((b) => (
              <div key={b.label} className="flex items-center gap-3 text-sm">
                <div className="w-7 h-7 rounded-full bg-violet-500/10 flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 text-violet-400" />
                </div>
                <span>{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
