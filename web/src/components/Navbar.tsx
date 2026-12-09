'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Menu, X } from 'lucide-react';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { assetUrl, PublicSettingsMap } from '@/lib/api';

export function Navbar({ locale, settings }: { locale: string; settings: PublicSettingsMap }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const logoSrc =
    locale === 'hi'
      ? assetUrl(settings?.logo_hi_url?.value || '/assets/logo-hi.png')
      : assetUrl(settings?.logo_en_url?.value || '/assets/logo-en.png');

  const switchLocale = (target: 'en' | 'hi') => {
    if (target === locale) return;
    document.cookie = `NEXT_LOCALE=${target}; path=/; max-age=31536000; SameSite=Lax`;
    router.replace(pathname, { locale: target });
    setOpen(false);
  };

  const links = [
    { href: '/', label: t('home') },
    { href: '/about', label: t('about') },
    { href: '/kundli', label: locale === 'hi' ? 'कुंडली' : 'Kundli' },
    { href: '/shop', label: t('shop') },
    { href: '/books', label: t('books') },
    { href: '/talk-to-expert', label: t('talk') },
    { href: '/blog', label: t('blog') },
    { href: '/login', label: locale === 'hi' ? 'लॉगिन' : 'Login' }
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FFFCF5]/95 backdrop-blur-md border-b border-gold/30">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-14 sm:h-[70px] flex items-center justify-between gap-2.5">
        <Link href="/" className="flex items-center shrink-0 min-h-[40px]" aria-label="ShivAstro Home">
          <Image
            src={logoSrc}
            alt="ShivAstro"
            width={170}
            height={42}
            className="h-8 sm:h-11 w-auto object-contain rounded"
            priority
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6 text-[15px] font-medium text-navy" aria-label="Main Navigation">
          {links.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`py-2 transition-colors hover:text-royal whitespace-nowrap ${
                  active ? 'text-royal font-semibold border-b-2 border-gold' : ''
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <div
            className="inline-flex items-center rounded-full border border-gold/50 bg-pearl p-0.5 text-sm"
            role="group"
            aria-label="Language Switch"
          >
            <button
              type="button"
              onClick={() => switchLocale('en')}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors min-h-[36px] ${
                locale === 'en' ? 'bg-navy text-pearl' : 'text-navy hover:bg-sand/60'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchLocale('hi')}
              className={`px-3 py-1.5 rounded-full font-medium transition-colors min-h-[36px] ${
                locale === 'hi' ? 'bg-navy text-pearl' : 'text-navy hover:bg-sand/60'
              }`}
            >
              हिं
            </button>
          </div>

          <Link
            href="/talk-to-expert"
            className="gold-btn px-5 py-2.5 rounded-full text-sm min-h-[44px] inline-flex items-center justify-center whitespace-nowrap"
          >
            {t('bookExpert')}
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <div className="inline-flex items-center rounded-full border border-gold/50 bg-pearl p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => switchLocale('en')}
              className={`px-2 py-1 rounded-full font-semibold min-h-[30px] ${
                locale === 'en' ? 'bg-navy text-pearl' : 'text-navy'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchLocale('hi')}
              className={`px-2 py-1 rounded-full font-semibold min-h-[30px] ${
                locale === 'hi' ? 'bg-navy text-pearl' : 'text-navy'
              }`}
            >
              हिं
            </button>
          </div>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="p-2 rounded-xl border border-gold/40 bg-pearl text-navy min-w-[40px] min-h-[40px] inline-flex items-center justify-center"
            aria-label={open ? t('close') : t('menu')}
            aria-expanded={open}
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Compact Solid Ivory Mobile Menu Card */}
      {open && (
        <div className="lg:hidden absolute top-14 right-3 w-64 max-w-[calc(100vw-24px)] bg-[#FFFCF5] border border-gold/60 rounded-2xl p-3 space-y-1 shadow-2xl z-50">
          {links.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block px-3.5 py-2 rounded-xl text-sm font-medium transition-colors min-h-[40px] flex items-center ${
                  active ? 'bg-sky-soft text-royal font-semibold' : 'text-navy hover:bg-pista/60'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/talk-to-expert"
            onClick={() => setOpen(false)}
            className="gold-btn block text-center px-4 py-2.5 rounded-full text-xs mt-2 min-h-[40px] flex items-center justify-center"
          >
            {t('bookExpert')}
          </Link>
        </div>
      )}
    </header>
  );
}
