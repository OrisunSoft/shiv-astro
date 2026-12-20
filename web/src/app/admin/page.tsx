'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { adminFetch } from '@/lib/adminApi';
import { AdminBookings, AdminDashboard, AdminMessages } from '@/components/admin/AdminDashboardAndBookings';
import { AdminBooks, AdminExperts, AdminProducts } from '@/components/admin/AdminCatalogModules';
import { AdminBlog, AdminOrders, AdminPages, AdminSettings, AdminTestimonials, AdminUsers } from '@/components/admin/AdminContentAndSettings';
import { AdminEvents } from '@/components/admin/AdminEvents';
import { AdminKundlis } from '@/components/admin/AdminKundlis';
import { AdminSalesTeam, AdminExpertSuggestions } from '@/components/admin/AdminSalesAndSuggestions';
import { AdminPosters } from '@/components/admin/AdminPosters';
import { AdminWallets } from '@/components/admin/AdminWallets';
import { ExpertPortalContent } from '@/components/ExpertPortalContent';

interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'EDITOR' | 'EXPERT';
  expertCode?: string | null;
}

type TabKey =
  | 'dashboard'
  | 'bookings'
  | 'experts'
  | 'suggestions'
  | 'sales'
  | 'wallets'
  | 'posters'
  | 'events'
  | 'kundlis'
  | 'books'
  | 'products'
  | 'orders'
  | 'blog'
  | 'testimonials'
  | 'pages'
  | 'settings'
  | 'messages'
  | 'users';

const LABELS: Record<TabKey, { en: string; hi: string; adminOnly?: boolean }> = {
  dashboard: { en: 'Dashboard', hi: 'डैशबोर्ड' },
  bookings: { en: 'Bookings', hi: 'बुकिंग्स' },
  experts: { en: 'Experts', hi: 'विशेषज्ञ' },
  suggestions: { en: 'Expert Suggestions', hi: 'विशेषज्ञ सुझाव', adminOnly: true },
  sales: { en: 'Sales Team', hi: 'सेल्स टीम', adminOnly: true },
  wallets: { en: 'Wallets & Points', hi: 'वॉलेट एवं पॉइंट्स', adminOnly: true },
  posters: { en: 'Posters', hi: 'पोस्टर' },
  events: { en: 'Events', hi: 'कार्यक्रम' },
  kundlis: { en: 'Kundlis', hi: 'निर्मित कुंडलियाँ' },
  books: { en: 'Books', hi: 'पुस्तकें' },
  products: { en: 'Products', hi: 'उत्पाद (रत्न)' },
  orders: { en: 'Orders', hi: 'ऑर्डर', adminOnly: true },
  blog: { en: 'Blog', hi: 'ब्लॉग' },
  testimonials: { en: 'Testimonials', hi: 'प्रशंसापत्र' },
  pages: { en: 'Pages & Content', hi: 'पेज एवं सामग्री' },
  settings: { en: 'Settings', hi: 'सेटिंग्स', adminOnly: true },
  messages: { en: 'Message Log', hi: 'संदेश लॉग' },
  users: { en: 'Users', hi: 'उपयोगकर्ता', adminOnly: true }
};

