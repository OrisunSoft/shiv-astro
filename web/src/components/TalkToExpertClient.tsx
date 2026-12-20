'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Star, CheckCircle2, MessageCircle, Wallet } from 'lucide-react';
import { API_URL, assetUrl, pickLang } from '@/lib/api';
import { Expert } from '@/lib/types';

export function TalkToExpertClient({
  experts,
  initialExpertId,
  locale
}: {
  experts: Expert[];
  initialExpertId: number | null;
  locale: string;
}) {
  const t = useTranslations('talk');
  const tHome = useTranslations('home');
  const tVal = useTranslations('validation');

  const [expertId, setExpertId] = useState<number | null>(initialExpertId);
  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
  const [mobile, setMobile] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [motherName, setMotherName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [grandfatherName, setGrandfatherName] = useState('');
  const [grandmotherName, setGrandmotherName] = useState('');
  const [varna, setVarna] = useState('');
  const [gotra, setGotra] = useState('');
  const [question, setQuestion] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    bookingId: number;
    waLink: string;
    feeCharged?: number;
    paidFromWallet?: boolean;
    walletBalance?: number | null;
  } | null>(null);
  const [customerWallet, setCustomerWallet] = useState<{ balance: number; fee: number } | null>(null);
  const [useWallet, setUseWallet] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/customer/me`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((me) => {
        if (me?.customer) {
          const bal = Number(me.customer.walletBalance || 0);
          const fee = Number(me.consultationFee ?? 251);
          setCustomerWallet({ balance: bal, fee });
          setUseWallet(bal >= fee && fee > 0);
          if (!name && me.customer.name) setName(me.customer.name);
          if (!mobile && me.customer.mobile) setMobile(String(me.customer.mobile).replace(/\D/g, '').slice(-10));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError(tVal('nameRequired'));
    if (place.trim().length < 2) return setError(tVal('placeRequired'));
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) return setError(tVal('mobileInvalid'));
    if (!birthDate) return setError(tVal('birthDateRequired'));
    if (!consent) return setError(tVal('consentRequired'));

    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/consultations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: name.trim(),
          place: place.trim(),
          mobile: mobile.trim(),
          birthDate,
          birthTime: birthTime.trim() || null,
          motherName: motherName.trim() || null,
          fatherName: fatherName.trim() || null,
          grandfatherName: grandfatherName.trim() || null,
          grandmotherName: grandmotherName.trim() || null,
          varna: varna.trim() || null,
          gotra: gotra.trim() || null,
          question: question.trim() || null,
          language: locale === 'hi' ? 'hi' : 'en',
          expertId,
          useWallet: customerWallet ? useWallet : false,
          consent: true,
          website
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Booking failed');
      setResult(json);
      if (json.paidFromWallet && typeof json.walletBalance === 'number' && customerWallet) {
        setCustomerWallet({ ...customerWallet, balance: json.walletBalance });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Expert Cards */}
      <div className="lg:col-span-7 space-y-5">
        {experts.map((ex) => {
          const selected = expertId === ex.id;
          return (
            <div
              key={ex.id}
              className={`gold-card p-6 transition-all ${selected ? 'ring-2 ring-royal border-royal' : ''}`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Image
                    src={assetUrl(ex.photoUrl)}
                    alt={pickLang(locale, ex.nameEn, ex.nameHi)}
                    width={84}
                    height={84}
                    className="w-20 h-20 rounded-full object-cover border-2 border-gold/50 shrink-0"
                  />
                  <div>
                    <h2 className="text-lg font-bold text-navy">{pickLang(locale, ex.nameEn, ex.nameHi)}</h2>
                    <p className="text-sm text-royal font-medium">{pickLang(locale, ex.specialityEn, ex.specialityHi)}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-navy/75">
                      <span>{ex.experienceYears} {tHome('yearsExp')}</span>
                      {ex.languages && <span>• {ex.languages}</span>}
                      <span className="inline-flex items-center gap-1 text-gold font-semibold">
                        <Star className="w-3.5 h-3.5 fill-gold text-gold" /> {ex.rating}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setExpertId(ex.id);
                    document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold min-h-[44px] shrink-0 ${
                    selected ? 'bg-navy text-pearl' : 'gold-btn'
                  }`}
                >
                  {tHome('bookNow')}
                </button>
              </div>
              <p className="mt-4 text-sm text-navy/80">{pickLang(locale, ex.bioEn, ex.bioHi)}</p>
            </div>
          );
        })}
      </div>

      {/* Booking Form */}
      <div id="booking-form" className="lg:col-span-5 gold-card p-6 sm:p-7 sticky top-24">
        <h2 className="text-2xl font-bold text-navy mb-4">{t('formTitle')}</h2>

        {result ? (
          <div className="space-y-4 text-center py-4">
            <CheckCircle2 className="w-12 h-12 text-emerald mx-auto" />
            <h3 className="text-xl font-bold text-navy">{t('successTitle')}</h3>
            <p className="text-sm text-navy/80">{t('successDesc')}</p>
            <div className="p-3 rounded-xl bg-sand/60 border border-gold/40 text-sm space-y-1">
              <div>
                {t('bookingId')}: <strong className="text-navy">#{result.bookingId}</strong>
              </div>
              {result.paidFromWallet && (
                <div className="text-xs font-semibold text-emerald">
                  {locale === 'hi'
                    ? `वॉलेट से ₹${result.feeCharged} काटे गए। शेष बैलेंस: ₹${result.walletBalance}`
                    : `Deducted ₹${result.feeCharged} from wallet. Remaining balance: ₹${result.walletBalance}`}
                </div>
              )}
            </div>
            {result.waLink && (
              <a
                href={result.waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-full bg-emerald text-pearl font-semibold text-sm inline-flex items-center justify-center gap-2 min-h-[44px]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('continueWhatsapp')}</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setName('');
                setPlace('');
                setMobile('');
                setBirthDate('');
                setBirthTime('');
                setQuestion('');
                setConsent(false);
              }}
              className="text-sm text-royal underline block mx-auto pt-2"
            >
              {t('bookAnother')}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && <p className="p-3 rounded-xl bg-ruby/10 text-ruby text-sm">{error}</p>}

            {/* Honeypot */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />

            <div>
              <label className="block text-sm font-medium mb-1">{t('selectExpert')}</label>
              <select
                value={expertId ?? ''}
                onChange={(e) => setExpertId(e.target.value ? Number(e.target.value) : null)}
                className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
              >
                <option value="">{t('anyExpert')}</option>
                {experts.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {pickLang(locale, ex.nameEn, ex.nameHi)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('name')} *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('place')} *</label>
              <input
                type="text"
                required
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('mobile')} *</label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gold/40 bg-sand/60 text-sm font-medium">
                  +91
                </span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  className="w-full rounded-r-xl border border-gold/40 bg-ivory px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">{t('birthDate')} *</label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('birthTime')}</label>
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2.5 text-sm min-h-[44px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">
                  {locale === 'hi' ? 'माता का नाम (Mother Name)' : "Mother's Name"}
                </label>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {locale === 'hi' ? 'पिता का नाम (Father Name)' : "Father's Name"}
                </label>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {locale === 'hi' ? 'दादा का नाम (Grandfather Name)' : "Grandfather's Name"}
                </label>
                <input
                  type="text"
                  value={grandfatherName}
                  onChange={(e) => setGrandfatherName(e.target.value)}
                  className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {locale === 'hi' ? 'दादी का नाम (Grandmother Name)' : "Grandmother's Name"}
                </label>
                <input
                  type="text"
                  value={grandmotherName}
                  onChange={(e) => setGrandmotherName(e.target.value)}
                  className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {locale === 'hi' ? 'वर्ण (Varna)' : 'Varna'}
                </label>
                <input
                  type="text"
                  value={varna}
                  onChange={(e) => setVarna(e.target.value)}
                  placeholder={locale === 'hi' ? 'जैसे: ब्राह्मण / क्षत्रिय / वैश्य / शूद्र' : 'e.g. Brahmin, Kshatriya...'}
                  className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">
                  {locale === 'hi' ? 'गोत्र (Gotra)' : 'Gotra'}
                </label>
                <input
                  type="text"
                  value={gotra}
                  onChange={(e) => setGotra(e.target.value)}
                  placeholder={locale === 'hi' ? 'जैसे: भारद्वाज, कश्यप...' : 'e.g. Bharadwaj, Kashyap...'}
                  className="w-full rounded-xl border border-gold/40 bg-ivory px-3 py-2 text-sm min-h-[42px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('question')}</label>
              <textarea
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="w-full rounded-xl border border-gold/40 bg-ivory px-3.5 py-2 text-sm"
              />
            </div>

            {!customerWallet ? (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-950 space-y-1.5">
                <p className="font-bold">
                  {locale === 'hi'
                    ? 'ज्योतिषाचार्य से परामर्श लेने के लिए ग्राहक लॉगिन एवं वॉलेट बैलेंस आवश्यक है।'
                    : 'Customer login & wallet balance required to consult an expert.'}
                </p>
                <a href={`/${locale}/login`} className="inline-block font-bold text-[#991B1B] underline">
                  {locale === 'hi' ? 'लॉगिन / साइनअप करें →' : 'Login / Sign Up →'}
                </a>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-ivory border border-gold/40 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-navy">
                    <Wallet className="w-4 h-4 text-[#991B1B]" />
                    {locale === 'hi' ? 'मेरा वॉलेट बैलेंस' : 'My Wallet Balance'}
                  </span>
                  <span className={`font-bold ${customerWallet.balance >= customerWallet.fee ? 'text-emerald' : 'text-[#991B1B]'}`}>
                    ₹{customerWallet.balance.toFixed(2)}
                  </span>
                </div>
                {customerWallet.balance < customerWallet.fee ? (
                  <div className="text-xs text-[#991B1B] font-semibold space-y-1">
                    <p>
                      {locale === 'hi'
                        ? `अपर्याप्त बैलेंस! परामर्श शुल्क ₹${customerWallet.fee} है। कृपया पहले वॉलेट रीचार्ज करें।`
                        : `Insufficient balance! Advice fee is ₹${customerWallet.fee}. Please recharge your wallet first.`}
                    </p>
                    <a href={`/${locale}/account`} className="inline-block underline font-bold text-navy">
                      {locale === 'hi' ? 'वॉलेट रीचार्ज / WhatsApp पुष्टि हेतु खाता खोलें →' : 'Go to Account to Recharge →'}
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-emerald font-semibold">
                    {locale === 'hi'
                      ? `परामर्श शुल्क (₹${customerWallet.fee}) आपके वॉलेट से काटा जाएगा।`
                      : `Consultation fee (₹${customerWallet.fee}) will be deducted from your wallet.`}
                  </p>
                )}
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs text-navy/85 cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 w-4 h-4"
              />
              <span>{t('consent')}</span>
            </label>

            <button
              type="submit"
              disabled={submitting || !customerWallet || customerWallet.balance < customerWallet.fee}
              className="gold-btn w-full py-3 rounded-full text-sm min-h-[48px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? t('submitting') : t('submit')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
