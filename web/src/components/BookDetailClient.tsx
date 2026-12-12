'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { Download, ShoppingBag, Eye } from 'lucide-react';
import { API_URL, pickLang } from '@/lib/api';
import { Book } from '@/lib/types';
import { OrderCheckoutModal } from './OrderCheckoutModal';

const PdfPreviewReader = dynamic(() => import('./PdfPreviewReader').then((m) => m.PdfPreviewReader), {
  ssr: false
});

export function BookDetailClient({ book, locale }: { book: Book; locale: string }) {
  const t = useTranslations('books');
  const [showPreview, setShowPreview] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [hardCopyMode, setHardCopyMode] = useState(false);

  const title = pickLang(locale, book.titleEn, book.titleHi);
  const externalLink = book.previewPdfPath?.startsWith('http') ? book.previewPdfPath : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-3">
        {book.isFree ? (
          <a
            href={externalLink || `${API_URL}/api/books/${book.slug}/free-download`}
            target={externalLink ? '_blank' : undefined}
            rel={externalLink ? 'noopener noreferrer' : undefined}
            className="gold-btn px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
          >
            <Download className="w-4 h-4" />
            <span>{t('downloadFree')}</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={() => {
              setHardCopyMode(false);
              setCheckoutOpen(true);
            }}
            className="gold-btn px-6 py-3 rounded-full text-sm inline-flex items-center gap-2 min-h-[44px]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>
              {t('buyDigital')} (₹{Number(book.price).toLocaleString('en-IN')})
            </span>
          </button>
        )}

        {book.hasHardCopy && !book.isFree && (
          <button
            type="button"
            onClick={() => {
              setHardCopyMode(true);
              setCheckoutOpen(true);
            }}
            className="px-6 py-3 rounded-full text-sm font-semibold border border-royal text-royal hover:bg-royal hover:text-pearl transition-colors min-h-[44px]"
          >
            {t('buyHardCopy')}
          </button>
        )}

        {!externalLink && (
          <button
            type="button"
            onClick={() => setShowPreview((s) => !s)}
            className="px-5 py-3 rounded-full text-sm font-semibold border border-gold/60 bg-pearl text-navy hover:bg-sand/60 inline-flex items-center gap-2 min-h-[44px]"
          >
            <Eye className="w-4 h-4" />
            <span>{t('previewTitle')}</span>
          </button>
        )}
      </div>

      {showPreview && (
        <div className="space-y-3">
          <p className="text-xs text-navy/75">{t('previewNote')}</p>
          <PdfPreviewReader slug={book.slug} maxPreviewPages={book.previewPages} />
        </div>
      )}

      <OrderCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        type="BOOK"
        itemId={book.id}
        itemTitle={title}
        unitPrice={Number(book.price)}
        requireAddress={hardCopyMode}
        locale={locale}
      />
    </div>
  );
}
