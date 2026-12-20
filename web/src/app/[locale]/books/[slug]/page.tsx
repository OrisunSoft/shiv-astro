import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { assetUrl, fetchApi, pickLang } from '@/lib/api';
import { Book } from '@/lib/types';
import { FALLBACK_BOOKS } from '@/lib/fallbackData';
import { Heading } from '@/components/Heading';
import { BookDetailClient } from '@/components/BookDetailClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function BookDetailPage({
  params: { locale, slug }
}: {
  params: { locale: string; slug: string };
}) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'books' });
  const res = await fetchApi<{ book: Book }>(`/api/books/${slug}`);
  const book = res?.book ?? FALLBACK_BOOKS.find((b) => b.slug === slug);
  if (!book) notFound();
  const title = pickLang(locale, book.titleEn, book.titleHi);
  const author = pickLang(locale, book.authorEn, book.authorHi);
  const desc = pickLang(locale, book.descEn, book.descHi);
  const toc = pickLang(locale, book.tocEn, book.tocHi);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="gold-card p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-4">
          <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-gold/40 bg-sand/30">
            <Image src={assetUrl(book.coverUrl)} alt={title} fill className="object-cover" />
          </div>
        </div>

        <div className="md:col-span-8 space-y-5">
          <div>
            <Heading as="h1" locale={locale} className="text-3xl sm:text-4xl font-bold">
              {title}
            </Heading>
            {author && <p className="text-royal font-medium mt-1">{author}</p>}
            <p className="text-xs text-navy/70 mt-1">
              {book.language.toUpperCase()} {book.pages ? `• ${book.pages} ${t('pages')}` : ''}
            </p>
          </div>

          <p className="text-2xl font-bold text-navy">
            {book.isFree ? t('free') : `₹${Number(book.price).toLocaleString('en-IN')}`}
          </p>

          <p className="text-sm sm:text-base text-navy/85 leading-relaxed">{desc}</p>

          {toc && (
            <div className="p-4 rounded-xl bg-sand/50 border border-gold/25">
              <h2 className="font-semibold text-navy text-sm mb-2">{t('toc')}</h2>
              <pre className="text-xs sm:text-sm font-sans whitespace-pre-wrap text-navy/85">{toc}</pre>
            </div>
          )}

          <BookDetailClient book={book} locale={locale} />
        </div>
      </div>
    </div>
  );
}
