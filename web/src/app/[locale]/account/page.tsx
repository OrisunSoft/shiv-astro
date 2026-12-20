'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { LogOut, Gem, BookOpen, Users, QrCode, Copy, Check, Star, Wallet, MessageCircle } from 'lucide-react';
import { Link, useRouter } from '@/i18n/routing';
import { API_URL, assetUrl, pickLang } from '@/lib/api';
import { Expert } from '@/lib/types';
import { RashiStrip } from '@/components/RashiStrip';

interface AccountData {
  customer: { id: number; name: string; email: string; mobile: string; walletBalance?: number };
  consultationFee?: number;
  walletTransactions?: Array<{
    id: number;
    type: string;
    amount: string | number;
    reason: string;
    description: string | null;
    createdAt: string;
  }>;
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
    trackingNo?: string | null;
    downloadToken?: string | null;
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
    whatsapp_number?: string;
  };
}

export default function CustomerAccountPage() {
  const { locale } = useParams<{ locale: string }>();
  const isHi = locale === 'hi';
  const router = useRouter();
  const [data, setData] = useState<AccountData | null>(null);
  const [experts, setExperts] = useState<Expert[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [txnNo, setTxnNo] = useState('');

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/api/customer/me`, { credentials: 'include' }).then((r) => (r.ok ? r.json() : null)),
      fetch(`${API_URL}/api/experts`).then((r) => (r.ok ? r.json() : { experts: [] }))
    ])
      .then(([meJson, expJson]) => {
        if (!meJson) {
          router.push('/login');
        } else {
          setData(meJson);
          setExperts(expJson?.experts || []);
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

  const adminWaRaw = (data.paymentSettings?.whatsapp_number || '919027120851').replace(/\D/g, '');
  const adminWa = adminWaRaw.length === 10 ? `91${adminWaRaw}` : adminWaRaw;
  const rechargeWaText = isHi
    ? `नमस्ते एडमिन जी, मैंने अपने शिव एस्ट्रो वॉलेट रीचार्ज के लिए भुगतान किया है।\nनाम: ${data.customer.name}\nमोबाइल: ${data.customer.mobile}\nईमेल: ${data.customer.email}\nट्रांज़ैक्शन नंबर (UTR): ${txnNo.trim() || '[यहाँ ट्रांज़ैक्शन नंबर लिखें]'}\n(मैं भुगतान का स्क्रीनशॉट भी भेज रहा/रही हूँ, कृपया वॉलेट बैलेंस अपडेट करें।)`
    : `Namaste Admin, I have made a payment to recharge my Shiv Astro Wallet.\nName: ${data.customer.name}\nMobile: ${data.customer.mobile}\nEmail: ${data.customer.email}\nTransaction No. (UTR): ${txnNo.trim() || '[Enter Transaction No.]'}\n(Attaching payment screenshot for confirmation.)`;
  const rechargeWaHref = `https://wa.me/${adminWa}?text=${encodeURIComponent(rechargeWaText)}`;

  return (
    <div className="space-y-10 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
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
          <div className="flex flex-wrap items-center gap-2">
            <a href="#experts" className="px-3.5 py-2 rounded-full bg-sky-soft text-royal text-xs font-semibold">
              {isHi ? 'हमारे ज्योतिषाचार्य' : 'Our Experts'}
            </a>
            <a href="#rashi" className="px-3.5 py-2 rounded-full bg-pista text-pista-deep text-xs font-semibold">
              {isHi ? 'अपनी राशि जानें' : 'Explore Rashi'}
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-navy/20 text-xs font-semibold text-navy hover:bg-sand"
            >
              <LogOut className="w-4 h-4" />
              {isHi ? 'लॉगआउट' : 'Logout'}
            </button>
          </div>
        </div>

        {/* Quick Portal Shortcuts & Wallet */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#141413] text-[#FBF9F6] border border-[#991B1B]/60 rounded-2xl p-4 shadow-soft">
            <div className="flex items-center justify-between mb-1">
              <Wallet className="w-6 h-6 text-amber-400" />
              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#991B1B] text-white">
                {isHi ? 'मेरा वॉलेट' : 'My Wallet'}
              </span>
            </div>
            <p className="font-heading text-2xl font-bold text-amber-300 mt-1">
              ₹{Number(data.customer.walletBalance || 0).toFixed(2)}
            </p>
            <p className="text-[11px] text-[#E7E5E4] mt-0.5">
              {isHi
                ? `परामर्श शुल्क: ₹${data.consultationFee ?? 251} (रीचार्ज हेतु एडमिन से संपर्क करें)`
                : `Advice fee: ₹${data.consultationFee ?? 251} (Contact Admin to recharge)`}
            </p>
            <a
              href={rechargeWaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 w-full px-3 py-1.5 rounded-xl bg-emerald text-white text-[11px] font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{isHi ? 'WhatsApp पर रीचार्ज पुष्टि भेजें' : 'Confirm Recharge on WhatsApp'}</span>
            </a>
          </div>
          <a href="#experts" className="bg-pearl border border-gold/35 rounded-2xl p-4 hover:border-gold transition-colors">
            <Users className="w-6 h-6 text-royal mb-2" />
            <h3 className="font-bold text-navy text-sm">{isHi ? 'ज्योतिषाचार्य से जुड़ें' : 'Our Experts'}</h3>
            <p className="text-xs text-navy/70 mt-0.5">{isHi ? 'परामर्श बुक करें' : 'Consult Acharyas'}</p>
          </a>
          <Link href="/shop" className="bg-pearl border border-gold/35 rounded-2xl p-4 hover:border-gold transition-colors">
            <Gem className="w-6 h-6 text-gold-dark mb-2" />
            <h3 className="font-bold text-navy text-sm">{isHi ? 'रत्न शॉपिंग' : 'Gemstone Shop'}</h3>
            <p className="text-xs text-navy/70 mt-0.5">{isHi ? 'लैब प्रमाणित रत्न' : 'Lab Certified Gems'}</p>
          </Link>
          <Link href="/books" className="bg-pearl border border-gold/35 rounded-2xl p-4 hover:border-gold transition-colors">
            <BookOpen className="w-6 h-6 text-emerald mb-2" />
            <h3 className="font-bold text-navy text-sm">{isHi ? 'पुस्तक शॉपिंग' : 'Book Store'}</h3>
            <p className="text-xs text-navy/70 mt-0.5">{isHi ? 'निःशुल्क वैदिक पुस्तकें' : 'Free Vedic Books'}</p>
          </Link>
        </div>

        {/* Enquiries, Orders & Payment Scanner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-pearl border border-gold/35 rounded-2xl p-5 space-y-3">
              <h2 className="font-heading text-xl font-bold text-navy">
                {isHi ? 'मेरा वॉलेट लेन-देन (Wallet History)' : 'My Wallet Transactions'}
              </h2>
              {!data.walletTransactions?.length ? (
                <p className="text-xs text-navy/60">{isHi ? 'अभी कोई वॉलेट लेन-देन नहीं है।' : 'No wallet transactions yet.'}</p>
              ) : (
                <div className="space-y-2">
                  {data.walletTransactions.map((wt) => (
                    <div key={wt.id} className="p-3 rounded-xl bg-ivory border border-gold/25 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-navy">{wt.description || wt.reason}</p>
                        <p className="text-navy/60">{new Date(wt.createdAt).toLocaleString()}</p>
                      </div>
                      <span className={`font-bold text-sm ${Number(wt.amount) >= 0 ? 'text-emerald' : 'text-[#991B1B]'}`}>
                        {Number(wt.amount) >= 0 ? `+₹${Number(wt.amount).toFixed(2)}` : `-₹${Math.abs(Number(wt.amount)).toFixed(2)}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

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
                    <div key={o.id} className="p-3.5 rounded-xl bg-ivory border border-gold/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-navy">
                          #{o.id} • {o.book ? (isHi ? o.book.titleHi || o.book.titleEn : o.book.titleEn) : o.product ? (isHi ? o.product.nameHi || o.product.nameEn : o.product.nameEn) : o.type}
                        </p>
                        <p className="text-xs text-navy/70">₹{o.amount} • {new Date(o.createdAt).toLocaleDateString()}</p>
                        {o.trackingNo && (
                          <p className="text-xs text-royal font-medium mt-0.5">
                            {isHi ? 'ट्रैकिंग नंबर:' : 'Tracking:'} {o.trackingNo}
                          </p>
                        )}
                        {o.downloadToken && o.status === 'PAID' && (
                          <a
                            href={`${API_URL}/api/download/${o.downloadToken}`}
                            className="inline-block text-xs font-semibold text-emerald underline mt-1"
                          >
                            {isHi ? 'पूर्ण पुस्तक PDF डाउनलोड करें →' : 'Download Full Book PDF →'}
                          </a>
                        )}
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-pista text-emerald self-start sm:self-center">
                        {o.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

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
            <div className="pt-2 border-t border-gold/25 space-y-2 text-left">
              <label className="block text-[11px] font-semibold text-navy/80">
                {isHi ? 'ट्रांज़ैक्शन नंबर / UTR (वैकल्पिक)' : 'Transaction No. / UTR (Optional)'}
              </label>
              <input
                type="text"
                value={txnNo}
                onChange={(e) => setTxnNo(e.target.value)}
                placeholder={isHi ? 'जैसे: 435612345678' : 'e.g. 435612345678'}
                className="w-full px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-xs"
              />
              <a
                href={rechargeWaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-emerald text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 hover:opacity-90"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>{isHi ? 'WhatsApp पर ट्रांज़ैक्शन व स्क्रीनशॉट भेजें' : 'Send Txn No. & Screenshot on WhatsApp'}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Our Experts Section inside Customer Dashboard */}
        <section id="experts" className="pt-4 space-y-5 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy">
                {isHi ? 'हमारे ज्योतिषाचार्य' : 'Our Vedic Experts'}
              </h2>
              <p className="text-xs sm:text-sm text-navy/75">
                {isHi ? 'शास्त्र-सम्मत, शांत और अनुभवी वैदिक मार्गदर्शन।' : 'Calm, traditional guidance from experienced Acharyas.'}
              </p>
            </div>
            <Link href="/talk-to-expert" className="text-xs sm:text-sm font-semibold text-royal hover:underline">
              {isHi ? 'सभी विशेषज्ञ देखें →' : 'View All Experts →'}
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {experts.map((ex) => (
              <div key={ex.id} className="gold-card p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-4">
                    <Image
                      src={assetUrl(ex.photoUrl)}
                      alt={pickLang(locale, ex.nameEn, ex.nameHi)}
                      width={80}
                      height={80}
                      className="w-20 h-20 rounded-full object-cover border-2 border-gold/50 shrink-0"
                    />
                    <div>
                      <h3 className="text-lg font-semibold text-navy">{pickLang(locale, ex.nameEn, ex.nameHi)}</h3>
                      <p className="text-sm text-royal font-medium">{pickLang(locale, ex.specialityEn, ex.specialityHi)}</p>
                      <div className="flex items-center gap-3 mt-1 text-xs text-navy/75">
                        <span>{ex.experienceYears} {isHi ? 'वर्षों का अनुभव' : 'yrs exp'}</span>
                        <span className="inline-flex items-center gap-1 text-gold font-semibold">
                          <Star className="w-3.5 h-3.5 fill-gold text-gold" /> {ex.rating}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-navy/80 line-clamp-2">{pickLang(locale, ex.bioEn, ex.bioHi)}</p>
                </div>
                <Link
                  href={`/talk-to-expert?expert=${ex.id}`}
                  className="gold-btn mt-5 w-full py-2.5 rounded-full text-center text-sm min-h-[44px] flex items-center justify-center"
                >
                  {isHi ? 'परामर्श बुक करें' : 'Book Consultation'}
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Explore Your Rashi Section inside Customer Dashboard */}
      <div id="rashi" className="scroll-mt-20">
        <RashiStrip locale={locale} />
      </div>
    </div>
  );
}
