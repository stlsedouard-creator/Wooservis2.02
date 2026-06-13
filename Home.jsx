import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, EyeOff, Bitcoin } from 'lucide-react';
import * as Icons from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/button';
import PromoBanner from '../components/PromoBanner';
import ProductCard from '../components/ProductCard';
import { catalog as catalogApi } from '../lib/api';
import { CRYPTOS } from '../mock/mock';

const Home = () => {
  const { t, lang, settings } = useApp();
  const [popular, setPopular] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    Promise.all([catalogApi.products(), catalogApi.categories()])
      .then(([p, c]) => {
        const all = p.products || [];
        const pop = all.filter((x) => x.popular).slice(0, 8);
        setPopular(pop.length ? pop : all.slice(0, 8));
        setCategories(c.categories || []);
      })
      .catch(() => {});
  }, []);

  const heroTitle = settings?.hero_title || `${t('hero1')} ${t('hero2')}`;
  const heroSubtitle = settings?.hero_subtitle || t('heroSub');
  const catName = (c) => c.name?.[lang] || c.name_en || c.name_es || c.name || c.id;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Decorative glow */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 -left-20 w-72 h-72 bg-violet-500/20 rounded-full blur-3xl" />
          <div className="absolute top-40 right-0 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-violet-500/30 bg-violet-500/5 text-violet-400 text-xs font-medium mb-6">
            <Bitcoin className="w-3.5 h-3.5" />
            Bitcoin · Ethereum · USDT · USDC · +20 cryptos
          </div>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05]">
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              {heroTitle}
            </span>
          </h1>
          <p className="mt-6 max-w-xl mx-auto text-base sm:text-lg text-muted-foreground">{heroSubtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link to="/products">
              <Button size="lg" className="bg-violet-500 hover:bg-violet-600 text-white h-12 px-6">
                {t('connectWallet')} <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link to="/products">
              <Button size="lg" variant="outline" className="h-12 px-6 border-violet-500/30 hover:bg-violet-500/10">
                {t('browse')}
              </Button>
            </Link>
          </div>

          {/* Trust badges */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {[
              { icon: Zap, label: t('instant') },
              { icon: Shield, label: t('secure') },
              { icon: EyeOff, label: t('noKyc') },
            ].map((b) => (
              <div key={b.label} className="flex items-center gap-3 justify-center p-4 rounded-xl bg-card/50 border border-border">
                <b.icon className="w-5 h-5 text-violet-400" />
                <span className="text-sm font-medium">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Promo banner */}
      <PromoBanner />

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <h2 className="text-2xl font-bold mb-6">{t('categories')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((c) => {
            const Icon = Icons[c.icon] || Icons.Tag;
            return (
              <Link
                key={c.id}
                to={`/products?cat=${c.id}`}
                className="group flex flex-col items-center justify-center p-4 rounded-xl border border-border bg-card hover:border-violet-500/50 hover:bg-violet-500/5 transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-violet-500/10 flex items-center justify-center mb-2 group-hover:bg-violet-500/20 transition-colors">
                  <Icon className="w-5 h-5 text-violet-400" />
                </div>
                <span className="text-xs text-center font-medium text-muted-foreground group-hover:text-foreground">{catName(c)}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="flex items-end justify-between mb-2">
          <h2 className="text-3xl sm:text-4xl font-bold">{t('popular')}</h2>
          <Link to="/products" className="hidden sm:inline-flex items-center text-sm text-violet-400 hover:text-violet-300">
            {t('viewAll')} <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>
        <p className="text-muted-foreground mb-8">{t('popularSub')}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popular.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Crypto strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="rounded-2xl border border-border bg-gradient-to-br from-violet-500/10 via-card to-card p-8 sm:p-12 text-center">
          <h3 className="text-2xl sm:text-3xl font-bold mb-3">Acceptez toutes les cryptos majeures</h3>
          <p className="text-muted-foreground mb-6">Payez en BTC, ETH, USDT et bien plus encore.</p>
          <div className="flex flex-wrap justify-center gap-3">
            {CRYPTOS.map((c) => (
              <div key={c.id} className="flex items-center gap-2 px-4 py-2 rounded-full border border-border bg-card">
                <span className="w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: c.color }}>{c.icon}</span>
                <span className="text-sm font-medium">{c.symbol}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
