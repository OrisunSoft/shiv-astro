'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Menu, X, LogOut, LogIn, UserPlus, LayoutDashboard } from 'lucide-react';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { API_URL, assetUrl, PublicSettingsMap } from '@/lib/api';

export function Navbar({ locale, settings }: { locale: string; settings: PublicSettingsMap }) {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [customerLoggedIn, setCustomerLoggedIn] = useState(false);

  const isExpertPortal = pathname.startsWith('/expert/') && !pathname.startsWith('/expert/login');
  const isSalesPortal = pathname.startsWith('/sales/');
  const isCustomerPortalPath = pathname.startsWith('/account');
  const isHi = locale === 'hi';

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/customer/me`, { credentials: 'include' })
      .then((r) => {
        if (active) setCustomerLoggedIn(r.ok);
      })
      .catch(() => {
        if (active) setCustomerLoggedIn(false);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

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

  const handleCustomerLogout = async () => {
    await fetch(`${API_URL}/api/customer/logout`, { method: 'POST', credentials: 'include' });
    setCustomerLoggedIn(false);
    setOpen(false);
    router.push('/');
  };

  const handleExpertLogout = async () => {
    await Promise.all([
      fetch(`${API_URL}/api/expert/logout`, { method: 'POST', credentials: 'include' }),
      fetch(`${API_URL}/api/admin/logout`, { method: 'POST', credentials: 'include' })
    ]);
    setOpen(false);
    router.push('/');
  };

  const handleSalesLogout = async () => {
    await fetch(`${API_URL}/api/sales/logout`, { method: 'POST', credentials: 'include' });
    setOpen(false);
    router.push('/');
  };

  const showCustomerPortalNav = customerLoggedIn || isCustomerPortalPath;

  const publicLinks = [
    { href: '/', label: t('home') },
    { href: '/about', label: t('about') },
    { href: '/talk-to-expert', label: t('talk') },
    { href: '/sales-agent', label: locale === 'hi' ? 'सेल्स एजेंट' : 'Sales Agent' },
    { href: '/blog', label: t('blog') },
    { href: '/contact', label: t('contact') }
  ];

  const customerPortalLinks = [
    { href: '/account', label: isHi ? 'डैशबोर्ड' : 'Dashboard' },
    { href: '/account#experts', label: isHi ? 'ज्योतिषाचार्य' : 'Experts' },
    { href: '/account#rashi', label: isHi ? 'अपनी राशि' : 'Rashi' },
    { href: '/shop', label: isHi ? 'रत्न शॉप' : 'Gem Shop' },
    { href: '/books', label: isHi ? 'पुस्तकें' : 'Books' }
  ];

  const expertPortalLinks = [
    { href: '/expert/dashboard', label: isHi ? 'आईडी कार्ड' : 'ID Card' },
    { href: '/expert/kundli', label: isHi ? 'कुंडली बनाएं' : 'Generate Kundli' },
    { href: '/expert/kundlis', label: isHi ? 'निर्मित कुंडलियाँ' : 'Kundlis' },
    { href: '/expert/events', label: isHi ? 'कार्यक्रम' : 'Events' },
    { href: '/expert/enquiries', label: isHi ? 'ग्राहक' : 'Customers' },
    { href: '/expert/scanner', label: isHi ? 'स्कैनर' : 'QR' }
  ];

  const salesPortalLinks = [
    { href: '/sales/dashboard', label: isHi ? 'आईडी कार्ड' : 'ID Card' },
    { href: '/sales/profile', label: isHi ? 'मेरी प्रोफ़ाइल' : 'My Profile' },
    { href: '/sales/suggest-expert', label: isHi ? 'विशेषज्ञ सुझाव' : 'Recommend Expert' },
    { href: '/sales/recommendations', label: isHi ? 'मेरे सुझाव' : 'My Recommendations' },
    { href: '/sales/posters', label: isHi ? 'पोस्टर' : 'Posters' }
  ];

  const activeLinks = isExpertPortal
    ? expertPortalLinks
    : isSalesPortal
    ? salesPortalLinks
    : showCustomerPortalNav
    ? customerPortalLinks
    : publicLinks;

  const brandHref = isExpertPortal
    ? '/expert/dashboard'
    : isSalesPortal
    ? '/sales/dashboard'
    : showCustomerPortalNav
    ? '/account'
    : '/';

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F6]/95 backdrop-blur-md border-b border-navy/10">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-[80px] sm:h-[104px] flex items-center justify-between gap-2">
        <Link href={brandHref} className="flex items-center shrink-0 min-h-[60px]" aria-label="Shiv Astro Group">
          <Image
            src={logoSrc}
            alt="Shiv Astro Group"
            width={480}
            height={205}
            className="h-[70px] sm:h-[92px] w-auto object-contain"
            priority
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-3 xl:gap-4 text-[13.5px] xl:text-[14.5px] font-medium text-navy" aria-label="Main Navigation">
          {activeLinks.map((item) => {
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
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <div
            className="inline-flex items-center rounded-full border border-gold/50 bg-pearl p-0.5 text-xs"
            role="group"
            aria-label="Language Switch"
          >
            <button
              type="button"
              onClick={() => switchLocale('en')}
              className={`px-2.5 py-1.5 rounded-full font-medium transition-colors min-h-[34px] ${
                locale === 'en' ? 'bg-navy text-pearl' : 'text-navy hover:bg-sand/60'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => switchLocale('hi')}
              className={`px-2.5 py-1.5 rounded-full font-medium transition-colors min-h-[34px] ${
                locale === 'hi' ? 'bg-navy text-pearl' : 'text-navy hover:bg-sand/60'
              }`}
            >
              हिं
            </button>
          </div>

          {isExpertPortal ? (
            <button
              type="button"
              onClick={handleExpertLogout}
              className="px-4 py-2 rounded-full border border-ruby/40 text-ruby text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-ruby/10 min-h-[40px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isHi ? 'लॉगआउट' : 'Logout'}
            </button>
          ) : isSalesPortal ? (
            <button
              type="button"
              onClick={handleSalesLogout}
              className="px-4 py-2 rounded-full border border-ruby/40 text-ruby text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-ruby/10 min-h-[40px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isHi ? 'लॉगआउट' : 'Logout'}
            </button>
          ) : showCustomerPortalNav ? (
            <>
              <Link
                href="/account"
                className="px-3.5 py-2 rounded-full bg-sky-soft text-royal text-xs font-semibold inline-flex items-center gap-1.5 min-h-[40px]"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                {isHi ? 'मेरा खाता' : 'Account'}
              </Link>
              <button
                type="button"
                onClick={handleCustomerLogout}
                className="px-3.5 py-2 rounded-full border border-ruby/40 text-ruby text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-ruby/10 min-h-[40px]"
              >
                <LogOut className="w-3.5 h-3.5" />
                {isHi ? 'लॉगआउट' : 'Logout'}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3.5 py-2 rounded-full border border-royal/30 text-royal text-xs font-semibold hover:bg-sky-soft/50 inline-flex items-center gap-1.5 min-h-[40px] whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                {isHi ? 'लॉगिन' : 'Login'}
              </Link>
              <Link
                href="/signup"
                className="gold-btn px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 min-h-[40px] whitespace-nowrap"
              >
                <UserPlus className="w-3.5 h-3.5" />
                {isHi ? 'साइन अप' : 'Sign Up'}
              </Link>
            </>
          )}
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

      {/* Compact Solid Parchment Mobile Menu Card */}
      {open && (
        <div className="lg:hidden absolute top-14 right-3 w-64 max-w-[calc(100vw-24px)] bg-[#FBF9F6] border border-navy/15 rounded-2xl p-3 space-y-1 shadow-2xl z-50">
          {activeLinks.map((item) => {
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

          {isExpertPortal ? (
            <button
              type="button"
              onClick={handleExpertLogout}
              className="w-full text-center px-4 py-2.5 rounded-full text-xs mt-2 min-h-[40px] border border-ruby/40 text-ruby font-semibold flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isHi ? 'लॉगआउट' : 'Logout'}
            </button>
          ) : isSalesPortal ? (
            <button
              type="button"
              onClick={handleSalesLogout}
              className="w-full text-center px-4 py-2.5 rounded-full text-xs mt-2 min-h-[40px] border border-ruby/40 text-ruby font-semibold flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isHi ? 'लॉगआउट' : 'Logout'}
            </button>
          ) : showCustomerPortalNav ? (
            <button
              type="button"
              onClick={handleCustomerLogout}
              className="w-full text-center px-4 py-2.5 rounded-full text-xs mt-2 min-h-[40px] border border-ruby/40 text-ruby font-semibold flex items-center justify-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isHi ? 'लॉगआउट' : 'Logout'}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gold/25">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="px-3 py-2.5 rounded-full border border-royal/30 text-royal text-xs font-semibold flex items-center justify-center min-h-[40px]"
              >
                {isHi ? 'लॉगिन' : 'Login'}
              </Link>
              <Link
                href="/signup"
                onClick={() => setOpen(false)}
                className="gold-btn px-3 py-2.5 rounded-full text-xs font-semibold flex items-center justify-center min-h-[40px]"
              >
                {isHi ? 'साइन अप' : 'Sign Up'}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
