'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { assetUrl, pickLang } from '@/lib/api';
import { Product } from '@/lib/types';
import { OrderCheckoutModal } from './OrderCheckoutModal';

export function ProductDetailClient({ product, locale }: { product: Product; locale: string }) {
  const t = useTranslations('shop');
  const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : [null];
  const [activeIdx, setActiveIdx] = useState(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const name = pickLang(locale, product.nameEn, product.nameHi);

  return (
    <div className="gold-card p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
      {/* Gallery */}
      <div className="md:col-span-5 space-y-3">
        <div className="relative aspect-square rounded-2xl overflow-hidden border border-gold/40 bg-sand/30">
          <Image src={assetUrl(images[activeIdx])} alt={name} fill className="object-cover" />
          {product.certified && (
            <span className="absolute top-3 left-3 bg-emerald text-pearl text-xs px-3 py-1 rounded-full inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> {t('certified')}
            </span>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex gap-2 overflow-x-auto">
            {images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveIdx(i)}
                className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 ${
                  activeIdx === i ? 'border-royal' : 'border-gold/30'
                }`}
              >
                <Image src={assetUrl(img)} alt={`${name} ${i + 1}`} fill className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="md:col-span-7 space-y-5">
        <div>
          <span className="text-xs uppercase tracking-wider text-royal font-semibold">{product.category}</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-navy mt-1">{name}</h1>
        </div>

        <p className="text-3xl font-bold text-navy">₹{Number(product.price).toLocaleString('en-IN')}</p>

        <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-sand/50 border border-gold/25 text-center">
          <div>
            <p className="text-xs text-navy/65">{t('planet')}</p>
            <p className="font-semibold text-sm text-navy">{product.planet || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-navy/65">{t('rashi')}</p>
            <p className="font-semibold text-sm text-navy">{product.rashi || '—'}</p>
          </div>
          <div>
            <p className="text-xs text-navy/65">{t('carat')}</p>
            <p className="font-semibold text-sm text-navy">{product.carat ? `${product.carat} ct` : '—'}</p>
          </div>
        </div>

        <p className="text-sm sm:text-base text-navy/85 leading-relaxed">
          {pickLang(locale, product.descEn, product.descHi)}
        </p>

        {product.certificateUrl && (
          <div className="p-4 rounded-2xl border border-emerald/30 bg-emerald/5 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-navy">{t('labCert')}</p>
              <p className="text-xs text-navy/70">Gemological verification included</p>
            </div>
            <a
              href={assetUrl(product.certificateUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold text-royal underline"
            >
              View Certificate
            </a>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            disabled={product.stock <= 0}
            onClick={() => setCheckoutOpen(true)}
            className="gold-btn px-7 py-3 rounded-full text-sm min-h-[48px] disabled:opacity-50"
          >
            {product.stock > 0 ? t('enquireBuy') : t('outOfStock')}
          </button>

          <Link
            href="/talk-to-expert"
            className="px-6 py-3 rounded-full text-sm font-semibold border border-royal text-royal hover:bg-royal hover:text-pearl transition-colors inline-flex items-center justify-center gap-2 min-h-[48px]"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t('consultBefore')}</span>
          </Link>
        </div>
      </div>

      <OrderCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        type="PRODUCT"
        itemId={product.id}
        itemTitle={name}
        unitPrice={Number(product.price)}
        requireAddress={true}
        locale={locale}
      />
    </div>
  );
}
