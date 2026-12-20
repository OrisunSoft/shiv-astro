'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { UserPlus, Eye, EyeOff } from 'lucide-react';
import { Link, useRouter } from '@/i18n/routing';
import { API_URL } from '@/lib/api';

export default function CustomerSignupPage() {
  const { locale } = useParams<{ locale: string }>();
  const isHi = locale === 'hi';
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/customer/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ name, email, mobile, password, referralCode: referralCode.trim() || null })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || (isHi ? 'पंजीकरण विफल रहा' : 'Signup failed'));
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
          <div className="w-12 h-12 mx-auto rounded-full bg-pista/70 flex items-center justify-center text-emerald mb-2">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy">
            {isHi ? 'नया ग्राहक खाता बनाएं' : 'Create Customer Account'}
          </h1>
          <p className="text-xs sm:text-sm text-navy/70">
            {isHi ? 'शिव एस्ट्रो ग्रुप पोर्टल से जुड़ें' : 'Join Shiv Astro Group portal'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              {isHi ? 'पूरा नाम' : 'Full Name'}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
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
              {isHi ? 'मोबाइल नंबर (10 अंक)' : 'Mobile Number (10 digits)'}
            </label>
            <input
              type="tel"
              required
              pattern="[6-9][0-9]{9}"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="9876543210"
              className="w-full px-4 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              {isHi ? 'पासवर्ड (कम से कम 6 अक्षर)' : 'Password (min 6 chars)'}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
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
          <div>
            <label className="block text-xs font-semibold text-navy mb-1">
              {isHi ? 'रेफरल आईडी (वैकल्पिक — जैसे SAG-SLS-001)' : 'Referral ID (Optional — e.g. SAG-SLS-001)'}
            </label>
            <input
              type="text"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              placeholder="SAG-SLS-001"
              className="w-full px-4 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm uppercase font-mono focus:outline-none focus:ring-2 focus:ring-gold"
            />
          </div>
          {error && <p className="text-xs text-ruby font-medium">{error}</p>}
          <button type="submit" disabled={loading} className="gold-btn w-full py-3 rounded-full text-sm font-semibold">
            {loading ? (isHi ? 'खाता बन रहा है...' : 'Creating account...') : isHi ? 'साइन अप करें' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-navy/75 pt-2 border-t border-gold/25">
          {isHi ? 'पहले से खाता है?' : 'Already have an account?'}{' '}
          <Link href="/login" className="text-royal font-semibold hover:underline">
            {isHi ? 'लॉगिन करें' : 'Sign In'}
          </Link>
        </p>
      </div>
    </div>
  );
}
