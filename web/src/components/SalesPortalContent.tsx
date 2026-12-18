'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Facebook,
  FileText,
  Image as ImageIcon,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  Send,
  Share2,
  Upload,
  User,
  UserPlus,
  XCircle
} from 'lucide-react';
import { API_URL, assetUrl } from '@/lib/api';
import { Link } from '@/i18n/routing';

export type SalesSection = 'dashboard' | 'profile' | 'suggest' | 'recommendations' | 'posters';

export interface SalesPosterItem {
  id: number;
  titleEn: string;
  titleHi: string | null;
  category: string;
  imageUrl: string;
  captionEn: string | null;
  captionHi: string | null;
  createdAt: string;
}

export interface SalesPersonProfile {
  id: number;
  salesCode: string;
  name: string;
  email: string;
  mobile: string | null;
  gender: string | null;
  aadhaarNo: string | null;
  address: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  pincode: string | null;
  resumeSummary: string | null;
  resumeUrl: string | null;
  photoUrl: string | null;
  active: boolean;
}

export interface ExpertSuggestionItem {
  id: number;
  nameEn: string;
  nameHi: string | null;
  placeCity: string;
  district: string | null;
  state: string | null;
  pincode: string | null;
  contact: string;
  email: string | null;
  specialization: string | null;
  experienceYears: number;
  languages: string | null;
  notes: string | null;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
  adminNotes: string | null;
  createdExpertId: number | null;
  createdUsername: string | null;
  createdPassword: string | null;
  createdAt: string;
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

export function SalesPortalContent({
  lang,
  section = 'dashboard',
  onUnauthorized
}: {
  lang: 'en' | 'hi';
  section?: SalesSection;
  onUnauthorized?: () => void;
}) {
  const isHi = lang === 'hi';
  const [sales, setSales] = useState<SalesPersonProfile | null>(null);
  const [suggestions, setSuggestions] = useState<ExpertSuggestionItem[]>([]);
  const [posters, setPosters] = useState<SalesPosterItem[]>([]);
  const [posterCategory, setPosterCategory] = useState<string>('ALL');
  const [shareToast, setShareToast] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: '',
    gender: 'male',
    aadhaarNo: '',
    mobile: '',
    email: '',
    address: '',
    city: '',
    district: '',
    state: '',
    pincode: '',
    resumeSummary: '',
    resumeUrl: '',
    photoUrl: ''
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  // Expert suggestion form state
  const [suggestForm, setSuggestForm] = useState({
    nameEn: '',
    nameHi: '',
    placeCity: '',
    district: '',
    state: '',
    pincode: '',
    contact: '',
    email: '',
    specialization: '',
    experienceYears: '0',
    languages: 'Hindi, English',
    notes: ''
  });
  const [suggestSaving, setSuggestSaving] = useState(false);
  const [suggestMsg, setSuggestMsg] = useState('');
  const [suggestErr, setSuggestErr] = useState('');

  const load = async () => {
    try {
      const [res, pRes] = await Promise.all([
        fetch(`${API_URL}/api/sales/me`, { credentials: 'include' }),
        fetch(`${API_URL}/api/sales/posters`, { credentials: 'include' })
      ]);
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      if (pRes.ok) {
        const pJson = (await pRes.json()) as { posters: SalesPosterItem[] };
        setPosters(pJson.posters || []);
      }
      if (res.ok) {
        const json = (await res.json()) as { sales: SalesPersonProfile; suggestions: ExpertSuggestionItem[] };
        setSales(json.sales);
        setSuggestions(json.suggestions || []);
        setProfileForm({
          name: json.sales.name || '',
          gender: json.sales.gender || 'male',
          aadhaarNo: json.sales.aadhaarNo || '',
          mobile: json.sales.mobile || '',
          email: json.sales.email || '',
          address: json.sales.address || '',
          city: json.sales.city || '',
          district: json.sales.district || '',
          state: json.sales.state || '',
          pincode: json.sales.pincode || '',
          resumeSummary: json.sales.resumeSummary || '',
          resumeUrl: json.sales.resumeUrl || '',
          photoUrl: json.sales.photoUrl || ''
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const downloadIdCardOnly = async () => {
    if (!sales) return;
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const grad = ctx.createLinearGradient(0, 0, 1000, 640);
      grad.addColorStop(0, '#FFFCF5');
      grad.addColorStop(0.6, '#FFF8E6');
      grad.addColorStop(1, '#F5EEDC');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1000, 640);

      ctx.strokeStyle = '#C9A24A';
      ctx.lineWidth = 10;
      ctx.strokeRect(20, 20, 960, 600);

      ctx.fillStyle = '#1E1A5A';
      ctx.fillRect(28, 28, 944, 124);

      const logo = await loadImg(isHi ? '/assets/logo-hi.png' : '/assets/logo-en.png');
      if (logo) {
        ctx.fillStyle = '#FFFCF5';
        ctx.fillRect(52, 46, 280, 86);
        ctx.drawImage(logo, 62, 54, 260, 70);
      }

      ctx.fillStyle = '#E9CF8A';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(isHi ? 'आधिकारिक सेल्स पहचान पत्र' : 'OFFICIAL SALES EXECUTIVE ID CARD', 944, 82);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px monospace';
      ctx.fillText(`ID: ${sales.salesCode}`, 944, 120);

      if (sales.photoUrl) {
        const photo = await loadImg(assetUrl(sales.photoUrl));
        if (photo) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(56, 188, 230, 270, 18);
          ctx.clip();
          ctx.drawImage(photo, 56, 188, 230, 270);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = '#F5EEDC';
        ctx.fillRect(56, 188, 230, 270);
        ctx.fillStyle = '#1E1A5A';
        ctx.font = 'bold 64px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sales.name.slice(0, 2).toUpperCase(), 171, 342);
      }
      ctx.strokeStyle = '#C9A24A';
      ctx.lineWidth = 4;
      ctx.strokeRect(56, 188, 230, 270);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#1E1A5A';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(sales.name, 320, 236);

      ctx.fillStyle = '#1D5FA6';
      ctx.font = 'bold 21px sans-serif';
      ctx.fillText(isHi ? 'बिजनेस डेवलपमेंट एवं विशेषज्ञ समन्वयक' : 'Sales & Expert Onboarding Executive', 320, 278);

      ctx.fillStyle = '#334155';
      ctx.font = '20px sans-serif';
      ctx.fillText(`${isHi ? 'मोबाइल:' : 'Mobile:'} ${sales.mobile || '-'}`, 320, 330);
      ctx.fillText(`${isHi ? 'ईमेल:' : 'Email:'} ${sales.email}`, 320, 368);
      const loc = [sales.city, sales.district, sales.state, sales.pincode].filter(Boolean).join(', ');
      ctx.fillText(`${isHi ? 'स्थान:' : 'Location:'} ${loc || 'India'}`, 320, 406);
      if (sales.aadhaarNo) {
        ctx.fillText(`${isHi ? 'आधार:' : 'Aadhaar:'} ${sales.aadhaarNo}`, 320, 444);
      }

      ctx.fillStyle = '#1E1A5A';
      ctx.fillRect(28, 526, 944, 86);
      ctx.fillStyle = '#E9CF8A';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Shiv Astro Group • The Astrologer Department Of Aryavart', 500, 564);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '17px sans-serif';
      ctx.fillText('www.myshivastrogruop.in  |  Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122 (UP)', 500, 594);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${sales.salesCode}-ID-Card.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${API_URL}/api/sales/upload-photo`, {
      method: 'POST',
      credentials: 'include',
      body: fd
    });
    if (res.ok) {
      const json = await res.json();
      setProfileForm((p) => ({ ...p, photoUrl: json.url }));
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(`${API_URL}/api/sales/upload-resume`, {
      method: 'POST',
      credentials: 'include',
      body: fd
    });
    if (res.ok) {
      const json = await res.json();
      setProfileForm((p) => ({ ...p, resumeUrl: json.url }));
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg('');
    setProfileErr('');
    try {
      const res = await fetch(`${API_URL}/api/sales/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(profileForm)
      });
      const json = await res.json();
      if (!res.ok) {
        setProfileErr(json.error || (isHi ? 'प्रोफ़ाइल सहेजने में त्रुटि' : 'Failed to save profile'));
      } else {
        setSales(json.sales);
        setProfileMsg(isHi ? 'प्रोफ़ाइल सफलतापूर्वक सहेजी गई!' : 'Profile saved successfully!');
      }
    } catch {
      setProfileErr(isHi ? 'नेटवर्क त्रुटि' : 'Network error');
    } finally {
      setProfileSaving(false);
    }
  };

  const submitSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuggestSaving(true);
    setSuggestMsg('');
    setSuggestErr('');
    try {
      const res = await fetch(`${API_URL}/api/sales/suggestions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          ...suggestForm,
          experienceYears: Number(suggestForm.experienceYears) || 0
        })
      });
      const json = await res.json();
      if (!res.ok) {
        setSuggestErr(json.error || (isHi ? 'सुझाव भेजने में त्रुटि' : 'Failed to submit suggestion'));
      } else {
        setSuggestMsg(
          isHi
            ? 'विशेषज्ञ सुझाव एडमिन को भेज दिया गया है!'
            : 'Expert recommendation submitted to Admin!'
        );
        setSuggestForm({
          nameEn: '',
          nameHi: '',
          placeCity: '',
          district: '',
          state: '',
          pincode: '',
          contact: '',
          email: '',
          specialization: '',
          experienceYears: '0',
          languages: 'Hindi, English',
          notes: ''
        });
        await load();
      }
    } catch {
      setSuggestErr(isHi ? 'नेटवर्क त्रुटि' : 'Network error');
    } finally {
      setSuggestSaving(false);
    }
  };

  if (loading || !sales) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-navy">
        {isHi ? 'सेल्स पोर्टल लोड हो रहा है...' : 'Loading Sales Portal...'}
      </div>
    );
  }

  const logoSrc = isHi ? '/assets/logo-hi.png' : '/assets/logo-en.png';
  const acceptedCount = suggestions.filter((s) => s.status === 'ACCEPTED').length;
  const pendingCount = suggestions.filter((s) => s.status === 'PENDING').length;

  const downloadPosterFile = async (poster: SalesPosterItem) => {
    const fullUrl = assetUrl(poster.imageUrl);
    try {
      const res = await fetch(fullUrl);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      const ext = poster.imageUrl.split('.').pop()?.split('?')[0] || 'png';
      a.download = `ShivAstro-Poster-${poster.id}.${ext}`;
      a.click();
      URL.revokeObjectURL(objUrl);
    } catch {
      window.open(fullUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const sharePosterNativeOrSocial = async (poster: SalesPosterItem, platform: 'instagram' | 'native') => {
    const title = isHi ? poster.titleHi || poster.titleEn : poster.titleEn;
    const caption = (isHi ? poster.captionHi || poster.captionEn : poster.captionEn) || title;
    const fullUrl = assetUrl(poster.imageUrl);
    const shareText = `${title}\n${caption}\n${fullUrl}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        const res = await fetch(fullUrl);
        const blob = await res.blob();
        const file = new File([blob], `shivastro-poster-${poster.id}.png`, { type: blob.type || 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title, text: `${title}\n${caption}` });
          return;
        }
        await navigator.share({ title, text: caption, url: fullUrl });
        return;
      } catch {
        // fallback below
      }
    }

    await downloadPosterFile(poster);
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText).catch(() => {});
    }
    if (platform === 'instagram') {
      setShareToast(
        isHi
          ? 'पोस्टर डाउनलोड व कैप्शन कॉपी हो गया! Instagram पर पेस्ट करें।'
          : 'Poster downloaded & caption copied! Paste into Instagram.'
      );
      window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    } else {
      setShareToast(isHi ? 'पोस्टर डाउनलोड व कैप्शन कॉपी हो गया!' : 'Poster downloaded & caption copied!');
    }
    setTimeout(() => setShareToast(''), 4000);
  };

  return (
    <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8 overflow-x-hidden">
      {/* Sales Section Navigation Strip */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 bg-pearl border border-gold/35 rounded-2xl p-2.5 sm:p-3 print:hidden">
        <Link
          href="/sales/dashboard"
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold text-center transition-colors ${
            section === 'dashboard' ? 'bg-navy text-pearl' : 'bg-ivory text-navy hover:bg-sand'
          }`}
        >
          {isHi ? 'मेरा आईडी कार्ड' : 'My ID Card'}
        </Link>
        <Link
          href="/sales/profile"
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
            section === 'profile' ? 'bg-navy text-pearl' : 'bg-sky-soft text-royal hover:bg-sky'
          }`}
        >
          <User className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? 'मेरी प्रोफ़ाइल' : 'My Profile'}</span>
        </Link>
        <Link
          href="/sales/suggest-expert"
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
            section === 'suggest' ? 'bg-navy text-pearl' : 'bg-amber-100 text-amber-900 hover:bg-amber-200'
          }`}
        >
          <UserPlus className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? 'विशेषज्ञ सुझाव' : 'Recommend Expert'}</span>
        </Link>
        <Link
          href="/sales/recommendations"
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold text-center transition-colors ${
            section === 'recommendations' ? 'bg-navy text-pearl' : 'bg-pista text-pista-deep hover:bg-pista/80'
          }`}
        >
          {isHi ? `मेरे सुझाव (${suggestions.length})` : `Recommendations (${suggestions.length})`}
        </Link>
        <Link
          href="/sales/posters"
          className={`col-span-2 sm:col-span-1 px-3 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
            section === 'posters' ? 'bg-navy text-pearl' : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{isHi ? `प्रचार पोस्टर (${posters.length})` : `Posters (${posters.length})`}</span>
        </Link>
      </div>

      {/* SECTION: DASHBOARD (ID CARD + STATS) */}
      {section === 'dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
              <h1 className="font-heading text-xl sm:text-2xl font-bold text-navy">
                {isHi ? 'आधिकारिक सेल्स पहचान पत्र (ID Card)' : 'Official Sales Executive ID Card'}
              </h1>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={downloadIdCardOnly}
                  disabled={downloading}
                  className="gold-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
                >
                  <Download className="w-4 h-4" />
                  {downloading ? (isHi ? 'बन रहा है...' : 'Saving...') : isHi ? 'आईडी कार्ड डाउनलोड' : 'Download ID Card'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-navy text-white text-xs font-semibold"
                >
                  <Printer className="w-4 h-4" />
                  {isHi ? 'प्रिंट' : 'Print'}
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-[#FFFCF5] via-[#FFF8E6] to-[#F5EEDC] border-2 border-gold rounded-2xl shadow-xl overflow-hidden min-h-[340px] flex flex-col justify-between">
              <div className="bg-navy px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b-2 border-gold">
                <div className="bg-ivory px-2.5 py-1 rounded-lg">
                  <Image src={logoSrc} alt="Shiv Astro Group" width={180} height={44} className="h-9 sm:h-10 w-auto object-contain" />
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-light uppercase tracking-wider">
                    <BadgeCheck className="w-4 h-4 text-gold-light" />
                    {isHi ? 'अधिकृत सेल्स पहचान पत्र' : 'OFFICIAL SALES ID CARD'}
                  </span>
                  <p className="font-mono text-sm font-bold text-pearl mt-0.5">ID: {sales.salesCode}</p>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 flex-1">
                <div className="relative w-32 h-36 rounded-xl overflow-hidden border-2 border-gold shadow-md shrink-0 bg-ivory flex items-center justify-center">
                  {sales.photoUrl ? (
                    <Image src={assetUrl(sales.photoUrl)} alt={sales.name} fill className="object-cover" />
                  ) : (
                    <span className="font-heading text-3xl font-bold text-navy">{sales.name.slice(0, 2).toUpperCase()}</span>
                  )}
                </div>

                <div className="space-y-1.5 text-center sm:text-left flex-1 min-w-0 text-sm text-navy">
                  <h2 className="font-heading text-2xl font-bold text-navy break-words">{sales.name}</h2>
                  <p className="text-xs font-semibold text-royal">
                    {isHi ? 'सेल्स एवं विशेषज्ञ समन्वयक (Shiv Astro Group)' : 'Sales & Expert Onboarding Executive'}
                  </p>
                  <div className="pt-2 space-y-1 text-xs text-navy/80">
                    <p>
                      <strong>{isHi ? 'मोबाइल:' : 'Contact:'}</strong> {sales.mobile || '-'}
                    </p>
                    <p className="break-all">
                      <strong>{isHi ? 'ईमेल:' : 'Email:'}</strong> {sales.email}
                    </p>
                    <p>
                      <strong>{isHi ? 'पता:' : 'Location:'}</strong>{' '}
                      {[sales.city, sales.district, sales.state, sales.pincode].filter(Boolean).join(', ') || '-'}
                    </p>
                    {sales.aadhaarNo && (
                      <p>
                        <strong>{isHi ? 'आधार नं.:' : 'Aadhaar:'}</strong> {sales.aadhaarNo}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-navy/95 px-5 py-2.5 text-center text-[11px] text-gold-light border-t border-gold/40">
                Shiv Astro Group • The Astrologer Department Of Aryavart • www.myshivastrogruop.in
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4 print:hidden">
            <div className="bg-pearl border border-gold/40 rounded-2xl p-5 space-y-4 shadow-soft">
              <h2 className="font-heading text-xl font-bold text-navy">
                {isHi ? 'त्वरित सारांश (Quick Overview)' : 'Quick Overview'}
              </h2>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-ivory border border-gold/25 rounded-xl p-3">
                  <p className="text-2xl font-bold text-navy">{suggestions.length}</p>
                  <p className="text-[11px] text-navy/70">{isHi ? 'कुल सुझाव' : 'Total'}</p>
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                  <p className="text-2xl font-bold text-amber-800">{pendingCount}</p>
                  <p className="text-[11px] text-amber-900">{isHi ? 'लंबित' : 'Pending'}</p>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  <p className="text-2xl font-bold text-emerald-700">{acceptedCount}</p>
                  <p className="text-[11px] text-emerald-800">{isHi ? 'स्वीकृत' : 'Accepted'}</p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <Link href="/sales/posters" className="block w-full text-center px-4 py-2.5 rounded-xl border border-gold/40 bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-900">
                  {isHi ? 'प्रचार पोस्टर डाउनलोड व शेयर करें →' : 'Download & Share Marketing Posters →'}
                </Link>
                <Link href="/sales/profile" className="block w-full text-center px-4 py-2.5 rounded-xl border border-gold/40 bg-ivory hover:bg-sand text-xs font-semibold text-navy">
                  {isHi ? 'अपनी प्रोफ़ाइल / आधार / रिज्यूमे अपडेट करें →' : 'Update Profile, Aadhaar & Resume →'}
                </Link>
                <Link href="/sales/suggest-expert" className="gold-btn block w-full text-center px-4 py-2.5 rounded-xl text-xs font-bold">
                  {isHi ? '+ नया विशेषज्ञ सुझाव भेजें' : '+ Recommend a New Expert'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION: PROFILE */}
      {section === 'profile' && (
        <div className="bg-pearl border border-gold/40 rounded-2xl p-6 sm:p-8 shadow-soft max-w-4xl mx-auto">
          <h1 className="font-heading text-2xl font-bold text-navy mb-1">
            {isHi ? 'मेरी व्यक्तिगत प्रोफ़ाइल एवं रिज्यूमे विवरण' : 'My Profile & Resume Information'}
          </h1>
          <p className="text-xs sm:text-sm text-navy/70 mb-6">
            {isHi
              ? 'कृपया अपना सही नाम, आधार नंबर, संपर्क विवरण, पता और रिज्यूमे जानकारी अपडेट रखें।'
              : 'Keep your personal, Aadhaar, contact, address, and resume details up to date.'}
          </p>

          <form onSubmit={saveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'पूरा नाम *' : 'Full Name *'}</label>
              <input
                type="text"
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'लिंग (Gender)' : 'Gender'}</label>
              <select
                value={profileForm.gender}
                onChange={(e) => setProfileForm({ ...profileForm, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              >
                <option value="male">{isHi ? 'पुरुष (Male)' : 'Male'}</option>
                <option value="female">{isHi ? 'महिला (Female)' : 'Female'}</option>
                <option value="other">{isHi ? 'अन्य (Other)' : 'Other'}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'आधार नंबर (Aadhaar No.)' : 'Aadhaar Number'}</label>
              <input
                type="text"
                value={profileForm.aadhaarNo}
                onChange={(e) => setProfileForm({ ...profileForm, aadhaarNo: e.target.value })}
                placeholder="XXXX-XXXX-XXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'संपर्क नंबर (Mobile)' : 'Contact Number'}</label>
              <input
                type="text"
                value={profileForm.mobile}
                onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'ईमेल (Email)' : 'Email'}</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'पिनकोड (Pincode)' : 'Pincode'}</label>
              <input
                type="text"
                value={profileForm.pincode}
                onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'शहर (City)' : 'City'}</label>
              <input
                type="text"
                value={profileForm.city}
                onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'जिला / राज्य (District / State)' : 'District / State'}</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={profileForm.district}
                  onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
                  placeholder={isHi ? 'जिला' : 'District'}
                  className="w-full px-3 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
                />
                <input
                  type="text"
                  value={profileForm.state}
                  onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                  placeholder={isHi ? 'राज्य' : 'State'}
                  className="w-full px-3 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'पूरा पता (Address)' : 'Full Address'}</label>
              <textarea
                rows={2}
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-navy/80 mb-1">
                {isHi ? 'रिज्यूमे / कार्य अनुभव विवरण (Resume Summary)' : 'Resume / Experience Summary'}
              </label>
              <textarea
                rows={3}
                value={profileForm.resumeSummary}
                onChange={(e) => setProfileForm({ ...profileForm, resumeSummary: e.target.value })}
                placeholder={isHi ? 'अपना कार्य अनुभव, योग्यता और कौशल लिखें...' : 'Write your work experience, qualification, and skills...'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">
                {isHi ? 'प्रोफ़ाइल फ़ोटो अपलोड (ID Card के लिए)' : 'Upload Photo (for ID Card)'}
              </label>
              <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-gold bg-ivory text-xs cursor-pointer hover:bg-sand/60">
                <Upload className="w-4 h-4 text-royal" />
                <span>{profileForm.photoUrl ? (isHi ? 'फ़ोटो अपलोड हो गई ✓' : 'Photo Uploaded ✓') : isHi ? 'फ़ोटो चुनें...' : 'Choose Photo...'}</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">
                {isHi ? 'रिज्यूमे PDF अपलोड (वैकल्पिक)' : 'Upload Resume PDF (Optional)'}
              </label>
              <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-gold bg-ivory text-xs cursor-pointer hover:bg-sand/60">
                <FileText className="w-4 h-4 text-royal" />
                <span>{profileForm.resumeUrl ? (isHi ? 'रिज्यूमे अपलोड हो गया ✓' : 'Resume Uploaded ✓') : isHi ? 'PDF चुनें...' : 'Choose PDF...'}</span>
                <input type="file" accept="application/pdf" onChange={handleResumeUpload} className="hidden" />
              </label>
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-2">
              <button type="submit" disabled={profileSaving} className="gold-btn px-6 py-2.5 rounded-full text-sm font-bold">
                {profileSaving ? (isHi ? 'सहेजा जा रहा है...' : 'Saving...') : isHi ? 'प्रोफ़ाइल सहेजें' : 'Save Profile'}
              </button>
              {profileMsg && <span className="text-xs font-semibold text-emerald">{profileMsg}</span>}
              {profileErr && <span className="text-xs font-semibold text-ruby">{profileErr}</span>}
            </div>
          </form>
        </div>
      )}

      {/* SECTION: RECOMMEND EXPERT */}
      {section === 'suggest' && (
        <div className="bg-pearl border border-gold/40 rounded-2xl p-6 sm:p-8 shadow-soft max-w-4xl mx-auto">
          <h1 className="font-heading text-2xl font-bold text-navy mb-1">
            {isHi ? 'नए ज्योतिषाचार्य (Expert) का सुझाव भेजें' : 'Recommend a New Astrology Expert'}
          </h1>
          <p className="text-xs sm:text-sm text-navy/70 mb-6">
            {isHi
              ? 'विशेषज्ञ का विवरण भरें। एडमिन द्वारा स्वीकृत करने पर उनका लॉगिन आईडी-पासवर्ड बनेगा और आपको यहीं दिखेगा।'
              : 'Submit expert details for Admin review. Once accepted, Admin will generate their login credentials which will appear in your portal.'}
          </p>

          <form onSubmit={submitSuggestion} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">
                {isHi ? 'विशेषज्ञ का नाम (अंग्रेजी में) *' : 'Expert Name (English) *'}
              </label>
              <input
                type="text"
                required
                value={suggestForm.nameEn}
                onChange={(e) => setSuggestForm({ ...suggestForm, nameEn: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">
                {isHi ? 'विशेषज्ञ का नाम (हिंदी में)' : 'Expert Name (Hindi)'}
              </label>
              <input
                type="text"
                value={suggestForm.nameHi}
                onChange={(e) => setSuggestForm({ ...suggestForm, nameHi: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'संपर्क नंबर *' : 'Contact Number *'}</label>
              <input
                type="text"
                required
                value={suggestForm.contact}
                onChange={(e) => setSuggestForm({ ...suggestForm, contact: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'ईमेल (Email)' : 'Email'}</label>
              <input
                type="email"
                value={suggestForm.email}
                onChange={(e) => setSuggestForm({ ...suggestForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'स्थान / शहर *' : 'Place / City *'}</label>
              <input
                type="text"
                required
                value={suggestForm.placeCity}
                onChange={(e) => setSuggestForm({ ...suggestForm, placeCity: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'जिला (District)' : 'District'}</label>
              <input
                type="text"
                value={suggestForm.district}
                onChange={(e) => setSuggestForm({ ...suggestForm, district: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'राज्य (State)' : 'State'}</label>
              <input
                type="text"
                value={suggestForm.state}
                onChange={(e) => setSuggestForm({ ...suggestForm, state: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'पिनकोड (Pincode)' : 'Pincode'}</label>
              <input
                type="text"
                value={suggestForm.pincode}
                onChange={(e) => setSuggestForm({ ...suggestForm, pincode: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">
                {isHi ? 'विशेषज्ञता (Specialization)' : 'Specialization'}
              </label>
              <input
                type="text"
                value={suggestForm.specialization}
                onChange={(e) => setSuggestForm({ ...suggestForm, specialization: e.target.value })}
                placeholder={isHi ? 'जैसे: जन्म कुंडली, वास्तु, कर्मकांड' : 'e.g. Janam Kundli, Vastu, Karmakand'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'अनुभव (वर्ष)' : 'Experience (Yrs)'}</label>
                <input
                  type="number"
                  min={0}
                  value={suggestForm.experienceYears}
                  onChange={(e) => setSuggestForm({ ...suggestForm, experienceYears: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'भाषाएँ' : 'Languages'}</label>
                <input
                  type="text"
                  value={suggestForm.languages}
                  onChange={(e) => setSuggestForm({ ...suggestForm, languages: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'अतिरिक्त टिप्पणी / परिचय' : 'Additional Notes'}</label>
              <textarea
                rows={3}
                value={suggestForm.notes}
                onChange={(e) => setSuggestForm({ ...suggestForm, notes: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-2">
              <button type="submit" disabled={suggestSaving} className="gold-btn px-6 py-2.5 rounded-full text-sm font-bold inline-flex items-center gap-2">
                <Send className="w-4 h-4" />
                {suggestSaving ? (isHi ? 'भेजा जा रहा है...' : 'Submitting...') : isHi ? 'सुझाव भेजें' : 'Submit Recommendation'}
              </button>
              {suggestMsg && <span className="text-xs font-semibold text-emerald">{suggestMsg}</span>}
              {suggestErr && <span className="text-xs font-semibold text-ruby">{suggestErr}</span>}
            </div>
          </form>
        </div>
      )}

      {/* SECTION: MY RECOMMENDATIONS */}
      {section === 'recommendations' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-heading text-2xl font-bold text-navy">
              {isHi ? 'मेरे विशेषज्ञ सुझाव एवं लॉगिन विवरण' : 'My Expert Recommendations & Credentials'}
            </h1>
            <Link href="/sales/suggest-expert" className="gold-btn px-4 py-2 rounded-full text-xs font-bold">
              {isHi ? '+ नया सुझाव' : '+ New Recommendation'}
            </Link>
          </div>

          {suggestions.length === 0 ? (
            <div className="bg-pearl border border-gold/35 rounded-2xl p-8 text-center text-sm text-navy/70">
              {isHi ? 'आपने अभी तक कोई विशेषज्ञ सुझाव नहीं भेजा है।' : 'No expert recommendations submitted yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {suggestions.map((s) => {
                const credsText =
                  s.status === 'ACCEPTED' && s.createdUsername && s.createdPassword
                    ? isHi
                      ? `नमस्ते ${s.nameHi || s.nameEn} जी, Shiv Astro Group में आपका स्वागत है!\nआपका विशेषज्ञ लॉगिन तैयार है:\nलॉगिन लिंक: https://measured-darkcyan-llama-97.hostingersite.com/hi/login\nयूज़रनेम: ${s.createdUsername}\nपासवर्ड: ${s.createdPassword}`
                      : `Namaste ${s.nameEn}, welcome to Shiv Astro Group!\nYour Expert Portal login is ready:\nLogin URL: https://measured-darkcyan-llama-97.hostingersite.com/en/login\nUsername: ${s.createdUsername}\nPassword: ${s.createdPassword}`
                    : '';
                const cleanMob = s.contact.replace(/\D/g, '');
                const waNumber = cleanMob.length === 10 ? `91${cleanMob}` : cleanMob;

                return (
                  <div key={s.id} className="bg-pearl border border-gold/40 rounded-2xl p-5 space-y-3 shadow-soft">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-heading text-xl font-bold text-navy">
                          {isHi ? s.nameHi || s.nameEn : s.nameEn}
                        </h3>
                        <p className="text-xs text-royal font-medium">{s.specialization || (isHi ? 'वैदिक ज्योतिष' : 'Vedic Astrology')}</p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          s.status === 'ACCEPTED'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : s.status === 'REJECTED'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                      >
                        {s.status === 'ACCEPTED' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : s.status === 'REJECTED' ? (
                          <XCircle className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {s.status}
                      </span>
                    </div>

                    <div className="text-xs text-navy/80 space-y-1">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-gold-dark" />
                        {[s.placeCity, s.district, s.state, s.pincode].filter(Boolean).join(', ')}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald" />
                        {s.contact} {s.email ? `• ${s.email}` : ''}
                      </p>
                    </div>

                    {s.adminNotes && (
                      <p className="text-xs bg-ivory border border-gold/25 rounded-xl p-2.5 text-navy/80">
                        <strong>{isHi ? 'एडमिन टिप्पणी:' : 'Admin Note:'}</strong> {s.adminNotes}
                      </p>
                    )}

                    {s.status === 'ACCEPTED' && s.createdUsername && s.createdPassword && (
                      <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 space-y-2">
                        <p className="text-xs font-bold text-emerald-900">
                          {isHi ? 'निर्मित विशेषज्ञ लॉगिन विवरण:' : 'Generated Expert Login Credentials:'}
                        </p>
                        <div className="text-xs font-mono bg-white rounded-lg p-2.5 border border-emerald-200 space-y-1 text-navy">
                          <p>
                            {isHi ? 'यूज़रनेम:' : 'Username:'} <strong>{s.createdUsername}</strong>
                          </p>
                          <p>
                            {isHi ? 'पासवर्ड:' : 'Password:'} <strong>{s.createdPassword}</strong>
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(credsText);
                              setCopiedId(s.id);
                              setTimeout(() => setCopiedId(null), 2000);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {copiedId === s.id ? (isHi ? 'कॉपी हो गया!' : 'Copied!') : isHi ? 'कॉपी करें' : 'Copy'}
                          </button>
                          <a
                            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(credsText)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-emerald text-white text-xs font-semibold inline-flex items-center gap-1.5"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            {isHi ? 'WhatsApp पर भेजें' : 'Share on WhatsApp'}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION: POSTERS GALLERY (DOWNLOAD & SHARE ON WHATSAPP, INSTAGRAM, FACEBOOK) */}
      {section === 'posters' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h1 className="font-heading text-2xl font-bold text-navy">
                {isHi ? 'प्रचार पोस्टर गैलरी (डाउनलोड एवं शेयर)' : 'Marketing Posters (Download & Share)'}
              </h1>
              <p className="text-xs sm:text-sm text-navy/70">
                {isHi
                  ? 'एडमिन द्वारा अपलोड किए गए सभी पोस्टर डाउनलोड करें और WhatsApp, Instagram व Facebook पर सीधे शेयर करें।'
                  : 'Download official posters uploaded by Admin and share them directly on WhatsApp, Instagram, and Facebook.'}
              </p>
            </div>
            {shareToast && (
              <span className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {shareToast}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {['ALL', 'FESTIVAL', 'SERVICES', 'EVENT', 'OFFER', 'QUOTE', 'GENERAL'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPosterCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  posterCategory === cat
                    ? 'bg-navy text-pearl'
                    : 'bg-pearl border border-gold/35 text-navy hover:bg-ivory'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {posters.filter((p) => posterCategory === 'ALL' || p.category === posterCategory).length === 0 ? (
            <div className="bg-pearl border border-gold/35 rounded-2xl p-8 text-center text-sm text-navy/70">
              {isHi ? 'इस श्रेणी में अभी कोई पोस्टर उपलब्ध नहीं है।' : 'No posters available in this category yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {posters
                .filter((p) => posterCategory === 'ALL' || p.category === posterCategory)
                .map((p) => {
                  const title = isHi ? p.titleHi || p.titleEn : p.titleEn;
                  const caption = (isHi ? p.captionHi || p.captionEn : p.captionEn) || title;
                  const fullImgUrl = assetUrl(p.imageUrl);
                  const waText = `${title}\n${caption}\n${fullImgUrl}`;
                  const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullImgUrl)}&quote=${encodeURIComponent(`${title} - ${caption}`)}`;

                  return (
                    <div key={p.id} className="bg-pearl border border-gold/40 rounded-2xl overflow-hidden shadow-soft flex flex-col">
                      <div className="relative aspect-[4/3] bg-ivory border-b border-gold/25">
                        <Image src={fullImgUrl} alt={title} fill className="object-contain p-2" />
                      </div>
                      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                        <div>
                          <span className="inline-block text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-sky-soft text-royal">
                            {p.category}
                          </span>
                          <h3 className="font-heading text-lg font-bold text-navy mt-1.5">{title}</h3>
                          {caption && <p className="text-xs text-navy/75 mt-1 line-clamp-2">{caption}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gold/20">
                          <button
                            type="button"
                            onClick={() => void downloadPosterFile(p)}
                            className="gold-btn px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 min-h-[40px]"
                          >
                            <Download className="w-3.5 h-3.5 shrink-0" />
                            <span>{isHi ? 'डाउनलोड' : 'Download'}</span>
                          </button>

                          <a
                            href={`https://wa.me/?text=${encodeURIComponent(waText)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 rounded-xl bg-emerald text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 min-h-[40px]"
                          >
                            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>WhatsApp</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => void sharePosterNativeOrSocial(p, 'instagram')}
                            className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 min-h-[40px]"
                          >
                            <Instagram className="w-3.5 h-3.5 shrink-0" />
                            <span>Instagram</span>
                          </button>

                          <a
                            href={fbUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-2 rounded-xl bg-[#1877F2] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 min-h-[40px]"
                          >
                            <Facebook className="w-3.5 h-3.5 shrink-0" />
                            <span>Facebook</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => void sharePosterNativeOrSocial(p, 'native')}
                            className="col-span-2 px-3 py-2 rounded-xl border border-gold/40 bg-ivory text-navy text-xs font-semibold inline-flex items-center justify-center gap-1.5 min-h-[38px]"
                          >
                            <Share2 className="w-3.5 h-3.5 shrink-0" />
                            <span>{isHi ? 'अन्य ऐप्स पर शेयर करें' : 'Share Image to Any App'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
