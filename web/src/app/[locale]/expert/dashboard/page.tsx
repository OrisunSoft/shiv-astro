'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import { Calendar, MapPin, Phone, User, LogOut, Printer, QrCode, BadgeCheck, MessageCircle } from 'lucide-react';
import { useRouter } from '@/i18n/routing';
import { API_URL, assetUrl } from '@/lib/api';

interface ExpertMeResponse {
  expert: {
    id: number;
    expertCode: string | null;
    email: string | null;
    nameEn: string;
    nameHi: string | null;
    specialityEn: string | null;
    specialityHi: string | null;
    photoUrl: string | null;
    experienceYears: number;
    languages: string | null;
    whatsapp: string | null;
    rating: string | number;
  };
  events: Array<{
    id: number;
    titleEn: string;
    titleHi: string | null;
    descriptionEn: string | null;
    descriptionHi: string | null;
    venueEn: string;
    venueHi: string | null;
    contactPerson: string;
    contactPhone: string;
    eventDate: string;
    experts: Array<{ expert: { id: number; nameEn: string; nameHi: string | null; expertCode: string | null } }>;
  }>;
  consultations: Array<{
    id: number;
    name: string;
    place: string;
    mobile: string;
    birthDate: string;
    birthTime: string | null;
    question: string | null;
    status: 'NEW' | 'CONTACTED' | 'CONFIRMED' | 'DONE' | 'CANCELLED';
    notes: string | null;
    createdAt: string;
  }>;
  paymentSettings: {
    upi_id?: string;
    upi_qr_url?: string;
  };
}

