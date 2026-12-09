'use client';

import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { API_URL } from '@/lib/api';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

export function PdfPreviewReader({ slug, maxPreviewPages }: { slug: string; maxPreviewPages: number }) {
  const [numPages, setNumPages] = useState<number>(1);
  const [pageNumber, setPageNumber] = useState<number>(1);

  const previewUrl = `${API_URL}/api/books/${slug}/preview`;
  const allowedMax = Math.min(numPages, maxPreviewPages || 10);

  return (
    <div className="gold-card p-4 sm:p-6">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-navy">
          Page {pageNumber} / {allowedMax}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            className="p-2 rounded-lg border border-gold/40 disabled:opacity-40 min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={pageNumber >= allowedMax}
            onClick={() => setPageNumber((p) => Math.min(allowedMax, p + 1))}
            className="p-2 rounded-lg border border-gold/40 disabled:opacity-40 min-w-[40px] min-h-[40px] flex items-center justify-center"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto flex justify-center bg-sand/30 rounded-xl p-3 border border-gold/25">
        <Document
          file={previewUrl}
          onLoadSuccess={({ numPages: total }) => setNumPages(total)}
          loading={<p className="py-12 text-sm text-navy/70">Loading PDF preview...</p>}
          error={
            <div className="py-8 text-center text-sm text-navy/75">
              <p>Inline PDF preview unavailable. You can open the preview directly:</p>
              <a
                href={previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-royal underline font-medium mt-2 inline-block"
              >
                Open Preview PDF
              </a>
            </div>
          }
        >
          <Page pageNumber={pageNumber} width={480} renderTextLayer={false} renderAnnotationLayer={false} />
        </Document>
      </div>
    </div>
  );
}
