'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { Link, useRouter } from '@/i18n/routing';
import { API_URL } from '@/lib/api';

export default function ExpertLoginPage() {
  const { locale } = useParams<{ locale: string }>();
  const isHi = locale === 'hi';
  const router = useRouter();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/expert/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: identifier, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (isHi ? 'लॉगिन विफल रहा' : 'Invalid credentials'));
      } else {
        router.push('/expert/dashboard');
      }
    } catch {
      setError(isHi ? 'सर्वर से संपर्क नहीं हो सका' : 'Network error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12 bg-ivory">
      <div className="w-full max-w-md bg-pearl border border-gold/45 rounded-2xl p-6 sm:p-8 shadow-soft space-y-5">
        <div className="text-center space-y-1">
          <div className="w-12 h-12 mx-auto rounded-full bg-gold/20 flex items-center justify-center text-navy mb-2">
            <ShieldCheck className="w-6 h-6 text-gold-dark" />
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy">
            {isHi ? 'आचार्य / विशेषज्ञ लॉगिन' : 'Astrologer / Expert Login'}
          </h1>
          <p className="text-xs sm:text-sm text-navy/70">
            {isHi
              ? 'अपना आईडी कार्ड, आगामी कार्यक्रम और परामर्श पूछताछ देखें'
              : 'View your ID Card, Upcoming Events & Astrology Enquiries'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              {isHi ? 'ईमेल या विशेषज्ञ आईडी कोड (जैसे SAG-EXP-001)' : 'Email or Expert ID Code (e.g. SAG-EXP-001)'}
            </label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="acharya@shivastro.in / SAG-EXP-001"
              className="w-full px-4 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              {isHi ? 'पासवर्ड' : 'Password'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2.5 pr-11 rounded-xl border border-gold/40 bg-ivory text-sm focus:outline-none focus:ring-2 focus:ring-gold"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-navy/65 hover:text-navy"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {error && <p className="text-xs text-ruby font-medium">{error}</p>}
          <button type="submit" disabled={loading} className="gold-btn w-full py-3 rounded-full text-sm font-semibold">
            {loading ? (isHi ? 'लॉगिन हो रहा है...' : 'Signing in...') : isHi ? 'विशेषज्ञ पोर्टल खोलें' : 'Open Expert Portal'}
          </button>
        </form>

        <p className="text-center text-xs text-navy/70 pt-2 border-t border-gold/25">
          {isHi ? 'ग्राहक हैं?' : 'Are you a customer?'}{' '}
          <Link href="/login" className="text-royal font-semibold hover:underline">
            {isHi ? 'ग्राहक लॉगिन' : 'Customer Login'}
          </Link>
        </p>
      </div>
    </div>
  );
}
