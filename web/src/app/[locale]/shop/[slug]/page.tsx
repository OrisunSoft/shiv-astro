import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { fetchApi } from '@/lib/api';
import { Product } from '@/lib/types';
import { FALLBACK_PRODUCTS } from '@/lib/fallbackData';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export default async function ProductDetailPage({
  params: { locale, slug }
}: {
  params: { locale: string; slug: string };
}) {
  setRequestLocale(locale);
  const res = await fetchApi<{ product: Product }>(`/api/products/${slug}`);
  const product = res?.product ?? FALLBACK_PRODUCTS.find((p) => p.slug === slug);
  if (!product) notFound();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <ProductDetailClient product={product} locale={locale} />
    </div>
  );
}
