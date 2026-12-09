'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { LogOut, Sparkles, Gem, BookOpen, Users, QrCode, Copy, Check } from 'lucide-react';
import { Link, useRouter } from '@/i18n/routing';
import { API_URL, assetUrl } from '@/lib/api';

interface AccountData {
  customer: { id: number; name: string; email: string; mobile: string };
  consultations: Array<{
    id: number;
    name: string;
    place: string;
    status: string;
    createdAt: string;
    question: string | null;
    notes: string | null;
    expert: { nameEn: string; nameHi: string | null; expertCode: string | null } | null;
  }>;
  orders: Array<{
    id: number;
    type: string;
    amount: string | number;
    status: string;
    createdAt: string;
    book: { titleEn: string; titleHi: string | null } | null;
    product: { nameEn: string; nameHi: string | null } | null;
  }>;
  kundlis: Array<{
    id: number;
    name: string;
    birthDate: string;
    city: string;
    nakshatra: string;
    createdAt: string;
  }>;
  paymentSettings: {
    upi_id?: string;
    upi_qr_url?: string;
  };
}

export default function CustomerAccountPage() {
  const { locale } = useParams<{ locale: string }>();
  const isHi = locale === 'hi';
  const router = useRouter();
  const [data, setData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/customer/me`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!json) {
          router.push('/login');
        } else {
          setData(json);
        }
      })
      .catch(() => router.push('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    await fetch(`${API_URL}/api/customer/logout`, { method: 'POST', credentials: 'include' });
    router.push('/login');
  };

  if (loading || !data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-navy">
        {isHi ? 'लोड हो रहा है...' : 'Loading account...'}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="bg-pearl border border-gold/40 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-soft">
        <div>
          <p className="text-xs uppercase tracking-wider text-royal font-semibold">
            {isHi ? 'ग्राहक डैशबोर्ड' : 'Customer Dashboard'}
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-navy mt-0.5">
            {isHi ? `नमस्ते, ${data.customer.name} जी` : `Namaste, ${data.customer.name}`}
          </h1>
          <p className="text-xs sm:text-sm text-navy/70">
            {data.customer.email} • +91 {data.customer.mobile}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-navy/20 text-xs font-semibold text-navy hover:bg-sand self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          {isHi ? 'लॉगआउट' : 'Logout'}
        </button>
      </div>

      {/* Quick Portal Shortcuts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/talk-to-expert" className="bg-pearl border border-gold/35 rounded-2xl p-4 hover:border-gold transition-colors">
          <Users className="w-6 h-6 text-royal mb-2" />
          <h3 className="font-bold text-navy text-sm">{isHi ? 'ज्योतिषाचार्य से जुड़ें' : 'Our Experts'}</h3>
          <p className="text-xs text-navy/70 mt-0.5">{isHi ? 'परामर्श बुक करें' : 'Consult Acharyas'}</p>
        </Link>
        <Link href="/shop" className="bg-pearl border border-gold/35 rounded-2xl p-4 hover:border-gold transition-colors">
          <Gem className="w-6 h-6 text-gold-dark mb-2" />
          <h3 className="font-bold text-navy text-sm">{isHi ? 'रत्न शॉपिंग' : 'Gemstone Shop'}</h3>
          <p className="text-xs text-navy/70 mt-0.5">{isHi ? 'लैब प्रमाणित रत्न' : 'Lab Certified Gems'}</p>
        </Link>
        <Link href="/books" className="bg-pearl border border-gold/35 rounded-2xl p-4 hover:border-gold transition-colors">
          <BookOpen className="w-6 h-6 text-emerald mb-2" />
          <h3 className="font-bold text-navy text-sm">{isHi ? 'पुस्तक शॉपिंग' : 'Book Store'}</h3>
          <p className="text-xs text-navy/70 mt-0.5">{isHi ? 'PDF एवं हार्ड कॉपी' : 'PDF & Hard Copy'}</p>
        </Link>
        <Link href="/kundli" className="bg-pearl border border-gold/35 rounded-2xl p-4 hover:border-gold transition-colors">
          <Sparkles className="w-6 h-6 text-violet mb-2" />
          <h3 className="font-bold text-navy text-sm">{isHi ? 'जन्म कुंडली बनाएं' : 'Kundli Generator'}</h3>
          <p className="text-xs text-navy/70 mt-0.5">{isHi ? 'D1, D9 व दशा चार्ट' : 'D1, D9 & Dasha'}</p>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Enquiries & Orders */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-pearl border border-gold/35 rounded-2xl p-5 space-y-3">
            <h2 className="font-heading text-xl font-bold text-navy">
              {isHi ? 'मेरी ज्योतिष पूछताछ (Enquiries)' : 'My Astrology Enquiries'}
            </h2>
            {data.consultations.length === 0 ? (
              <p className="text-xs text-navy/60">{isHi ? 'अभी कोई पूछताछ दर्ज नहीं है।' : 'No enquiries submitted yet.'}</p>
            ) : (
              <div className="space-y-2.5">
                {data.consultations.map((c) => (
                  <div key={c.id} className="p-3.5 rounded-xl bg-ivory border border-gold/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-navy">
                        #{c.id} • {c.expert ? (isHi ? c.expert.nameHi || c.expert.nameEn : c.expert.nameEn) : isHi ? 'शिव एस्ट्रो विशेषज्ञ' : 'ShivAstro Expert'}
                      </p>
                      <p className="text-xs text-navy/70">{c.place} • {new Date(c.createdAt).toLocaleDateString()}</p>
                      {c.notes && <p className="text-xs text-royal mt-1">{c.notes}</p>}
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-soft text-royal self-start sm:self-center">
                      {c.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-pearl border border-gold/35 rounded-2xl p-5 space-y-3">
            <h2 className="font-heading text-xl font-bold text-navy">
              {isHi ? 'मेरे ऑर्डर (रत्न एवं पुस्तकें)' : 'My Orders (Gems & Books)'}
            </h2>
            {data.orders.length === 0 ? (
              <p className="text-xs text-navy/60">{isHi ? 'अभी कोई ऑर्डर नहीं है।' : 'No orders placed yet.'}</p>
            ) : (
              <div className="space-y-2.5">
                {data.orders.map((o) => (
                  <div key={o.id} className="p-3.5 rounded-xl bg-ivory border border-gold/25 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-navy">
                        #{o.id} • {o.book ? (isHi ? o.book.titleHi || o.book.titleEn : o.book.titleEn) : o.product ? (isHi ? o.product.nameHi || o.product.nameEn : o.product.nameEn) : o.type}
                      </p>
                      <p className="text-xs text-navy/70">₹{o.amount} • {new Date(o.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-pista text-emerald">{o.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Payment Scanner */}
        <div className="lg:col-span-4 bg-pearl border border-gold/40 rounded-2xl p-5 space-y-3 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal uppercase tracking-wider">
            <QrCode className="w-4 h-4" />
            {isHi ? 'आधिकारिक भुगतान स्कैनर' : 'Official Payment Scanner'}
          </div>
          {data.paymentSettings?.upi_qr_url && (
            <div className="relative w-48 h-48 mx-auto rounded-xl overflow-hidden border border-gold/35 bg-white p-2">
              <Image
                src={assetUrl(data.paymentSettings.upi_qr_url)}
                alt="UPI QR"
                fill
                className="object-contain"
              />
            </div>
          )}
          <div className="bg-ivory border border-gold/30 rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs">
            <span className="font-mono font-semibold text-navy truncate">{data.paymentSettings?.upi_id || 'shivastro@upi'}</span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(data.paymentSettings?.upi_id || 'shivastro@upi');
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="text-royal font-semibold inline-flex items-center gap-1 shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? (isHi ? 'कॉपी हुआ' : 'Copied') : isHi ? 'कॉपी' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
