import { getTranslations, setRequestLocale } from 'next-intl/server';
import { fetchApi } from '@/lib/api';
import { Product } from '@/lib/types';
import { FALLBACK_PRODUCTS } from '@/lib/fallbackData';
import { Heading } from '@/components/Heading';
import { ShopClient } from '@/components/ShopClient';

export default async function ShopPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'shop' });
  const res = await fetchApi<{ products: Product[] }>('/api/products');
  const products = res?.products?.length ? res.products : FALLBACK_PRODUCTS;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Heading as="h1" locale={locale} className="text-4xl font-bold">
          {t('title')}
        </Heading>
        <p className="mt-2 text-navy/80">{t('subtitle')}</p>
      </div>

      <ShopClient products={products} locale={locale} />
    </div>
  );
}
