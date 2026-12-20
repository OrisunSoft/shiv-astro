'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Calendar, MapPin, Phone, User, Printer, Download, QrCode, BadgeCheck, MessageCircle, CheckCircle2, Sparkles, FileText, Eye, Trash2, Wallet } from 'lucide-react';
import { API_URL, assetUrl } from '@/lib/api';
import { KundliResponse } from '@/lib/types';
import { KundliWorkspace } from './KundliWorkspace';
import { downloadKundliPdf } from './KundliPdfGenerator';
import { Link } from '@/i18n/routing';
import { DigitalIdCard } from './DigitalIdCard';

export type ExpertSection = 'dashboard' | 'kundli' | 'kundlis' | 'events' | 'enquiries' | 'scanner' | 'wallet';

export interface ExpertMeResponse {
  wallet?: {
    points: number;
    pointValueRupees: number;
    rupeeValue: number;
    transactions: Array<{
      id: number;
      type: string;
      points: number;
      amount: string | number;
      reason: string;
      description: string | null;
      createdAt: string;
    }>;
  };
  expert: {
    id: number;
    expertCode: string | null;
    email: string | null;
    nameEn: string;
    nameHi: string | null;
    specialityEn: string | null;
    specialityHi: string | null;
    photoUrl: string | null;
    certificateUrl?: string | null;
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
    social_instagram?: string;
    social_facebook?: string;
    social_twitter?: string;
    social_youtube?: string;
    call_number?: string;
    email?: string;
    website_url?: string;
    address?: string;
  };
}

