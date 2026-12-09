'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { LogIn, UserCheck } from 'lucide-react';
import { Link, useRouter } from '@/i18n/routing';
import { API_URL } from '@/lib/api';

export default function CustomerLoginPage() {
  const { locale } = useParams<{ locale: string }>();
  const isHi = locale === 'hi';
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/customer/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (isHi ? 'लॉगिन विफल रहा' : 'Login failed'));
      } else {
        router.push('/account');
      }
    } catch {
      setError(isHi ? 'सर्वर से संपर्क नहीं हो सका' : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-ivory">
      <div className="w-full max-w-md bg-pearl border border-gold/40 rounded-2xl p-6 sm:p-8 shadow-soft space-y-5">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 mx-auto rounded-full bg-sky-soft flex items-center justify-center text-royal mb-2">
            <LogIn className="w-6 h-6" />
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy">
            {isHi ? 'ग्राहक लॉगिन' : 'Customer Login'}
          </h1>
          <p className="text-xs sm:text-sm text-navy/70">
            {isHi
              ? 'अपने परामर्श, ऑर्डर, कुंडली और रत्न शॉपिंग देखें'
              : 'Access your enquiries, orders, Kundlis, gems & books'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              {isHi ? 'ईमेल पता' : 'Email Address'}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              {isHi ? 'पासवर्ड' : 'Password'}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          {error && <p className="text-xs text-ruby font-medium">{error}</p>}
          <button type="submit" disabled={loading} className="gold-btn w-full py-3 rounded-full text-sm font-semibold">
            {loading ? (isHi ? 'लॉगिन हो रहा है...' : 'Signing in...') : isHi ? 'लॉगिन करें' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-navy/75 space-y-2 pt-2 border-t border-gold/25">
          <p>
            {isHi ? 'नया खाता बनाना है?' : "Don't have an account?"}{' '}
            <Link href="/signup" className="text-royal font-semibold hover:underline">
              {isHi ? 'साइन अप करें' : 'Sign Up'}
            </Link>
          </p>
          <p>
            <Link href="/expert/login" className="inline-flex items-center gap-1 text-navy/70 hover:text-royal font-medium">
              <UserCheck className="w-3.5 h-3.5" />
              {isHi ? 'ज्योतिषाचार्य / विशेषज्ञ लॉगिन →' : 'Astrologer / Expert Login →'}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