export default function ExpertDashboardPage() {
  const { locale } = useParams<{ locale: string }>();
  const isHi = locale === 'hi';
  const router = useRouter();
  const [data, setData] = useState<ExpertMeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = async () => {
    try {
      const res = await fetch(`${API_URL}/api/expert/me`, { credentials: 'include' });
      if (!res.ok) {
        router.push('/expert/login');
        return;
      }
      const json = (await res.json()) as ExpertMeResponse;
      setData(json);
    } catch {
      router.push('/expert/login');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateEnquiry = async (id: number, status: string, notes: string) => {
    setSavingId(id);
    try {
      const res = await fetch(`${API_URL}/api/expert/consultations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status, notes })
      });
      if (res.ok) {
        await load();
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleLogout = async () => {
    await fetch(`${API_URL}/api/expert/logout`, { method: 'POST', credentials: 'include' });
    router.push('/expert/login');
  };

  if (loading || !data) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-navy">
        {isHi ? 'विशेषज्ञ पोर्टल लोड हो रहा है...' : 'Loading Expert Portal...'}
      </div>
    );
  }

  const { expert, events, consultations, paymentSettings } = data;
  const logoSrc = isHi ? '/assets/logo-hi.png' : '/assets/logo-en.png';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-pearl border border-gold/40 rounded-2xl p-4 sm:p-5">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-royal">
            {isHi ? 'विशेषज्ञ डैशबोर्ड' : 'Expert Portal'}
          </span>
          <h1 className="font-heading text-2xl font-bold text-navy">
            {isHi ? expert.nameHi || expert.nameEn : expert.nameEn}
          </h1>
        </div>
        <div className="flex items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold"
          >
            <Printer className="w-4 h-4" />
            {isHi ? 'आईडी कार्ड प्रिंट करें' : 'Print ID Card'}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-navy/25 text-xs font-semibold text-navy hover:bg-sand"
          >
            <LogOut className="w-4 h-4" />
            {isHi ? 'लॉगआउट' : 'Logout'}
          </button>
        </div>
      </div>

      {/* ID Card + Payment Scanner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Official Digital ID Card */}
        <div className="lg:col-span-7">
          <div className="bg-gradient-to-br from-[#FFFCF5] via-[#FFF9E8] to-[#F5EEDC] border-2 border-gold rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-gold/40 pb-3 mb-4">
              <Image src={logoSrc} alt="Shiv Astro Group" width={190} height={46} className="h-10 sm:h-12 w-auto object-contain" />
              <div className="text-right">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-navy text-pearl text-[11px] font-bold">
                  <BadgeCheck className="w-3.5 h-3.5 text-gold-light" />
                  {isHi ? 'अधिकृत पहचान पत्र' : 'OFFICIAL ID CARD'}
                </span>
                <p className="font-mono text-xs font-bold text-royal mt-1">
                  ID: {expert.expertCode || `SAG-EXP-${String(expert.id).padStart(3, '0')}`}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
              <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-2 border-gold shrink-0 bg-white">
                <Image
                  src={assetUrl(expert.photoUrl || '/images/expert-1.jpg')}
                  alt={expert.nameEn}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="flex-1 space-y-1.5 text-center sm:text-left">
                <h2 className="font-heading text-2xl font-bold text-navy">
                  {isHi ? expert.nameHi || expert.nameEn : expert.nameEn}
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-royal">
                  {isHi ? expert.specialityHi || expert.specialityEn : expert.specialityEn}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 pt-2 text-xs text-navy/85">
                  <p>
                    <strong>{isHi ? 'अनुभव:' : 'Experience:'}</strong> {expert.experienceYears}{' '}
                    {isHi ? 'वर्ष' : 'Years'}
                  </p>
                  <p>
                    <strong>{isHi ? 'भाषाएं:' : 'Languages:'}</strong> {expert.languages || 'Hindi, English'}
                  </p>
                  <p>
                    <strong>{isHi ? 'संपर्क:' : 'Contact:'}</strong> {expert.whatsapp || '+91 9027120851'}
                  </p>
                  <p>
                    <strong>{isHi ? 'ईमेल:' : 'Email:'}</strong> {expert.email || '-'}
                  </p>
                </div>
                <p className="text-[11px] text-navy/65 pt-2 border-t border-gold/25">
                  Shiv Astro Group • The Astrologer Department Of Aryavart • www.myshivastrogruop.in
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Scanner */}
        <div className="lg:col-span-5 bg-pearl border border-gold/40 rounded-2xl p-5 text-center space-y-3 print:hidden">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-royal">
            <QrCode className="w-4 h-4" />
            {isHi ? 'आधिकारिक भुगतान स्कैनर (Admin)' : 'Official Payment Scanner'}
          </div>
          {paymentSettings?.upi_qr_url && (
            <div className="relative w-44 h-44 mx-auto rounded-xl overflow-hidden border border-gold/35 bg-white p-2">
              <Image src={assetUrl(paymentSettings.upi_qr_url)} alt="UPI QR" fill className="object-contain" />
            </div>
          )}
          <p className="font-mono text-xs font-semibold text-navy bg-ivory border border-gold/30 rounded-xl py-2 px-3">
            UPI ID: {paymentSettings?.upi_id || 'shivastro@upi'}
          </p>
        </div>
      </div>

      {/* Upcoming Assigned Events */}
      <section className="space-y-4 print:hidden">
        <h2 className="font-heading text-2xl font-bold text-navy">
          {isHi ? 'आपके आगामी कार्यक्रम (Upcoming Events)' : 'Your Assigned Upcoming Events'}
        </h2>
        {events.length === 0 ? (
          <p className="text-sm text-navy/70 bg-pearl border border-gold/30 rounded-2xl p-5">
            {isHi ? 'अभी कोई आगामी कार्यक्रम निर्धारित नहीं है।' : 'No upcoming events assigned yet.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {events.map((ev) => (
              <div key={ev.id} className="bg-pearl border border-gold/40 rounded-2xl p-5 space-y-3 shadow-soft">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading text-xl font-bold text-navy">
                    {isHi ? ev.titleHi || ev.titleEn : ev.titleEn}
                  </h3>
                  <span className="px-2.5 py-1 rounded-full bg-sky-soft text-royal text-xs font-semibold shrink-0 inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(ev.eventDate).toLocaleString(isHi ? 'hi-IN' : 'en-IN', {
                      dateStyle: 'medium',
                      timeStyle: 'short'
                    })}
                  </span>
                </div>
                {(ev.descriptionHi || ev.descriptionEn) && (
                  <p className="text-xs text-navy/80">{isHi ? ev.descriptionHi || ev.descriptionEn : ev.descriptionEn}</p>
                )}
                <div className="text-xs space-y-1.5 pt-2 border-t border-gold/25 text-navy/85">
                  <p className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
                    <span>{isHi ? ev.venueHi || ev.venueEn : ev.venueEn}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <User className="w-4 h-4 text-royal shrink-0" />
                    <span>
                      {isHi ? 'संपर्क व्यक्ति:' : 'Venue Contact:'} <strong>{ev.contactPerson}</strong>
                    </span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald shrink-0" />
                    <a href={`tel:${ev.contactPhone}`} className="text-royal font-semibold hover:underline">
                      {ev.contactPhone}
                    </a>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Customer Astrology Enquiries */}
      <section className="space-y-4 print:hidden">
        <h2 className="font-heading text-2xl font-bold text-navy">
          {isHi ? 'ग्राहक ज्योतिष पूछताछ (Enquiries)' : 'Customer Astrology Enquiries'}
        </h2>
        <div className="space-y-3">
          {consultations.length === 0 ? (
            <p className="text-sm text-navy/70 bg-pearl border border-gold/30 rounded-2xl p-5">
              {isHi ? 'अभी कोई पूछताछ नहीं है।' : 'No enquiries available.'}
            </p>
          ) : (
            consultations.map((c) => (
              <EnquiryRow key={c.id} item={c} isHi={isHi} saving={savingId === c.id} onSave={updateEnquiry} />
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function EnquiryRow({
  item,
  isHi,
  saving,
  onSave
}: {
  item: ExpertMeResponse['consultations'][number];
  isHi: boolean;
  saving: boolean;
  onSave: (id: number, status: string, notes: string) => Promise<void>;
}) {
  const [status, setStatus] = useState(item.status);
  const [notes, setNotes] = useState(item.notes || '');

  return (
    <div className="bg-pearl border border-gold/35 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="space-y-1 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-navy text-sm">
            #{item.id} • {item.name}
          </span>
          <span className="text-xs text-navy/70">{item.place}</span>
          <span className="text-xs font-mono text-royal">{item.mobile}</span>
        </div>
        <p className="text-xs text-navy/75">
          {isHi ? 'जन्म:' : 'Birth:'} {item.birthDate.slice(0, 10)} {item.birthTime || ''}
        </p>
        {item.question && <p className="text-xs text-navy bg-ivory p-2.5 rounded-xl border border-gold/20">{item.question}</p>}
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 lg:w-[440px]">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as typeof item.status)}
          className="px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-xs font-semibold text-navy"
        >
          {['NEW', 'CONTACTED', 'CONFIRMED', 'DONE', 'CANCELLED'].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={isHi ? 'टिप्पणी जोड़ें...' : 'Add notes...'}
          className="flex-1 min-w-[140px] px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-xs"
        />
        <button
          type="button"
          disabled={saving}
          onClick={() => onSave(item.id, status, notes)}
          className="gold-btn px-4 py-2 rounded-xl text-xs font-semibold shrink-0"
        >
          {saving ? '...' : isHi ? 'सहेजें' : 'Save'}
        </button>
        <a
          href={`https://wa.me/${item.mobile.replace(/\D/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2 rounded-xl bg-emerald text-white shrink-0"
          title="WhatsApp"
        >
          <MessageCircle className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
