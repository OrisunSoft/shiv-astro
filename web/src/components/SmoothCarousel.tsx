'use client';

import { ReactNode, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function SmoothCarousel({
  children,
  label = 'Carousel'
}: {
  children: ReactNode;
  label?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);

  const slide = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.75));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="relative group/carousel">
      <div
        ref={trackRef}
        role="region"
        aria-label={label}
        className="flex gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 pt-1 px-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>

      {/* Smooth Desktop/Tablet Slide Controls */}
      <button
        type="button"
        onClick={() => slide(-1)}
        aria-label="Previous"
        className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-pearl/95 border border-gold/50 text-navy shadow-soft-lg absolute -left-3 top-1/2 -translate-y-1/2 z-10 hover:bg-sun hover:scale-105 transition-all"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        type="button"
        onClick={() => slide(1)}
        aria-label="Next"
        className="hidden sm:flex items-center justify-center w-10 h-10 rounded-full bg-pearl/95 border border-gold/50 text-navy shadow-soft-lg absolute -right-3 top-1/2 -translate-y-1/2 z-10 hover:bg-sun hover:scale-105 transition-all"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