async function loadImg(src: string): Promise<HTMLImageElement | null> {
  try {
    const res = await fetch(src, { credentials: 'include' });
    if (res.ok) {
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      return await new Promise((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          URL.revokeObjectURL(objUrl);
          resolve(img);
        };
        img.onerror = () => {
          URL.revokeObjectURL(objUrl);
          resolve(null);
        };
        img.src = objUrl;
      });
    }
  } catch {
    // fallback below
  }
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function ExpertPortalContent({
  lang,
  section = 'dashboard',
  onUnauthorized
}: {
  lang: 'en' | 'hi';
  section?: ExpertSection;
  onUnauthorized?: () => void;
}) {
  const isHi = lang === 'hi';
  const [data, setData] = useState<ExpertMeResponse | null>(null);
  const [kundlis, setKundlis] = useState<Array<{ id: number; name: string; birthDate: string; birthTime: string; city: string; nakshatra: string; chartData: KundliResponse; createdAt: string }>>([]);
  const [selectedKundli, setSelectedKundli] = useState<KundliResponse | null>(null);
  const [showKundliMaker, setShowKundliMaker] = useState(section === 'kundli');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [savedNoticeId, setSavedNoticeId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string>('');
  const [downloading, setDownloading] = useState(false);

  const loadKundlis = async () => {
    try {
      const res = await fetch(`${API_URL}/api/kundli/list`, { credentials: 'include' });
      if (res.ok) {
        const json = await res.json();
        setKundlis(json.kundlis || []);
      }
    } catch {
      // ignore
    }
  };

  const load = async () => {
    try {
      const res = await fetch(`${API_URL}/api/expert/me`, { credentials: 'include' });
      if (!res.ok) {
        onUnauthorized?.();
        return;
      }
      const json = (await res.json()) as ExpertMeResponse;
      setData(json);
      await loadKundlis();
    } catch {
      onUnauthorized?.();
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
    setSaveError('');
    setSavedNoticeId(null);
    try {
      const res = await fetch(`${API_URL}/api/expert/consultations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status, notes })
      });
      if (res.ok) {
        await load();
        setSavedNoticeId(id);
        setTimeout(() => setSavedNoticeId((cur) => (cur === id ? null : cur)), 3000);
      } else {
        const errJson = await res.json().catch(() => ({}));
        setSaveError(errJson.error || (isHi ? 'अपडेट विफल रहा' : 'Failed to save'));
      }
    } catch {
      setSaveError(isHi ? 'नेटवर्क त्रुटि' : 'Network error');
    } finally {
      setSavingId(null);
    }
  };

  const downloadIdCardOnly = async () => {
    if (!data) return;
    setDownloading(true);
    try {
      const { expert } = data;
      const code = expert.expertCode || `SAG-EXP-${String(expert.id).padStart(3, '0')}`;
      const logoPath = isHi ? '/assets/logo-hi.png' : '/assets/logo-en.png';
      const photoPath = assetUrl(expert.photoUrl || '/images/expert-1.jpg');

      const [logoImg, photoImg] = await Promise.all([loadImg(logoPath), loadImg(photoPath)]);
      const canvas = document.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background ivory-gold gradient
      const grad = ctx.createLinearGradient(0, 0, 1000, 640);
      grad.addColorStop(0, '#FAF8F5');
      grad.addColorStop(0.5, '#FFF8E4');
      grad.addColorStop(1, '#F3EFE8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1000, 640);

      // Gold outer border & inner frame
      ctx.strokeStyle = '#B91C1C';
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, 972, 612);
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, 944, 584);

      // Top Navy Header Band
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(28, 28, 944, 104);

      if (logoImg) {
        const ratio = logoImg.width / logoImg.height;
        const lh = 70;
        const lw = lh * ratio;
        ctx.fillStyle = '#FAF8F5';
        ctx.fillRect(48, 42, lw + 20, 76);
        ctx.drawImage(logoImg, 58, 45, lw, lh);
      }

      ctx.fillStyle = '#FCA5A5';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(isHi ? 'अधिकृत पहचान पत्र' : 'OFFICIAL IDENTITY CARD', 944, 72);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(`ID: ${code}`, 944, 104);

      // Photo Frame (Left)
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(58, 168, 230, 270);
      ctx.strokeStyle = '#B91C1C';
      ctx.lineWidth = 4;
      ctx.strokeRect(58, 168, 230, 270);
      if (photoImg) {
        ctx.drawImage(photoImg, 64, 174, 218, 258);
      }

      // Details (Right)
      ctx.textAlign = 'left';
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 36px sans-serif';
      const displayName = isHi ? expert.nameHi || expert.nameEn : expert.nameEn;
      ctx.fillText(displayName, 326, 210, 615);

      ctx.fillStyle = '#B91C1C';
      ctx.font = 'bold 22px sans-serif';
      const spec = isHi ? expert.specialityHi || expert.specialityEn || '' : expert.specialityEn || '';
      ctx.fillText(spec.slice(0, 62), 326, 250, 615);

      ctx.strokeStyle = '#FCA5A5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(326, 274);
      ctx.lineTo(940, 274);
      ctx.stroke();

      ctx.fillStyle = '#1C1917';
      ctx.font = '22px sans-serif';
      ctx.fillText(`${isHi ? 'अनुभव' : 'Experience'}: ${expert.experienceYears} ${isHi ? 'वर्ष' : 'Years'}`, 326, 320);
      ctx.fillText(`${isHi ? 'भाषाएं' : 'Languages'}: ${expert.languages || 'Hindi, English'}`, 326, 360);
      ctx.fillText(`${isHi ? 'संपर्क' : 'Contact'}: ${expert.whatsapp || '+91 9027120851'}`, 326, 400);
      ctx.fillText(`${isHi ? 'ईमेल' : 'Email'}: ${expert.email || '-'}`, 326, 440);

      // Bottom Footer Band
      ctx.fillStyle = '#1C1917';
      ctx.fillRect(28, 526, 944, 86);
      ctx.fillStyle = '#FCA5A5';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Shiv Astro Group • The Astrologer Department Of Aryavart', 500, 564);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '17px sans-serif';
      ctx.fillText('www.myshivastrogruop.in  |  Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122 (UP)', 500, 594);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${code}-ID-Card.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-navy">
        {isHi ? 'विशेषज्ञ पोर्टल लोड हो रहा है...' : 'Loading Expert Portal...'}
      </div>
    );
  }

  const { expert, events, consultations, paymentSettings } = data;
  const logoSrc = isHi ? '/assets/logo-hi.png' : '/assets/logo-en.png';
  const expertCode = expert.expertCode || `SAG-EXP-${String(expert.id).padStart(3, '0')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Expert Section Navigation Strip */}
      <div className="flex flex-wrap items-center gap-2 bg-pearl border border-gold/35 rounded-2xl p-3 print:hidden">
        <Link
          href="/expert/dashboard"
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
            section === 'dashboard' ? 'bg-navy text-pearl' : 'bg-ivory text-navy hover:bg-sand'
          }`}
        >
          {isHi ? 'मेरा आईडी कार्ड' : 'My ID Card'}
        </Link>
        <Link
          href="/expert/kundli"
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
            section === 'kundli' ? 'bg-navy text-pearl' : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          {isHi ? 'कुंडली बनाएं' : 'Generate Kundli'}
        </Link>
        <Link
          href="/expert/kundlis"
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
            section === 'kundlis' ? 'bg-navy text-pearl' : 'bg-violet/10 text-violet hover:bg-violet/20'
          }`}
        >
          {isHi ? `निर्मित कुंडलियाँ (${kundlis.length})` : `Generated Kundlis (${kundlis.length})`}
        </Link>
        <Link
          href="/expert/events"
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
            section === 'events' ? 'bg-navy text-pearl' : 'bg-sky-soft text-royal hover:bg-sky'
          }`}
        >
          {isHi ? `आगामी कार्यक्रम (${events.length})` : `Upcoming Events (${events.length})`}
        </Link>
        <Link
          href="/expert/enquiries"
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
            section === 'enquiries' ? 'bg-navy text-pearl' : 'bg-pista text-pista-deep hover:bg-pista/80'
          }`}
        >
          {isHi ? `ग्राहक पूछताछ (${consultations.length})` : `Customer Enquiries (${consultations.length})`}
        </Link>
        <Link
          href="/expert/scanner"
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
            section === 'scanner' ? 'bg-navy text-pearl' : 'bg-sand text-navy hover:bg-gold/25'
          }`}
        >
          {isHi ? 'भुगतान स्कैनर' : 'Payment Scanner'}
        </Link>
        <Link
          href="/expert/wallet"
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
            section === 'wallet' ? 'bg-navy text-pearl' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>{isHi ? `मेरा वॉलेट (${data.wallet?.points ?? 0} pts)` : `My Wallet (${data.wallet?.points ?? 0} pts)`}</span>
        </Link>
      </div>

      {/* Dashboard: 2-Sided ID Card + Certificate + Payment Scanner */}
      {section === 'dashboard' && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div id="id-card" className="lg:col-span-7 space-y-3 scroll-mt-20">
          <DigitalIdCard
            lang={lang}
            roleLabel={isHi ? 'अधिकृत ज्योतिषाचार्य पहचान पत्र' : 'OFFICIAL EXPERT ID CARD'}
            code={expertCode}
            name={isHi ? expert.nameHi || expert.nameEn : expert.nameEn}
            designation={
              expert.id === 1
                ? isHi
                  ? 'निदेशक एवं मुख्य ज्योतिषाचार्य'
                  : 'Director & Chief Astrologer'
                : isHi
                ? 'वैदिक ज्योतिषाचार्य (विशेषज्ञ)'
                : 'Vedic Astrologer (Expert)'
            }
            photoUrl={expert.photoUrl || '/images/expert-1.jpg'}
            certificateUrl={expert.certificateUrl}
            paymentSettings={paymentSettings}
            rows={[
              {
                label: isHi ? 'विशेषज्ञता' : 'Speciality',
                value: (isHi ? expert.specialityHi || expert.specialityEn : expert.specialityEn) || '-'
              },
              { label: isHi ? 'अनुभव' : 'Experience', value: `${expert.experienceYears} ${isHi ? 'वर्ष' : 'Years'}` },
              { label: isHi ? 'भाषाएं' : 'Languages', value: expert.languages || 'Hindi, English' },
              { label: isHi ? 'संपर्क' : 'Contact', value: expert.whatsapp || '+91 9027120851' },
              { label: isHi ? 'ईमेल' : 'Email', value: expert.email || '-' }
            ]}
          />
        </div>

        <div id="scanner" className="lg:col-span-5 bg-pearl border border-gold/40 rounded-2xl p-6 text-center space-y-3 print:hidden scroll-mt-20">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-royal">
            <QrCode className="w-4 h-4" />
            {isHi ? 'आधिकारिक भुगतान स्कैनर (Admin)' : 'Official Payment Scanner'}
          </div>
          {paymentSettings?.upi_qr_url && (
            <div className="relative w-52 h-52 mx-auto rounded-xl overflow-hidden border border-gold/35 bg-white p-2">
              <Image src={assetUrl(paymentSettings.upi_qr_url)} alt="UPI QR" fill className="object-contain" />
            </div>
          )}
          <p className="font-mono text-xs font-semibold text-navy bg-ivory border border-gold/30 rounded-xl py-2.5 px-3">
            UPI ID: {paymentSettings?.upi_id || 'shivastro@upi'}
          </p>
        </div>
      </div>
      )}

      {/* Standalone Scanner Page */}
      {section === 'scanner' && (
        <div className="max-w-md mx-auto bg-pearl border border-gold/40 rounded-2xl p-6 text-center space-y-4 shadow-soft">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-royal">
            <QrCode className="w-4 h-4" />
            {isHi ? 'आधिकारिक भुगतान स्कैनर (Admin)' : 'Official Payment Scanner'}
          </div>
          {paymentSettings?.upi_qr_url && (
            <div className="relative w-64 h-64 mx-auto rounded-xl overflow-hidden border border-gold/35 bg-white p-2">
              <Image src={assetUrl(paymentSettings.upi_qr_url)} alt="UPI QR" fill className="object-contain" />
            </div>
          )}
          <p className="font-mono text-sm font-semibold text-navy bg-ivory border border-gold/30 rounded-xl py-2.5 px-4">
            UPI ID: {paymentSettings?.upi_id || 'shivastro@upi'}
          </p>
        </div>
      )}

      {/* Kundli Generation Workspace (Expert Only) */}
      {(section === 'kundli' || (section === 'kundlis' && showKundliMaker)) && (
      <section id="kundli-generator" className="space-y-4 print:hidden scroll-mt-20">
        <div className="bg-pearl border border-gold/40 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-navy flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-gold-dark" />
              {isHi ? 'वैदिक जन्म कुंडली निर्माण प्रणाली' : 'Vedic Janam Kundli Generator'}
            </h2>
            <p className="text-xs sm:text-sm text-navy/75 mt-0.5">
              {isHi
                ? 'सटीक लाहिड़ी अयनांश गणना एवं शिव एस्ट्रो ग्रुप लोगो वॉटरमार्क सहित कुंडली PDF डाउनलोड करें।'
                : 'Generate exact Lahiri sidereal charts and export watermarked Kundli PDF reports.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowKundliMaker((v) => !v)}
            className="gold-btn px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {showKundliMaker
              ? isHi
                ? 'कुंडली जनरेटर छिपाएं'
                : 'Hide Kundli Generator'
              : isHi
              ? 'नई कुंडली बनाएं'
              : 'Generate Kundli'}
          </button>
        </div>

        {showKundliMaker && (
          <div className="rounded-2xl overflow-hidden border border-gold/40">
            <KundliWorkspace
              locale={lang}
              embedded={true}
              expertName={isHi ? expert.nameHi || expert.nameEn : expert.nameEn}
              externalData={selectedKundli}
              onGenerated={() => void loadKundlis()}
            />
          </div>
        )}
      </section>
      )}

      {/* Generated Kundlis List */}
      {section === 'kundlis' && (
      <section id="generated-kundlis" className="space-y-4 print:hidden scroll-mt-20">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-2xl font-bold text-navy flex items-center gap-2">
            <FileText className="w-5 h-5 text-royal" />
            {isHi ? `निर्मित कुंडलियाँ (${kundlis.length})` : `Generated Kundlis (${kundlis.length})`}
          </h2>
        </div>
        {kundlis.length === 0 ? (
          <p className="text-sm text-navy/70 bg-pearl border border-gold/30 rounded-2xl p-5">
            {isHi ? 'अभी कोई कुंडली नहीं बनाई गई है। ऊपर "नई कुंडली बनाएं" पर क्लिक करें।' : 'No Kundlis generated yet. Click "Generate Kundli" above.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {kundlis.map((k) => (
              <div key={k.id} className="bg-pearl border border-gold/35 rounded-2xl p-4 space-y-3 shadow-soft">
                <div>
                  <p className="font-bold text-navy text-base">{k.name}</p>
                  <p className="text-xs text-navy/75">
                    {k.birthDate} {k.birthTime} • {k.city}
                  </p>
                  <p className="text-xs text-royal font-semibold mt-1">
                    {isHi ? 'नक्षत्र:' : 'Nakshatra:'} {k.nakshatra}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-gold/20">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedKundli(k.chartData);
                      setShowKundliMaker(true);
                      document.getElementById('kundli-generator')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="flex-1 px-3 py-2 rounded-full border border-royal/30 text-royal text-xs font-semibold inline-flex items-center justify-center gap-1 hover:bg-sky-soft/40"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    {isHi ? 'चार्ट देखें' : 'View Chart'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void downloadKundliPdf(k.chartData, expert.nameEn)}
                    className="flex-1 gold-btn px-3 py-2 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isHi ? 'PDF डाउनलोड' : 'Download PDF'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(isHi ? 'क्या आप यह कुंडली हटाना चाहते हैं?' : 'Delete this Kundli?')) return;
                      await fetch(`${API_URL}/api/kundli/${k.id}`, { method: 'DELETE', credentials: 'include' });
                      await loadKundlis();
                    }}
                    className="p-2 rounded-full border border-ruby/30 text-ruby hover:bg-ruby/10 shrink-0"
                    title={isHi ? 'हटाएं' : 'Delete'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      )}

      {/* Upcoming Assigned Events */}
      {section === 'events' && (
      <section id="events" className="space-y-4 print:hidden scroll-mt-20">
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
      )}

      {/* Customer Astrology Enquiries */}
      {section === 'enquiries' && (
      <section id="enquiries" className="space-y-4 print:hidden scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading text-2xl font-bold text-navy">
            {isHi ? 'ग्राहक ज्योतिष पूछताछ (Enquiries)' : 'Customer Astrology Enquiries'}
          </h2>
          {saveError && <span className="text-xs text-ruby font-semibold">{saveError}</span>}
        </div>
        <div className="space-y-3">
          {consultations.length === 0 ? (
            <p className="text-sm text-navy/70 bg-pearl border border-gold/30 rounded-2xl p-5">
              {isHi ? 'अभी कोई पूछताछ नहीं है।' : 'No enquiries available.'}
            </p>
          ) : (
            consultations.map((c) => (
              <EnquiryRow
                key={c.id}
                item={c}
                isHi={isHi}
                saving={savingId === c.id}
                saved={savedNoticeId === c.id}
                onSave={updateEnquiry}
              />
            ))
          )}
        </div>
      </section>
      )}

      {/* Expert Wallet Section */}
      {section === 'wallet' && (
        <section className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-pearl border border-gold/40 rounded-2xl p-5 shadow-soft">
              <p className="text-xs text-navy/70 font-semibold">{isHi ? 'कुल वॉलेट पॉइंट्स' : 'Total Wallet Points'}</p>
              <p className="font-heading text-3xl font-bold text-navy mt-1">{data.wallet?.points ?? 0} pts</p>
            </div>
            <div className="bg-pearl border border-gold/40 rounded-2xl p-5 shadow-soft">
              <p className="text-xs text-navy/70 font-semibold">{isHi ? '1 पॉइंट मूल्य' : '1 Point Value'}</p>
              <p className="font-heading text-3xl font-bold text-emerald mt-1">₹{data.wallet?.pointValueRupees ?? 10}</p>
            </div>
            <div className="bg-pearl border border-gold/40 rounded-2xl p-5 shadow-soft">
              <p className="text-xs text-navy/70 font-semibold">{isHi ? 'कुल मूल्य (₹)' : 'Total Value (₹)'}</p>
              <p className="font-heading text-3xl font-bold text-[#991B1B] mt-1">₹{data.wallet?.rupeeValue ?? 0}</p>
            </div>
          </div>

          <div className="bg-pearl border border-gold/40 rounded-2xl p-5 shadow-soft">
            <h2 className="font-heading text-xl font-bold text-navy mb-4">
              {isHi ? 'वॉलेट लेन-देन इतिहास' : 'Wallet Transaction History'}
            </h2>
            {!data.wallet?.transactions?.length ? (
              <p className="text-sm text-navy/65">{isHi ? 'अभी कोई लेन-देन नहीं है।' : 'No wallet transactions yet.'}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead className="border-b border-gold/30 text-navy/70">
                    <tr>
                      <th className="py-2 pr-3">{isHi ? 'दिनांक' : 'Date'}</th>
                      <th className="py-2 pr-3">{isHi ? 'प्रकार' : 'Type'}</th>
                      <th className="py-2 pr-3">{isHi ? 'पॉइंट्स' : 'Points'}</th>
                      <th className="py-2 pr-3">{isHi ? 'मूल्य (₹)' : 'Value (₹)'}</th>
                      <th className="py-2">{isHi ? 'विवरण' : 'Description'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gold/15">
                    {data.wallet.transactions.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2.5 pr-3 whitespace-nowrap text-navy/70">{new Date(t.createdAt).toLocaleDateString()}</td>
                        <td className="py-2.5 pr-3">
                          <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${t.type === 'CREDIT' ? 'bg-emerald/15 text-emerald' : 'bg-rose-100 text-rose-800'}`}>
                            {t.type}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 font-bold">{t.points > 0 ? `+${t.points}` : t.points}</td>
                        <td className="py-2.5 pr-3">₹{Number(t.amount).toFixed(2)}</td>
                        <td className="py-2.5 text-navy/80">{t.description || t.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function EnquiryRow({
  item,
  isHi,
  saving,
  saved,
  onSave
}: {
  item: ExpertMeResponse['consultations'][number];
  isHi: boolean;
  saving: boolean;
  saved: boolean;
  onSave: (id: number, status: string, notes: string) => Promise<void>;
}) {
  const [status, setStatus] = useState(item.status);
  const [notes, setNotes] = useState(item.notes || '');

  useEffect(() => {
    setStatus(item.status);
    setNotes(item.notes || '');
  }, [item.status, item.notes]);

  return (
    <div className="bg-pearl border border-gold/35 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="space-y-1 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-navy text-sm">
            #{item.id} • {item.name}
          </span>
          <span className="text-xs text-navy/70">{item.place}</span>
          <span className="text-xs font-mono text-royal">{item.mobile}</span>
          {saved && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald/15 text-emerald text-[11px] font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isHi ? 'सहेजा गया!' : 'Saved!'}
            </span>
          )}
        </div>
        <p className="text-xs text-navy/75">
          {isHi ? 'जन्म:' : 'Birth:'} {item.birthDate.slice(0, 10)} {item.birthTime || ''}
        </p>
        {item.question && <p className="text-xs text-navy bg-ivory p-2.5 rounded-xl border border-gold/20">{item.question}</p>}
      </div>

      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 lg:w-[460px]">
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
          {saving ? (isHi ? 'सहेज रहे...' : 'Saving...') : isHi ? 'सहेजें' : 'Save'}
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
