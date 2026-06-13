import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import * as Icons from 'lucide-react';
import ProductCard from '../components/ProductCard';
import ProductRow from '../components/ProductRow';
import { useApp } from '../context/AppContext';
import { catalog as catalogApi } from '../lib/api';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const Products = () => {
  const { t, lang, settings } = useApp();
  const viewMode = settings?.products_view_mode === 'list' ? 'list' : 'grid';
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('cat') || 'all';
  const initialQ = searchParams.get('q') || '';
  const [cat, setCat] = useState(initialCat);
  const [sort, setSort] = useState('popular');
  const q = initialQ.toLowerCase();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([catalogApi.products(), catalogApi.categories()])
      .then(([p, c]) => {
        setProducts(p.products || []);
        setCategories(c.categories || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const items = useMemo(() => {
    let list = products.map((p) => ({
      ...p,
      min: p.min_amount,
      max: p.max_amount,
      desc: p.description,
    }));
    if (cat !== 'all') list = list.filter((p) => p.category === cat);
    if (q) list = list.filter((p) => p.name.toLowerCase().includes(q));
    if (sort === 'priceLow') list.sort((a, b) => a.min - b.min);
    else if (sort === 'priceHigh') list.sort((a, b) => b.min - a.min);
    else if (sort === 'topRated') list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    else list.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));
    return list;
  }, [cat, q, sort, products]);

  const setCategory = (id) => {
    setCat(id);
    const params = new URLSearchParams(searchParams);
    if (id === 'all') params.delete('cat');
    else params.set('cat', id);
    setSearchParams(params);
  };

  const catName = (c) => c.name?.[lang] || c.name_en || c.name_es || c.name || c.id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-bold">{t('products')}</h1>
        {q && <p className="text-muted-foreground mt-2">« {initialQ} » — {items.length} résultats</p>}
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <Button
          size="sm"
          variant={cat === 'all' ? 'default' : 'outline'}
          className={cat === 'all' ? 'bg-violet-500 hover:bg-violet-600 text-white' : 'border-border'}
          onClick={() => setCategory('all')}
        >
          {t('allCategories')}
        </Button>
        {categories.map((c) => {
          const Icon = Icons[c.icon] || Icons.Tag;
          const active = cat === c.id;
          return (
            <Button
              key={c.id}
              size="sm"
              variant={active ? 'default' : 'outline'}
              className={active ? 'bg-violet-500 hover:bg-violet-600 text-white' : 'border-border'}
              onClick={() => setCategory(c.id)}
            >
              <Icon className="w-3.5 h-3.5 mr-1.5" />
              {catName(c)}
            </Button>
          );
        })}
      </div>

      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">{items.length} produits</p>
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className="w-48 h-9">
              <SelectValue placeholder={t('sortBy')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">Populaires</SelectItem>
              <SelectItem value="topRated">{t('topRated')}</SelectItem>
              <SelectItem value="priceLow">{t('priceLow')}</SelectItem>
              <SelectItem value="priceHigh">{t('priceHigh')}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-muted-foreground">Chargement...</div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">Aucun produit trouvé.</div>
      ) : viewMode === 'list' ? (
        <div className="space-y-3 max-w-3xl mx-auto" data-testid="products-list-view">
          {items.map((p) => <ProductRow key={p.id} product={p} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" data-testid="products-grid-view">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
};

export default Products;
