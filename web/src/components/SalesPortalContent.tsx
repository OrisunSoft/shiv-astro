'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  MapPin,
  MessageCircle,
  Phone,
  Printer,
  Send,
  Upload,
  User,
  UserPlus,
  Wallet,
  XCircle
} from 'lucide-react';
import { API_URL, assetUrl } from '@/lib/api';
import { Link } from '@/i18n/routing';
import { DigitalIdCard } from './DigitalIdCard';

export type SalesSection = 'dashboard' | 'profile' | 'suggest' | 'recommendations' | 'posters' | 'wallet';

export interface WalletTxnItem {
  id: number;
  type: string;
  points: number;
  amount: string | number;
  reason: string;
  description: string | null;
  createdAt: string;
}

export interface SalesWalletData {
  points: number;
  pointValueRupees: number;
  rupeeValue: number;
  referralsCount: number;
  transactions: WalletTxnItem[];
}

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
  panCardNo?: string | null;
  address: string | null;
  city: string | null;
  district: string | null;
  state: string | null;
  pincode: string | null;
  resumeSummary: string | null;
  resumeUrl: string | null;
  educationDocUrl?: string | null;
  photoUrl: string | null;
  certificateUrl?: string | null;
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
  const [wallet, setWallet] = useState<SalesWalletData | null>(null);
  const [paymentSettings, setPaymentSettings] = useState<Record<string, string>>({});
  const [suggestions, setSuggestions] = useState<ExpertSuggestionItem[]>([]);
  const [posters, setPosters] = useState<SalesPosterItem[]>([]);
  const [posterCategory, setPosterCategory] = useState<string>('ALL');
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  // Profile form state
  const [profileForm, setProfileForm] = useState({
    name: '',
    gender: 'male',
    aadhaarNo: '',
    panCardNo: '',
    mobile: '',
    email: '',
    address: '',
    city: '',
    district: '',
    state: '',
    pincode: '',
    resumeSummary: '',
    resumeUrl: '',
    educationDocUrl: '',
    photoUrl: ''
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  // Expert suggestion form state
  const [suggestForm, setSuggestForm] = useState({
    nameEn: '',
    placeCity: '',
    district: '',
    state: '',
    pincode: '',
    contact: '',
    email: '',
    specialization: '',
    experienceYears: '0',
    languages: 'Hindi, English',
    photoUrl: '',
    notes: ''
  });
  const [suggestPhotoUploading, setSuggestPhotoUploading] = useState(false);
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
        const json = (await res.json()) as {
          sales: SalesPersonProfile;
          suggestions: ExpertSuggestionItem[];
          paymentSettings?: Record<string, string>;
          wallet?: SalesWalletData;
        };
        setSales(json.sales);
        setSuggestions(json.suggestions || []);
        if (json.paymentSettings) setPaymentSettings(json.paymentSettings);
        if (json.wallet) setWallet(json.wallet);
        setProfileForm({
          name: json.sales.name || '',
          gender: json.sales.gender || 'male',
          aadhaarNo: json.sales.aadhaarNo || '',
          panCardNo: json.sales.panCardNo || '',
          mobile: json.sales.mobile || '',
          email: json.sales.email || '',
          address: json.sales.address || '',
          city: json.sales.city || '',
          district: json.sales.district || '',
          state: json.sales.state || '',
          pincode: json.sales.pincode || '',
          resumeSummary: json.sales.resumeSummary || '',
          resumeUrl: json.sales.resumeUrl || '',
          educationDocUrl: json.sales.educationDocUrl || '',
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
      grad.addColorStop(0, '#FAF8F5');
      grad.addColorStop(0.6, '#F3EFE8');
      grad.addColorStop(1, '#F3EFE8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1000, 640);

      ctx.strokeStyle = '#B91C1C';
      ctx.lineWidth = 10;
      ctx.strokeRect(20, 20, 960, 600);

      ctx.fillStyle = '#1C1917';
      ctx.fillRect(28, 28, 944, 124);

      const logo = await loadImg(isHi ? '/assets/logo-hi.png' : '/assets/logo-en.png');
      if (logo) {
        ctx.fillStyle = '#FAF8F5';
        ctx.fillRect(52, 46, 280, 86);
        ctx.drawImage(logo, 62, 54, 260, 70);
      }

      ctx.fillStyle = '#FCA5A5';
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
        ctx.fillStyle = '#F3EFE8';
        ctx.fillRect(56, 188, 230, 270);
        ctx.fillStyle = '#1C1917';
        ctx.font = 'bold 64px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(sales.name.slice(0, 2).toUpperCase(), 171, 342);
      }
      ctx.strokeStyle = '#B91C1C';
      ctx.lineWidth = 4;
      ctx.strokeRect(56, 188, 230, 270);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#1C1917';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(sales.name, 320, 236);

      ctx.fillStyle = '#B91C1C';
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

  const handleEducationUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      setProfileForm((p) => ({ ...p, educationDocUrl: json.url }));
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
          placeCity: '',
          district: '',
          state: '',
          pincode: '',
          contact: '',
          email: '',
          specialization: '',
          experienceYears: '0',
          languages: 'Hindi, English',
          photoUrl: '',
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

  const handleSuggestPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSuggestPhotoUploading(true);
    setSuggestErr('');
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${API_URL}/api/sales/upload-photo`, {
        method: 'POST',
        credentials: 'include',
        body: fd
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed');
      setSuggestForm((f) => ({ ...f, photoUrl: json.url }));
    } catch (err) {
      setSuggestErr(err instanceof Error ? err.message : 'Photo upload failed');
    } finally {
      setSuggestPhotoUploading(false);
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
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
            section === 'posters' ? 'bg-navy text-pearl' : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{isHi ? `प्रचार पोस्टर (${posters.length})` : `Posters (${posters.length})`}</span>
        </Link>
        <Link
          href="/sales/wallet"
          className={`px-3 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors ${
            section === 'wallet' ? 'bg-navy text-pearl' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
          }`}
        >
          <Wallet className="w-3.5 h-3.5 shrink-0" />
          <span>{isHi ? `मेरा वॉलेट (${wallet?.points ?? 0} pts)` : `My Wallet (${wallet?.points ?? 0} pts)`}</span>
        </Link>
      </div>

      {/* SECTION: DASHBOARD (2-SIDED ID CARD + CERTIFICATE + STATS) */}
      {section === 'dashboard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-3">
            <DigitalIdCard
              lang={lang}
              roleLabel={isHi ? 'अधिकृत सेल्स पहचान पत्र' : 'OFFICIAL SALES ID CARD'}
              code={sales.salesCode}
              name={sales.name}
              designation={isHi ? 'सेल्स एवं विशेषज्ञ समन्वयक' : 'Sales & Expert Onboarding Executive'}
              photoUrl={sales.photoUrl}
              certificateUrl={sales.certificateUrl}
              paymentSettings={paymentSettings}
              rows={[
                { label: isHi ? 'मोबाइल' : 'Mobile', value: sales.mobile || '-' },
                { label: isHi ? 'ईमेल' : 'Email', value: sales.email },
                {
                  label: isHi ? 'स्थान' : 'Location',
                  value: [sales.city, sales.district, sales.state, sales.pincode].filter(Boolean).join(', ') || '-'
                },
                ...(sales.aadhaarNo ? [{ label: isHi ? 'आधार नं.' : 'Aadhaar', value: sales.aadhaarNo }] : [])
              ]}
            />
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
              <label className="block text-xs font-semibold text-navy/80 mb-1">{isHi ? 'पैन कार्ड नंबर (PAN Card No.)' : 'PAN Card Number'}</label>
              <input
                type="text"
                value={profileForm.panCardNo}
                onChange={(e) => setProfileForm({ ...profileForm, panCardNo: e.target.value.toUpperCase() })}
                placeholder="ABCDE1234F"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gold/40 bg-ivory text-sm uppercase font-mono"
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

            <div>
              <label className="block text-xs font-semibold text-navy/80 mb-1">
                {isHi ? 'शैक्षणिक दस्तावेज़ PDF (Education Document)' : 'Education Document (PDF)'}
              </label>
              <label className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-gold bg-ivory text-xs cursor-pointer hover:bg-sand/60">
                <FileText className="w-4 h-4 text-[#991B1B]" />
                <span>{profileForm.educationDocUrl ? (isHi ? 'शिक्षा PDF अपलोड हो गया ✓' : 'Education PDF Uploaded ✓') : isHi ? 'PDF चुनें...' : 'Choose PDF...'}</span>
                <input type="file" accept="application/pdf" onChange={handleEducationUpload} className="hidden" />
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
                {isHi ? 'विशेषज्ञ का नाम *' : 'Expert Name *'}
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
                {isHi ? 'प्रोफ़ाइल फोटो (Profile Image)' : 'Expert Profile Image'}
              </label>
              <div className="flex items-center gap-3">
                <label className="flex-1 flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-gold bg-ivory text-xs cursor-pointer hover:bg-sand/60">
                  <Upload className="w-4 h-4 text-royal shrink-0" />
                  <span className="truncate">
                    {suggestPhotoUploading
                      ? (isHi ? 'अपलोड हो रहा है...' : 'Uploading...')
                      : suggestForm.photoUrl
                        ? (isHi ? 'फोटो अपलोड हो गई ✓' : 'Photo Uploaded ✓')
                        : (isHi ? 'फोटो चुनें (JPG/PNG)...' : 'Choose Photo (JPG/PNG)...')}
                  </span>
                  <input type="file" accept="image/*" onChange={handleSuggestPhotoUpload} className="hidden" />
                </label>
                {suggestForm.photoUrl && (
                  <img
                    src={assetUrl(suggestForm.photoUrl)}
                    alt="Preview"
                    className="w-11 h-11 rounded-lg object-cover border border-gold/40 shrink-0"
                  />
                )}
              </div>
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

      {/* SECTION: POSTERS GALLERY (DOWNLOAD ONLY) */}
      {section === 'posters' && (
        <div className="space-y-5">
          <div>
            <h1 className="font-heading text-2xl font-bold text-navy">
              {isHi ? 'प्रचार पोस्टर गैलरी (डाउनलोड)' : 'Marketing Posters (Download)'}
            </h1>
            <p className="text-xs sm:text-sm text-navy/70">
              {isHi
                ? 'एडमिन द्वारा अपलोड किए गए सभी पोस्टर इमेज सीधे अपने मोबाइल या कंप्यूटर में डाउनलोड करें।'
                : 'Download official poster images uploaded by Admin directly to your device.'}
            </p>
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

                        <div className="pt-2 border-t border-gold/20">
                          <a
                            href={`${API_URL}/api/sales/posters/${p.id}/download`}
                            download
                            className="gold-btn w-full px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 min-h-[44px]"
                          >
                            <Download className="w-4 h-4 shrink-0" />
                            <span>{isHi ? 'पोस्टर इमेज डाउनलोड करें' : 'Download Poster Image'}</span>
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* SECTION: SALES WALLET */}
      {section === 'wallet' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-pearl border border-gold/40 rounded-2xl p-5 shadow-soft">
              <p className="text-xs text-navy/70 font-semibold">{isHi ? 'कुल वॉलेट पॉइंट्स' : 'Total Wallet Points'}</p>
              <p className="font-heading text-3xl font-bold text-navy mt-1">{wallet?.points ?? 0} pts</p>
              <p className="text-[11px] text-emerald font-semibold mt-1">
                {isHi ? `1 पॉइंट = ₹${wallet?.pointValueRupees ?? 10}` : `1 Point = ₹${wallet?.pointValueRupees ?? 10}`}
              </p>
            </div>
            <div className="bg-pearl border border-gold/40 rounded-2xl p-5 shadow-soft">
              <p className="text-xs text-navy/70 font-semibold">{isHi ? 'रुपये में कुल मूल्य' : 'Total Value (₹)'}</p>
              <p className="font-heading text-3xl font-bold text-[#991B1B] mt-1">₹{wallet?.rupeeValue ?? 0}</p>
              <p className="text-[11px] text-navy/60 mt-1">{isHi ? 'स्वचालित गणना' : 'Auto-calculated'}</p>
            </div>
            <div className="bg-pearl border border-gold/40 rounded-2xl p-5 shadow-soft">
              <p className="text-xs text-navy/70 font-semibold">{isHi ? 'स्वीकृत विशेषज्ञ सुझाव' : 'Accepted Experts'}</p>
              <p className="font-heading text-3xl font-bold text-emerald mt-1">{acceptedCount}</p>
              <p className="text-[11px] text-navy/60 mt-1">{isHi ? 'प्रति स्वीकृति +1 पॉइंट' : '+1 pt per accepted expert'}</p>
            </div>
            <div className="bg-pearl border border-gold/40 rounded-2xl p-5 shadow-soft">
              <p className="text-xs text-navy/70 font-semibold">{isHi ? 'ग्राहक रेफरल' : 'Customer Referrals'}</p>
              <p className="font-heading text-3xl font-bold text-royal mt-1">{wallet?.referralsCount ?? 0}</p>
              <p className="text-[11px] text-navy/60 mt-1">{isHi ? 'प्रति साइनअप +1 पॉइंट' : '+1 pt per customer signup'}</p>
            </div>
          </div>

          {/* Referral ID Share Box */}
          <div className="bg-[#141413] text-[#FBF9F6] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-amber-300 font-semibold">
                {isHi ? 'आपका रेफरल आईडी (Referral ID)' : 'Your Customer Referral ID'}
              </p>
              <p className="font-mono text-xl font-bold mt-0.5">{sales.salesCode}</p>
              <p className="text-xs text-[#E7E5E4] mt-1">
                {isHi
                  ? 'ग्राहक साइनअप करते समय यह आईडी डालें — प्रत्येक ग्राहक साइनअप पर आपको +1 पॉइंट मिलेगा।'
                  : 'Share this ID with customers during signup — you earn +1 point for each customer signup.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(sales.salesCode);
                setCopiedId(-99);
                setTimeout(() => setCopiedId(null), 1500);
              }}
              className="gold-btn px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
            >
              <Copy className="w-4 h-4" />
              <span>{copiedId === -99 ? (isHi ? 'कॉपी हो गया ✓' : 'Copied ✓') : isHi ? 'आईडी कॉपी करें' : 'Copy Referral ID'}</span>
            </button>
          </div>

          {/* Transaction History */}
          <div className="bg-pearl border border-gold/40 rounded-2xl p-5 shadow-soft">
            <h2 className="font-heading text-xl font-bold text-navy mb-4">
              {isHi ? 'वॉलेट लेन-देन इतिहास (Transactions)' : 'Wallet Transaction History'}
            </h2>
            {!wallet?.transactions?.length ? (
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
                    {wallet.transactions.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2.5 pr-3 whitespace-nowrap text-navy/70">
                          {new Date(t.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              t.type === 'CREDIT'
                                ? 'bg-emerald/15 text-emerald'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {t.type}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 font-bold">
                          {t.points > 0 ? `+${t.points}` : t.points}
                        </td>
                        <td className="py-2.5 pr-3">₹{Number(t.amount).toFixed(2)}</td>
                        <td className="py-2.5 text-navy/80">{t.description || t.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
