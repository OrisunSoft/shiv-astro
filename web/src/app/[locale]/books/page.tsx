import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { BookOpen } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { assetUrl, fetchApi, pickLang } from '@/lib/api';
import { Book } from '@/lib/types';
import { FALLBACK_BOOKS } from '@/lib/fallbackData';
import { Heading } from '@/components/Heading';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function BooksPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'books' });
  const tShop = await getTranslations({ locale, namespace: 'shop' });
  const res = await fetchApi<{ books: Book[] }>('/api/books');
  const books = res?.books?.length ? res.books : FALLBACK_BOOKS;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Heading as="h1" locale={locale} className="text-4xl font-bold">
          {t('title')}
        </Heading>
        <p className="mt-2 text-navy/80">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
        {books.map((b) => (
          <Link
            key={b.id}
            href={`/books/${b.slug}`}
            className="gold-card overflow-hidden flex flex-col justify-between group"
          >
            <div>
              <div className="relative w-full aspect-[2/3] overflow-hidden bg-sky-soft">
                <Image
                  src={assetUrl(b.coverUrl)}
                  alt={pickLang(locale, b.titleEn, b.titleHi)}
                  fill
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
                <span className="absolute top-2.5 left-2.5 text-[11px] px-2.5 py-0.5 rounded-full bg-pearl/95 text-navy font-semibold inline-flex items-center gap-1 shadow-sm">
                  <BookOpen className="w-3 h-3 text-royal" /> {t('pdfBadge')}
                </span>
              </div>
              <div className="p-4 pb-2">
                <span className="inline-block text-[11px] px-2.5 py-0.5 rounded-full bg-pista text-pista-deep font-semibold mb-1.5">
                  {b.isFree ? t('free') : `₹${Number(b.price).toLocaleString('en-IN')}`}
                </span>
                <h2 className="font-bold text-navy text-sm sm:text-base leading-snug line-clamp-2">
                  {pickLang(locale, b.titleEn, b.titleHi)}
                </h2>
                <p className="text-xs text-royal mt-1 truncate">{pickLang(locale, b.authorEn, b.authorHi)}</p>
              </div>
            </div>

            <div className="px-4 pb-4 pt-2">
              <span className="gold-btn w-full py-2 rounded-full text-center text-xs min-h-[38px] flex items-center justify-center">
                {b.isFree ? t('downloadFree') : tShop('enquireBuy')}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