export default function AdminPage() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [tab, setTab] = useState<TabKey>('dashboard');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    adminFetch<{ user: AdminUser }>('/api/admin/me')
      .then((res) => setUser(res.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const res = await adminFetch<{ role?: string; user: AdminUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      if (res.role === 'CUSTOMER' || res.user?.role === ('CUSTOMER' as unknown)) {
        window.location.href = '/hi/account';
        return;
      }
      if (res.role === 'SALES' || res.user?.role === ('SALES' as unknown)) {
        window.location.href = '/hi/sales/dashboard';
        return;
      }
      setUser(res.user);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleLogout = async () => {
    const wasExpert = user?.role === 'EXPERT';
    await adminFetch('/api/admin/logout', { method: 'POST' });
    setUser(null);
    if (wasExpert) {
      window.location.href = '/';
    }
  };

  if (checking) {
    return <div className="min-h-screen flex items-center justify-center bg-ivory text-navy">Loading...</div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-ivory zodiac-bg flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="gold-card w-full max-w-md p-8 space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-navy font-serifEn">
              {lang === 'hi' ? 'शिव एस्ट्रो स्टाफ एवं विशेषज्ञ लॉगिन' : 'Staff & Expert Sign In'}
            </h1>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'hi' : 'en')}
              className="px-3 py-1 rounded-full border border-gold/50 text-xs font-semibold"
            >
              {lang === 'en' ? 'हिं' : 'EN'}
            </button>
          </div>
          <p className="text-xs text-navy/70">
            {lang === 'hi'
              ? 'एडमिन, एडिटर या ज्योतिषाचार्य (ईमेल या आईडी कोड जैसे SAG-EXP-001) से लॉगिन करें'
              : 'Sign in as Admin, Editor, or Expert (Email or Expert ID e.g. SAG-EXP-001)'}
          </p>
          {loginError && <p className="p-3 rounded-xl bg-ruby/10 text-ruby text-sm">{loginError}</p>}
          <div>
            <label className="block text-sm font-medium mb-1">
              {lang === 'hi' ? 'ईमेल या विशेषज्ञ आईडी कोड' : 'Email or Expert ID Code'}
            </label>
            <input
              type="text"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@shivastro.in / SAG-EXP-001"
              className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{lang === 'hi' ? 'पासवर्ड' : 'Password'}</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2.5 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-navy/65 hover:text-navy"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button type="submit" className="gold-btn w-full py-3 rounded-full text-sm">
            {lang === 'hi' ? 'लॉगिन करें' : 'Sign In'}
          </button>
        </form>
      </div>
    );
  }

  if (user.role === 'EXPERT') {
    return (
      <div className="min-h-screen bg-ivory flex flex-col">
        <header className="bg-pearl border-b border-gold/40 px-4 sm:px-6 h-16 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <span className="font-bold text-navy text-lg">
              {lang === 'hi' ? 'शिव एस्ट्रो विशेषज्ञ पोर्टल' : 'ShivAstro Expert Portal'}
            </span>
            {user.expertCode && (
              <span className="px-2.5 py-0.5 rounded-full bg-sky-soft text-royal text-xs font-mono font-semibold">
                {user.expertCode}
              </span>
            )}
            <nav className="hidden lg:flex items-center gap-3 ml-4 text-xs font-semibold text-navy/80">
              <a href="#id-card" className="hover:text-royal">{lang === 'hi' ? 'आईडी कार्ड' : 'ID Card'}</a>
              <a href="#kundli-generator" className="hover:text-royal">{lang === 'hi' ? 'कुंडली बनाएं' : 'Generate Kundli'}</a>
              <a href="#generated-kundlis" className="hover:text-royal">{lang === 'hi' ? 'निर्मित कुंडलियाँ' : 'Generated Kundlis'}</a>
              <a href="#events" className="hover:text-royal">{lang === 'hi' ? 'कार्यक्रम' : 'Events'}</a>
              <a href="#enquiries" className="hover:text-royal">{lang === 'hi' ? 'ग्राहक' : 'Customers'}</a>
              <a href="#scanner" className="hover:text-royal">{lang === 'hi' ? 'स्कैनर' : 'Payment QR'}</a>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <div className="inline-flex rounded-full border border-gold/40 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-full ${lang === 'en' ? 'bg-navy text-pearl' : ''}`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('hi')}
                className={`px-2.5 py-1 rounded-full ${lang === 'hi' ? 'bg-navy text-pearl' : ''}`}
              >
                हिं
              </button>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-1.5 rounded-full border border-ruby/40 text-ruby text-xs font-semibold"
            >
              {lang === 'hi' ? 'लॉगआउट' : 'Logout'}
            </button>
          </div>
        </header>
        <main className="flex-1">
          <ExpertPortalContent lang={lang} onUnauthorized={() => setUser(null)} />
        </main>
      </div>
    );
  }

  const visibleTabs = (Object.keys(LABELS) as TabKey[]).filter(
    (k) => !LABELS[k].adminOnly || user.role === 'ADMIN'
  );

  return (
    <div className="min-h-screen bg-ivory flex flex-col">
      <header className="bg-pearl border-b border-gold/40 px-4 sm:px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="font-bold text-navy text-lg">
            {lang === 'hi' ? 'शिव एस्ट्रो एडमिन' : 'ShivAstro Admin'}
          </span>
          <Link href="/hi" className="text-xs text-royal underline">
            {lang === 'hi' ? 'वेबसाइट देखें' : 'View Site'}
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-navy/75 hidden sm:inline">
            {user.name} ({user.role})
          </span>
          <div className="inline-flex rounded-full border border-gold/40 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-2.5 py-1 rounded-full ${lang === 'en' ? 'bg-navy text-pearl' : ''}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`px-2.5 py-1 rounded-full ${lang === 'hi' ? 'bg-navy text-pearl' : ''}`}
            >
              हिं
            </button>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-1.5 rounded-full border border-ruby/40 text-ruby text-xs font-semibold"
          >
            {lang === 'hi' ? 'लॉगआउट' : 'Logout'}
          </button>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 content-start items-start overflow-x-hidden">
        <aside className="lg:col-span-2 flex lg:flex-col gap-1.5 overflow-x-auto pb-2 self-start w-full">
          {visibleTabs.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              className={`shrink-0 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-xl text-left text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                tab === k ? 'bg-navy text-pearl' : 'bg-pearl border border-gold/25 text-navy hover:bg-sand/60'
              }`}
            >
              {LABELS[k][lang]}
            </button>
          ))}
        </aside>

        <main className="lg:col-span-10 min-w-0">
          {tab === 'dashboard' && <AdminDashboard lang={lang} onNavigate={(t) => setTab(t)} />}
          {tab === 'bookings' && <AdminBookings lang={lang} />}
          {tab === 'experts' && <AdminExperts lang={lang} />}
          {tab === 'suggestions' && user.role === 'ADMIN' && <AdminExpertSuggestions lang={lang} />}
          {tab === 'sales' && user.role === 'ADMIN' && <AdminSalesTeam lang={lang} />}
          {tab === 'wallets' && user.role === 'ADMIN' && <AdminWallets lang={lang} />}
          {tab === 'posters' && <AdminPosters lang={lang} />}
          {tab === 'events' && <AdminEvents lang={lang} />}
          {tab === 'kundlis' && <AdminKundlis lang={lang} />}
          {tab === 'books' && <AdminBooks lang={lang} />}
          {tab === 'products' && <AdminProducts lang={lang} />}
          {tab === 'orders' && user.role === 'ADMIN' && <AdminOrders lang={lang} />}
          {tab === 'blog' && <AdminBlog lang={lang} />}
          {tab === 'testimonials' && <AdminTestimonials lang={lang} />}
          {tab === 'pages' && <AdminPages lang={lang} />}
          {tab === 'settings' && user.role === 'ADMIN' && <AdminSettings lang={lang} />}
          {tab === 'messages' && <AdminMessages lang={lang} />}
          {tab === 'users' && user.role === 'ADMIN' && <AdminUsers />}
        </main>
      </div>
    </div>
  );
}
