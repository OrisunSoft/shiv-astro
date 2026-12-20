'use client';

import { motion } from 'framer-motion';
import { MessageCircle, Sparkles, LogIn, UserPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/routing';

export function HeroSection({
  locale,
  headline,
  subline,
  videoUrl,
  waHref
}: {
  locale: string;
  headline: string;
  subline: string;
  videoUrl: string;
  waHref: string;
}) {
  const t = useTranslations('home');

  return (
    <section className="relative min-h-[540px] sm:min-h-[620px] flex items-center overflow-hidden border-b border-gold/40 bg-[#12103A]">
      {/* Full-bleed Clear Hero Video (no logo poster glitch while loading) */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        src={videoUrl}
        className="absolute inset-0 w-full h-full object-cover scale-[1.12] origin-top-left"
      />

      {/* Subtle directional gradient only so video remains crystal clear & text is 100% readable */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(95deg, rgba(20, 20, 19, 0.84) 0%, rgba(20, 20, 19, 0.50) 52%, rgba(20, 20, 19, 0.16) 100%)'
        }}
      />

      {/* Subtle rotating celestial chakra accent */}
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className="hidden md:block absolute right-10 top-1/2 -translate-y-1/2 w-[340px] h-[340px] text-[#FBF9F6]/20 pointer-events-none animate-celestial-spin"
      >
        <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="0.8" strokeDasharray="4 4" />
        <circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" strokeWidth="0.8" />
        <polygon points="100,14 118,82 186,100 118,118 100,186 82,118 14,100 82,82" fill="none" stroke="currentColor" strokeWidth="0.8" />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 w-full">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#141413]/70 backdrop-blur-md border border-white/25 text-xs sm:text-sm font-semibold text-[#FBF9F6] mb-5">
            <Sparkles className="w-4 h-4 text-[#FCA5A5] shrink-0" />
            <span>{locale === 'hi' ? 'काशी की प्रामाणिक वैदिक परंपरा' : 'Authentic Vedic Jyotish • Kashi Lineage'}</span>
          </div>

          <h1
            className={`${locale === 'hi' ? 'font-serifHi' : 'font-serifEn'} text-3xl sm:text-5xl lg:text-6xl font-bold leading-tight text-[#FAF8F5]`}
            style={{ textShadow: '0 2px 16px rgba(28, 25, 23, 0.85)' }}
          >
            {headline}
          </h1>

          <p
            className="mt-4 sm:mt-5 text-base sm:text-xl text-[#FAF8F5]/90 leading-relaxed max-w-xl"
            style={{ textShadow: '0 1px 10px rgba(28, 25, 23, 0.85)' }}
          >
            {subline}
          </p>

          {/* Mobile: Login & Sign Up Buttons */}
          <div className="mt-7 grid grid-cols-2 gap-3 sm:hidden">
            <Link
              href="/login"
              className="gold-btn px-4 py-3 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-1.5 min-h-[48px]"
            >
              <LogIn className="w-4 h-4" />
              <span>{locale === 'hi' ? 'लॉगिन' : 'Login'}</span>
            </Link>
            <Link
              href="/signup"
              className="px-4 py-3 rounded-full text-sm font-semibold bg-pearl/95 text-navy border border-gold/60 hover:bg-pearl transition-all inline-flex items-center justify-center gap-1.5 min-h-[48px] shadow-soft"
            >
              <UserPlus className="w-4 h-4 text-royal" />
              <span>{locale === 'hi' ? 'साइन अप' : 'Sign Up'}</span>
            </Link>
          </div>

          {/* Desktop: Primary Consultation & WhatsApp CTAs */}
          <div className="mt-8 hidden sm:flex flex-row gap-4">
            <Link
              href="/talk-to-expert"
              className="gold-btn px-8 py-3.5 rounded-full text-base inline-flex items-center justify-center min-h-[48px]"
            >
              {t('talkCta')}
            </Link>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-3.5 rounded-full text-base font-semibold bg-pista/95 text-pista-deep border border-pista-deep/30 hover:bg-emerald hover:text-pearl transition-all inline-flex items-center justify-center gap-2 min-h-[48px] shadow-soft"
            >
              <MessageCircle className="w-5 h-5" />
              <span>{t('whatsappCta')}</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
