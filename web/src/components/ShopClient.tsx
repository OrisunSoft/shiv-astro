'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Search, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { assetUrl, pickLang } from '@/lib/api';
import { Product } from '@/lib/types';

export function ShopClient({ products, locale }: { products: Product[]; locale: string }) {
  const t = useTranslations('shop');

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [planet, setPlanet] = useState('');
  const [rashi, setRashi] = useState('');
  const [maxPrice, setMaxPrice] = useState(50000);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const categories = useMemo(() => Array.from(new Set(products.map((p) => p.category).filter(Boolean))), [products]);
  const planets = useMemo(() => Array.from(new Set(products.map((p) => p.planet).filter(Boolean))) as string[], [products]);
  const rashis = useMemo(() => Array.from(new Set(products.map((p) => p.rashi).filter(Boolean))) as string[], [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (category && p.category !== category) return false;
      if (planet && p.planet !== planet) return false;
      if (rashi && p.rashi !== rashi) return false;
      if (Number(p.price) > maxPrice) return false;
      if (q) {
        const text = `${p.nameEn} ${p.nameHi || ''} ${p.category} ${p.planet || ''} ${p.rashi || ''}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sortBy === 'price_desc') return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    return list;
  }, [products, query, category, planet, rashi, maxPrice, sortBy]);

  const clearAll = () => {
    setQuery('');
    setCategory('');
    setPlanet('');
    setRashi('');
    setMaxPrice(50000);
    setSortBy('featured');
  };

  const FilterPanel = (
    <div className="space-y-5 text-sm">
      <div className="flex items-center justify-between border-b border-royal/15 pb-3">
        <span className="font-bold text-navy flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-royal" />
          {locale === 'hi' ? 'फ़िल्टर' : 'Filters'}
        </span>
        <button type="button" onClick={clearAll} className="text-xs font-semibold text-royal hover:underline">
          {locale === 'hi' ? 'साफ़ करें' : 'Clear All'}
        </button>
      </div>

      {/* Category */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-navy/65 mb-2">{t('allCategories')}</p>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setCategory('')}
            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              category === '' ? 'bg-navy text-pearl' : 'hover:bg-sky-soft text-navy'
            }`}
          >
            {t('allCategories')}
          </button>
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                category === c ? 'bg-navy text-pearl' : 'hover:bg-sky-soft text-navy'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Planet */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-navy/65 mb-2">{t('planet')}</p>
        <div className="flex flex-wrap gap-1.5">
          {planets.map((pl) => (
            <button
              key={pl}
              type="button"
              onClick={() => setPlanet(planet === pl ? '' : pl)}
              className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                planet === pl ? 'bg-royal text-pearl border-royal' : 'bg-ivory border-royal/20 text-navy hover:bg-sky-soft'
              }`}
            >
              {pl}
            </button>
          ))}
        </div>
      </div>

      {/* Rashi */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-navy/65 mb-2">{t('rashi')}</p>
        <select
          value={rashi}
          onChange={(e) => setRashi(e.target.value)}
          className="w-full rounded-xl border border-royal/20 bg-ivory px-3 py-2 text-xs min-h-[38px]"
        >
          <option value="">{t('allRashis')}</option>
          {rashis.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Max Price */}
      <div>
        <div className="flex justify-between text-xs font-medium mb-1">
          <span className="text-navy/70">{t('maxPrice')}</span>
          <span className="font-bold text-navy">₹{maxPrice.toLocaleString('en-IN')}</span>
        </div>
        <input
          type="range"
          min={1000}
          max={50000}
          step={500}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-gold h-2"
        />
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:col-span-3 gold-card p-5 sticky top-24">{FilterPanel}</aside>

      {/* Main Content */}
      <div className="lg:col-span-9 space-y-5">
        {/* Search + Sort Bar */}
        <div className="gold-card p-3 sm:p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-navy/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={locale === 'hi' ? 'रत्न, ग्रह या राशि खोजें...' : 'Search gemstones, planet, rashi...'}
              className="w-full pl-10 pr-4 py-2 rounded-full border border-royal/20 bg-sky-soft/60 text-sm min-h-[40px]"
            />
          </div>

          <div className="flex items-center gap-2 justify-between sm:justify-end">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden px-3.5 py-2 rounded-full border border-royal/25 bg-sky-soft text-xs font-semibold inline-flex items-center gap-1.5 min-h-[40px]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{locale === 'hi' ? 'फ़िल्टर' : 'Filters'}</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')}
              className="rounded-full border border-royal/20 bg-ivory px-3.5 py-2 text-xs font-medium min-h-[40px]"
            >
              <option value="featured">{locale === 'hi' ? 'लोकप्रिय' : 'Sort: Featured'}</option>
              <option value="price_asc">{locale === 'hi' ? 'कम से अधिक मूल्य' : 'Price: Low to High'}</option>
              <option value="price_desc">{locale === 'hi' ? 'अधिक से कम मूल्य' : 'Price: High to Low'}</option>
            </select>
          </div>
        </div>

        {/* Mobile Filter Drawer */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 bg-navy/50 flex justify-end lg:hidden">
            <div className="bg-pearl w-80 max-w-full h-full p-5 overflow-y-auto shadow-soft-lg">
              <div className="flex justify-end mb-2">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-2 rounded-full hover:bg-sky-soft"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {FilterPanel}
            </div>
          </div>
        )}

        {/* Product Grid (2 cards per row) */}
        <div className="grid grid-cols-2 gap-3 sm:gap-5">
          {filtered.map((p) => {
            const firstImg = Array.isArray(p.images) && p.images[0] ? p.images[0] : null;
            return (
              <div key={p.id} className="gold-card p-2.5 sm:p-4 flex flex-col justify-between group">
                <div>
                  <Link href={`/shop/${p.slug}`} className="block relative aspect-square rounded-xl overflow-hidden bg-sky-soft mb-2.5 sm:mb-3 border border-royal/10">
                    <Image
                      src={assetUrl(firstImg)}
                      alt={pickLang(locale, p.nameEn, p.nameHi)}
                      fill
                      className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    {p.certified && (
                      <span className="absolute top-2 left-2 bg-emerald text-pearl text-[10px] sm:text-xs px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full inline-flex items-center gap-1 shadow-sm">
                        <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> {t('certified')}
                      </span>
                    )}
                  </Link>
                  <h2 className="font-bold text-navy text-xs sm:text-base line-clamp-2">{pickLang(locale, p.nameEn, p.nameHi)}</h2>
                  <p className="text-[11px] sm:text-xs text-royal font-medium mt-1 line-clamp-1">
                    {p.planet ? `${t('planet')}: ${p.planet}` : ''}
                    {p.rashi ? ` • ${t('rashi')}: ${p.rashi}` : ''}
                    {p.carat ? ` • ${p.carat} ${t('carat')}` : ''}
                  </p>
                </div>
                <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-royal/10 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm sm:text-lg font-bold text-navy">₹{Number(p.price).toLocaleString('en-IN')}</p>
                  <Link
                    href={`/shop/${p.slug}`}
                    className="gold-btn px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs min-h-[34px] sm:min-h-[38px] inline-flex items-center"
                  >
                    {t('enquireBuy')}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
