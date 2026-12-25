'use client';

import { useEffect, useState } from 'react';
import { Sparkles, MapPin, Calendar, Clock, ChevronDown, ChevronRight, AlertCircle, BookOpenCheck, Download, User, FileText, Compass, Heart, ShieldAlert, Baby, Sun, Orbit, Layers, X } from 'lucide-react';
import { API_URL } from '@/lib/api';
import { KundliResponse } from '@/lib/types';
import { KundliSvgChart } from './KundliSvgChart';
import { downloadKundliPdf } from './KundliPdfGenerator';
import { Link } from '@/i18n/routing';

interface CityOption {
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone_iana: string;
}

export function KundliWorkspace({
  locale,
  embedded = false,
  expertName,
  externalData,
  onGenerated
}: {
  locale: string;
  embedded?: boolean;
  expertName?: string;
  externalData?: KundliResponse | null;
  onGenerated?: () => void;
}) {
  const [chartLang, setChartLang] = useState<'hi' | 'en'>(locale === 'hi' ? 'hi' : 'en');
  useEffect(() => {
    setChartLang(locale === 'hi' ? 'hi' : 'en');
  }, [locale]);
  const isHi = chartLang === 'hi';

  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [dob, setDob] = useState('1995-05-15');
  const [tob, setTob] = useState('06:30:00');
  const [unknownTime, setUnknownTime] = useState(false);
  const [cityQuery, setCityQuery] = useState('Aligarh, India');
  const [selectedCity, setSelectedCity] = useState<CityOption | null>({
    city: 'Aligarh',
    state: 'Uttar Pradesh',
    country: 'India',
    latitude: 27.8974,
    longitude: 78.088,
    timezone_iana: 'Asia/Kolkata'
  });
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<KundliResponse | null>(null);

  const [layout, setLayout] = useState<'north' | 'south'>('north');
  const [chartTab, setChartTab] = useState<'d1' | 'd9' | 'chandra'>('d1');
  const [detailTab, setDetailTab] = useState<'planets' | 'dasha' | 'reading'>('planets');
  const [expandedMaha, setExpandedMaha] = useState<string | null>(null);
  const [activeReportKey, setActiveReportKey] = useState<string | null>(null);

  const generateKundli = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/kundli`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: name || 'User',
          gender,
          date_of_birth: dob,
          time_of_birth: tob,
          city: selectedCity ? selectedCity.city : cityQuery.trim(),
          ...(selectedCity
            ? {
                latitude: selectedCity.latitude,
                longitude: selectedCity.longitude,
                timezone_iana: selectedCity.timezone_iana
              }
            : {}),
          unknown_time: unknownTime,
          language: isHi ? 'hi' : 'en'
        })
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || (isHi ? 'कुंडली गणना में त्रुटि' : 'Failed to calculate Kundli'));
      } else {
        setData(json as KundliResponse);
        const cur = (json as KundliResponse).vimshottari_dasha.current_mahadasha;
        if (cur) setExpandedMaha(cur.lord_en);
        onGenerated?.();
      }
    } catch {
      setError(isHi ? 'सर्वर से संपर्क नहीं हो सका' : 'Could not reach server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (externalData) {
      setData(externalData);
      const cur = externalData.vimshottari_dasha?.current_mahadasha;
      if (cur) setExpandedMaha(cur.lord_en);
    }
  }, [externalData]);

  useEffect(() => {
    if (embedded) {
      setAuthorized(true);
      setAuthChecked(true);
      return;
    }
    let active = true;
    Promise.all([
      fetch(`${API_URL}/api/expert/me`, { credentials: 'include' }).then((r) => r.ok),
      fetch(`${API_URL}/api/admin/me`, { credentials: 'include' }).then((r) => r.ok)
    ])
      .then(([expOk, staffOk]) => {
        if (!active) return;
        const ok = expOk || staffOk;
        setAuthorized(ok);
        setAuthChecked(true);
        if (ok) {
          void generateKundli();
        }
      })
      .catch(() => {
        if (active) {
          setAuthorized(false);
          setAuthChecked(true);
        }
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale, embedded]);

  const handleCityInput = async (val: string) => {
    setCityQuery(val);
    if (selectedCity && !val.toLowerCase().startsWith(selectedCity.city.toLowerCase())) {
      setSelectedCity(null);
    }
    setShowCityDropdown(true);
    try {
      const res = await fetch(`${API_URL}/api/cities?q=${encodeURIComponent(val)}`);
      if (res.ok) {
        const json = (await res.json()) as { cities: CityOption[] };
        setCityOptions(json.cities);
      }
    } catch {
      // ignore autocomplete network error
    }
  };

  const activeChartHouses =
    !data
      ? []
      : chartTab === 'd1'
      ? data.houses
      : chartTab === 'd9'
      ? data.d9_chart.houses
      : data.chandra_chart.houses;

  const activeLagnaSign =
    !data
      ? 1
      : chartTab === 'd1'
      ? data.lagna.sign
      : chartTab === 'd9'
      ? data.d9_chart.lagna_sign
      : data.chandra_chart.lagna_sign;

  const activeChartTitle =
    chartTab === 'd1'
      ? isHi
        ? 'जन्म लग्न (D1)'
        : 'Lagna Chart (D1)'
      : chartTab === 'd9'
      ? isHi
        ? 'नवांश कुंडली (D9)'
        : 'Navamsa (D9)'
      : isHi
      ? 'चंद्र कुंडली'
      : 'Chandra Kundli';

  if (!authChecked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F5] text-[#1C1917] text-sm">
        {isHi ? 'सत्र की जांच हो रही है...' : 'Checking session...'}
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#FAF8F5] px-4 py-12">
        <div className="max-w-md w-full bg-pearl border border-[#B91C1C]/40 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-soft">
          <Sparkles className="w-10 h-10 text-[#B91C1C] mx-auto" />
          <h1 className="font-heading text-2xl font-bold text-[#1C1917]">
            {isHi ? 'केवल विशेषज्ञ / एडमिन लॉगिन के लिए' : 'Expert / Staff Login Required'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            {isHi
              ? 'जन्म कुंडली निर्माण एवं पीडीएफ डाउनलोड सुविधा केवल अधिकृत ज्योतिषाचार्य (Expert) लॉगिन के लिए उपलब्ध है।'
              : 'Janam Kundli generation and watermarked PDF export are restricted to authorized Expert / Admin logins.'}
          </p>
          <div className="pt-2">
            <Link href="/login" className="gold-btn py-2.5 px-6 rounded-full text-sm font-semibold inline-block">
              {isHi ? 'विशेषज्ञ लॉगिन करें' : 'Expert Sign In'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!authChecked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F5] text-[#1C1917] text-sm">
        {isHi ? 'सत्र की जांच हो रही है...' : 'Checking session...'}
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#FAF8F5] px-4 py-12">
        <div className="max-w-md w-full bg-pearl border border-[#B91C1C]/40 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-soft">
          <Sparkles className="w-10 h-10 text-[#B91C1C] mx-auto" />
          <h1 className="font-heading text-2xl font-bold text-[#1C1917]">
            {isHi ? 'केवल विशेषज्ञ / एडमिन लॉगिन के लिए' : 'Expert / Staff Login Required'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            {isHi
              ? 'जन्म कुंडली निर्माण एवं पीडीएफ डाउनलोड सुविधा केवल अधिकृत ज्योतिषाचार्य (Expert) लॉगिन के लिए उपलब्ध है।'
              : 'Janam Kundli generation and watermarked PDF export are restricted to authorized Expert / Admin logins.'}
          </p>
          <div className="pt-2">
            <Link href="/login" className="gold-btn py-2.5 px-6 rounded-full text-sm font-semibold inline-block">
              {isHi ? 'विशेषज्ञ लॉगिन करें' : 'Expert Sign In'}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-6 sm:py-10 text-[#1C1917]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header & Form */}
        <div className="bg-pearl border border-[#B91C1C]/35 rounded-2xl p-5 sm:p-6 shadow-soft">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5 border-b border-[#B91C1C]/20 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B91C1C]">
                <Sparkles className="w-3.5 h-3.5" />
                {isHi ? 'स्विस एफेमेरिस • लाहिड़ी अयनांश' : 'Swiss Ephemeris • Lahiri Ayanamsa'}
              </span>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1C1917] mt-1">
                {isHi ? 'वैदिक जन्म कुंडली निर्माण' : 'Vedic Janam Kundli Generator'}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full bg-[#FAF8F5] border border-[#B91C1C]/40 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setChartLang('hi')}
                  className={`px-3 py-1 rounded-full font-semibold transition-colors ${
                    isHi ? 'bg-[#1C1917] text-white' : 'text-[#1C1917]'
                  }`}
                >
                  हिंदी
                </button>
                <button
                  type="button"
                  onClick={() => setChartLang('en')}
                  className={`px-3 py-1 rounded-full font-semibold transition-colors ${
                    !isHi ? 'bg-[#1C1917] text-white' : 'text-[#1C1917]'
                  }`}
                >
                  English
                </button>
              </div>
              {data && (
                <button
                  type="button"
                  onClick={() => void downloadKundliPdf(data, expertName)}
                  className="gold-btn px-4 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  {isHi ? 'कुंडली PDF डाउनलोड (वॉटरमार्क सहित)' : 'Download Kundli PDF (Watermarked)'}
                </button>
              )}
              {!embedded && (
                <Link
                  href="/talk-to-expert"
                  className="text-xs sm:text-sm font-semibold text-royal hover:underline whitespace-nowrap"
                >
                  {isHi ? 'आचार्य से कुंडली परामर्श लें →' : 'Consult Acharya on Your Chart →'}
                </Link>
              )}
            </div>
          </div>

          <form onSubmit={generateKundli} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {isHi ? 'जातक का नाम' : 'Full Name'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isHi ? 'जातक का पूरा नाम लिखें' : 'Enter full name'}
                className="w-full px-3 py-2.5 rounded-xl border border-[#B91C1C]/40 bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-[#B91C1C]" />
                {isHi ? 'लिंग' : 'Gender'}
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as 'male' | 'female' | 'other')}
                className="w-full px-3 py-2.5 rounded-xl border border-[#B91C1C]/40 bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
              >
                <option value="male">{isHi ? 'पुरुष (Male)' : 'Male'}</option>
                <option value="female">{isHi ? 'महिला (Female)' : 'Female'}</option>
                <option value="other">{isHi ? 'अन्य (Other)' : 'Other'}</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#B91C1C]" />
                {isHi ? 'जन्म तिथि' : 'Date of Birth'}
              </label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#B91C1C]/40 bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#B91C1C]" />
                {isHi ? 'जन्म समय' : 'Birth Time'}
              </label>
              <input
                type="time"
                step="1"
                disabled={unknownTime}
                value={tob}
                onChange={(e) => setTob(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#B91C1C]/40 bg-[#FAF8F5] text-sm disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
              />
            </div>

            <div className="lg:col-span-2 relative">
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#B91C1C]" />
                {isHi ? 'जन्म स्थान (शहर/तहसील)' : 'City / Tehsil'}
              </label>
              <input
                type="text"
                value={cityQuery}
                onFocus={() => handleCityInput(cityQuery)}
                onChange={(e) => handleCityInput(e.target.value)}
                placeholder={isHi ? 'शहर खोजें...' : 'Search city...'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#B91C1C]/40 bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#B91C1C]"
              />
              {showCityDropdown && cityOptions.length > 0 && (
                <div className="absolute z-30 left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-pearl border border-[#B91C1C]/40 rounded-xl shadow-lg">
                  {cityOptions.map((c) => (
                    <button
                      key={`${c.city}-${c.state}`}
                      type="button"
                      onClick={() => {
                        setSelectedCity(c);
                        setCityQuery(`${c.city}, ${c.state}`);
                        setShowCityDropdown(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-[#FAF8F5] border-b border-slate-100 last:border-0"
                    >
                      <span className="font-semibold text-[#1C1917]">{c.city}</span>{' '}
                      <span className="text-slate-500">
                        ({c.state}, {c.country})
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="gold-btn w-full py-2.5 px-4 rounded-xl font-semibold text-sm min-h-[42px] disabled:opacity-60"
              >
                {loading
                  ? isHi
                    ? 'गणना हो रही है...'
                    : 'Calculating...'
                  : isHi
                  ? 'कुंडली बनाएं'
                  : 'Generate Kundli'}
              </button>
            </div>

            <div className="sm:col-span-2 lg:col-span-12 flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={unknownTime}
                  onChange={(e) => setUnknownTime(e.target.checked)}
                  className="rounded border-[#B91C1C] text-[#B91C1C] focus:ring-[#B91C1C]"
                />
                {isHi
                  ? 'जन्म समय अज्ञात है (चंद्र कुंडली का उपयोग करें)'
                  : 'Unknown Birth Time (Use Chandra Kundli)'}
              </label>
              {data && (
                <span className="text-[11px] text-slate-500">
                  Lat: {data.meta.latitude.toFixed(4)}° | Lon: {data.meta.longitude.toFixed(4)}° | Ayanamsa:{' '}
                  {data.meta.ayanamsa_degree.toFixed(2)}° ({data.meta.timezone_iana})
                </span>
              )}
            </div>
          </form>

          {error && (
            <div className="mt-3 p-3 rounded-xl bg-ruby/10 border border-ruby/30 text-ruby text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
        </div>

        {data && (
          <>
            {data.meta.house_data_approximate && (
              <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-xl px-4 py-2.5 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {isHi
                  ? 'जन्म समय अज्ञात होने के कारण यह चंद्र कुंडली पर आधारित है; लग्न एवं भाव अनुमानित हैं।'
                  : 'Birth time is marked unknown. Chart defaults to Chandra Kundli (Moon = House 1); Ascendant & house cusps are approximate.'}
              </div>
            )}

            {/* Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="bg-pearl border border-[#B91C1C]/30 rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  {isHi ? 'लग्न (Ascendant)' : 'Lagna (Ascendant)'}
                </p>
                <p className="font-heading text-lg sm:text-xl font-bold text-[#1C1917] mt-1">
                  {isHi ? data.lagna.sign_hi : data.lagna.sign_en}
                </p>
                <p className="text-xs text-[#B91C1C] mt-0.5">
                  {data.lagna.dms} • {isHi ? `स्वामी: ${data.lagna.lord_hi}` : `Lord: ${data.lagna.lord_en}`}
                </p>
              </div>

              <div className="bg-pearl border border-[#B91C1C]/30 rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  {isHi ? 'चंद्र राशि (Rashi)' : 'Rashi (Moon Sign)'}
                </p>
                <p className="font-heading text-lg sm:text-xl font-bold text-[#1C1917] mt-1">
                  {isHi ? data.moon_summary.sign_hi : data.moon_summary.sign_en}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isHi ? `राशि संख्या ${data.moon_summary.sign}` : `Sign #${data.moon_summary.sign}`}
                </p>
              </div>

              <div className="bg-pearl border border-[#B91C1C]/30 rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  {isHi ? 'जन्म नक्षत्र एवं चरण' : 'Janma Nakshatra + Pada'}
                </p>
                <p className="font-heading text-lg sm:text-xl font-bold text-[#1C1917] mt-1">
                  {isHi ? data.moon_summary.nakshatra_hi : data.moon_summary.nakshatra_en}
                </p>
                <p className="text-xs text-[#B91C1C] mt-0.5">
                  {isHi ? `चरण ${data.moon_summary.pada}` : `Pada ${data.moon_summary.pada}`}
                </p>
              </div>

              <div className="bg-pearl border border-[#B91C1C]/30 rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  {isHi ? 'वर्तमान महादशा / अंतर्दशा' : 'Current Mahadasha / Antardasha'}
                </p>
                <p className="font-heading text-lg sm:text-xl font-bold text-[#1C1917] mt-1">
                  {data.vimshottari_dasha.current_mahadasha
                    ? isHi
                      ? `${data.vimshottari_dasha.current_mahadasha.lord_hi} / ${
                          data.vimshottari_dasha.current_antardasha?.lord_hi || '-'
                        }`
                      : `${data.vimshottari_dasha.current_mahadasha.lord_en} / ${
                          data.vimshottari_dasha.current_antardasha?.lord_en || '-'
                        }`
                    : '-'}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {data.vimshottari_dasha.current_antardasha
                    ? `${data.vimshottari_dasha.current_antardasha.start} → ${data.vimshottari_dasha.current_antardasha.end}`
                    : ''}
                </p>
              </div>
            </div>

            {/* 2-Column Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Interactive SVG Chart */}
              <div className="lg:col-span-5 bg-pearl border border-[#B91C1C]/35 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Chart Tabs */}
                  <div className="inline-flex rounded-xl bg-[#FAF8F5] border border-[#B91C1C]/30 p-1 text-xs">
                    {(['d1', 'd9', 'chandra'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setChartTab(tab)}
                        className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                          chartTab === tab ? 'bg-[#1C1917] text-white' : 'text-[#1C1917] hover:bg-white'
                        }`}
                      >
                        {tab === 'd1' ? (isHi ? 'लग्न D1' : 'D1') : tab === 'd9' ? (isHi ? 'नवांश D9' : 'D9') : isHi ? 'चंद्र' : 'Chandra'}
                      </button>
                    ))}
                  </div>

                  {/* North / South Layout Toggle */}
                  <div className="inline-flex rounded-xl bg-[#FAF8F5] border border-[#B91C1C]/30 p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setLayout('north')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                        layout === 'north' ? 'bg-[#B91C1C] text-white' : 'text-[#1C1917]'
                      }`}
                    >
                      {isHi ? 'उत्तर भारतीय' : 'North'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLayout('south')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                        layout === 'south' ? 'bg-[#B91C1C] text-white' : 'text-[#1C1917]'
                      }`}
                    >
                      {isHi ? 'दक्षिण भारतीय' : 'South'}
                    </button>
                  </div>
                </div>

                <KundliSvgChart
                  houses={activeChartHouses}
                  planets={data.planets}
                  chartTitle={activeChartTitle}
                  lagnaSign={activeLagnaSign}
                  layout={layout}
                  locale={chartLang}
                  useD9Degrees={chartTab === 'd9'}
                />
              </div>

              {/* Right Column: Tabbed Details */}
              <div className="lg:col-span-7 bg-pearl border border-[#B91C1C]/35 rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap gap-2 border-b border-[#B91C1C]/25 pb-3 mb-4">
                  <button
                    type="button"
                    onClick={() => setDetailTab('planets')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                      detailTab === 'planets' ? 'bg-[#1C1917] text-white' : 'bg-[#FAF8F5] text-[#1C1917] border border-[#B91C1C]/30'
                    }`}
                  >
                    {isHi ? 'ग्रह स्थिति तालिका' : 'Planets Table'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('dasha')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                      detailTab === 'dasha' ? 'bg-[#1C1917] text-white' : 'bg-[#FAF8F5] text-[#1C1917] border border-[#B91C1C]/30'
                    }`}
                  >
                    {isHi ? 'विंशोत्तरी दशा' : 'Vimshottari Dasha'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('reading')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
                      detailTab === 'reading' ? 'bg-[#1C1917] text-white' : 'bg-[#FAF8F5] text-[#1C1917] border border-[#B91C1C]/30'
                    }`}
                  >
                    <BookOpenCheck className="w-4 h-4" />
                    {isHi ? 'ज्योतिषीय विश्लेषण (AI)' : 'AI Reading'}
                  </button>
                </div>

                {detailTab === 'planets' && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-[#EA580C]/30 bg-amber-50/70 text-[#B91C1C]">
                          <th className="py-2.5 px-2 font-bold">{isHi ? 'ग्रह' : 'Planets'}</th>
                          <th className="py-2.5 px-1.5 font-bold text-center">{isHi ? 'अस्त' : 'C'}</th>
                          <th className="py-2.5 px-1.5 font-bold text-center">{isHi ? 'व/मा' : 'R'}</th>
                          <th className="py-2.5 px-2 font-bold">{isHi ? 'राशि' : 'Rashi'}</th>
                          <th className="py-2.5 px-2 font-bold">{isHi ? 'अंश' : 'Longitude'}</th>
                          <th className="py-2.5 px-2 font-bold">{isHi ? 'नक्षत्र' : 'Nakshatra'}</th>
                          <th className="py-2.5 px-1.5 font-bold text-center">{isHi ? 'चरण' : 'Pada'}</th>
                          <th className="py-2.5 px-2 font-bold">{isHi ? 'संबंध' : 'Relation'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-slate-100 bg-[#FAF8F5]/60">
                          <td className="py-2 px-2 font-bold text-[#1C1917]">{isHi ? 'लग्न' : 'Asc'}</td>
                          <td className="py-2 px-1.5 text-center text-slate-400">-</td>
                          <td className="py-2 px-1.5 text-center text-slate-400">-</td>
                          <td className="py-2 px-2">{isHi ? data.lagna.sign_hi : data.lagna.sign_en}</td>
                          <td className="py-2 px-2 font-mono text-xs">{data.lagna.dms}</td>
                          <td className="py-2 px-2">{isHi ? data.lagna.nakshatra_hi : data.lagna.nakshatra_en}</td>
                          <td className="py-2 px-1.5 text-center">{data.lagna.pada}</td>
                          <td className="py-2 px-2 text-slate-500 text-xs">{isHi ? 'लग्नेश' : 'Lagna'}</td>
                        </tr>
                        {data.planets.map((p) => (
                          <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-[#FAF8F5]">
                            <td className="py-2 px-2 font-semibold text-[#1C1917]">
                              {isHi ? p.name_hi : p.name_en}
                            </td>
                            <td className="py-2 px-1.5 text-center font-bold text-rose-700">
                              {p.is_combust ? 'C' : ''}
                            </td>
                            <td className="py-2 px-1.5 text-center font-semibold">
                              {p.id === 'Rahu' || p.id === 'Ketu' ? '-' : p.is_retrograde ? (isHi ? 'व' : 'R') : (isHi ? 'मा' : 'D')}
                            </td>
                            <td className="py-2 px-2">{isHi ? p.sign_hi : p.sign_en}</td>
                            <td className="py-2 px-2 font-mono text-xs">{p.dms}</td>
                            <td className="py-2 px-2">{isHi ? p.nakshatra_hi : p.nakshatra_en}</td>
                            <td className="py-2 px-1.5 text-center">{p.pada}</td>
                            <td className="py-2 px-2">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  p.dignity === 'Exalted' || p.dignity === 'Own'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : p.dignity === 'Debilitated' || p.relation_en === 'Enemy'
                                    ? 'bg-rose-50 text-rose-700'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {isHi ? p.relation_hi || p.dignity : p.relation_en || p.dignity}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {detailTab === 'dasha' && (
                  <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                    {(data.vimshottari_dasha.balance_str_en || data.vimshottari_dasha.balance_str_hi) && (
                      <div className="rounded-xl border border-[#EA580C]/30 bg-amber-50/70 px-4 py-2.5 text-center">
                        <p className="text-[11px] uppercase tracking-wider font-semibold text-[#B91C1C]">
                          {isHi ? 'जन्म दशा शेष (Balance Of Dasha)' : 'Balance Of Dasha'}
                        </p>
                        <p className="text-sm font-bold text-[#1C1917] mt-0.5">
                          {isHi ? data.vimshottari_dasha.balance_str_hi : data.vimshottari_dasha.balance_str_en}
                        </p>
                      </div>
                    )}
                    {data.vimshottari_dasha.timeline.map((maha) => {
                      const isOpen = expandedMaha === maha.lord_en;
                      return (
                        <div
                          key={maha.lord_en}
                          className={`rounded-xl border ${
                            maha.is_current ? 'border-[#B91C1C] bg-[#FAF8F5]' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedMaha(isOpen ? null : maha.lord_en)}
                            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
                          >
                            <div className="flex items-center gap-2">
                              {isOpen ? (
                                <ChevronDown className="w-4 h-4 text-[#B91C1C]" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-slate-400" />
                              )}
                              <span className="font-bold text-sm text-[#1C1917]">
                                {isHi ? maha.lord_hi : maha.lord_en}{' '}
                                {isHi ? 'महादशा' : 'Mahadasha'}
                              </span>
                              {maha.is_current && (
                                <span className="px-2 py-0.5 rounded-full bg-[#B91C1C] text-white text-[10px] font-semibold">
                                  {isHi ? 'सक्रिय' : 'Active'}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-slate-600 font-mono">
                              {maha.start} → {maha.end} ({maha.years}y)
                            </span>
                          </button>

                          {maha.is_current && (
                            <div className="px-4 pb-2">
                              <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                                <div
                                  className="h-full bg-[#B91C1C] rounded-full"
                                  style={{ width: `${maha.progress_pct}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {isOpen && (
                            <div className="px-4 pb-3 pt-1 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {maha.antardashas.map((ad) => (
                                <div
                                  key={`${maha.lord_en}-${ad.lord_en}`}
                                  className={`px-3 py-2 rounded-lg text-xs flex items-center justify-between border ${
                                    ad.is_current
                                      ? 'border-[#B91C1C] bg-amber-50 font-semibold text-[#1C1917]'
                                      : 'border-slate-100 bg-[#FAF8F5] text-slate-700'
                                  }`}
                                >
                                  <span>
                                    {isHi ? `${maha.lord_hi} - ${ad.lord_hi}` : `${maha.lord_en} - ${ad.lord_en}`}
                                  </span>
                                  <span className="font-mono text-[11px]">
                                    {ad.start} → {ad.end}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {detailTab === 'reading' && (() => {
                  const rawReading = isHi ? data.reading_hi || '' : data.reading_en || '';
                  const fallbackReading = rawReading || data.reading || '';
                  const blocks = fallbackReading
                    .split(/\n+/)
                    .map((line) => line.replace(/^[•\-*]\s*/, '').trim())
                    .filter(Boolean);

                  return (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 px-1">
                        <h4 className="font-heading text-base font-bold text-[#B91C1C]">
                          {isHi ? 'प्रमुख ज्योतिषीय बिंदु (Important Points)' : 'Key Astrological Insights & Important Points'}
                        </h4>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                          {isHi ? 'हिंदी' : 'English'}
                        </span>
                      </div>
                      {blocks.length > 0 ? (
                        <div className="space-y-2.5">
                          {blocks.map((item, idx) => {
                            const colonIdx = item.indexOf(':');
                            const hasHeading = colonIdx > 0 && colonIdx < 60;
                            const heading = hasHeading ? item.slice(0, colonIdx).trim() : '';
                            const body = hasHeading ? item.slice(colonIdx + 1).trim() : item;
                            return (
                              <div
                                key={idx}
                                className="bg-[#FAF8F5] border border-[#B91C1C]/25 rounded-xl p-3.5 text-sm leading-relaxed text-[#1C1917] shadow-sm"
                              >
                                {heading ? (
                                  <div className="space-y-1">
                                    <span className="inline-block font-bold text-[#B91C1C] text-xs sm:text-sm">
                                      {idx + 1}. {heading}
                                    </span>
                                    <p className="text-xs sm:text-sm text-[#1C1917]/90">{body}</p>
                                  </div>
                                ) : (
                                  <p className="text-xs sm:text-sm">{body}</p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="bg-[#FAF8F5] border border-[#B91C1C]/30 rounded-xl p-4 text-sm text-slate-600">
                          {isHi ? 'ज्योतिषीय विश्लेषण उपलब्ध नहीं है।' : 'AI reading not available.'}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Auto-Calculated Rashi & Avakahada Strip */}
            {data.avakahada && (
              <div className="bg-pearl border border-[#EA580C]/30 rounded-2xl p-4 sm:p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="font-heading text-lg font-bold text-[#1C1917]">
                    {isHi ? 'स्वतः गणना: जन्म राशि, नामाक्षर एवं अवकहड़ा चक्र' : 'Auto-Calculated Rashi, Nama Akshara & Avakahada'}
                  </h3>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-orange-50 text-[#EA580C] border border-orange-200">
                    {isHi ? `प्रमुख नामाक्षर: ${data.avakahada.nama_akshara}` : `Nama Akshara: ${data.avakahada.nama_akshara}`}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-xs">
                  <div className="bg-[#FAF8F5] rounded-xl p-2.5 border border-[#B91C1C]/20">
                    <span className="text-slate-500 block">{isHi ? 'जन्म राशि' : 'Moon Rashi'}</span>
                    <strong className="text-[#1C1917]">{isHi ? data.avakahada.rashi_hi : data.avakahada.rashi_en}</strong>
                  </div>
                  <div className="bg-[#FAF8F5] rounded-xl p-2.5 border border-[#B91C1C]/20">
                    <span className="text-slate-500 block">{isHi ? 'राशि स्वामी' : 'Rashi Lord'}</span>
                    <strong className="text-[#1C1917]">{isHi ? data.avakahada.rashi_lord_hi : data.avakahada.rashi_lord_en}</strong>
                  </div>
                  <div className="bg-[#FAF8F5] rounded-xl p-2.5 border border-[#B91C1C]/20">
                    <span className="text-slate-500 block">{isHi ? 'गण' : 'Gana'}</span>
                    <strong className="text-[#1C1917]">{isHi ? data.avakahada.gana_hi : data.avakahada.gana_en}</strong>
                  </div>
                  <div className="bg-[#FAF8F5] rounded-xl p-2.5 border border-[#B91C1C]/20">
                    <span className="text-slate-500 block">{isHi ? 'नाड़ी' : 'Nadi'}</span>
                    <strong className="text-[#1C1917]">{isHi ? data.avakahada.nadi_hi : data.avakahada.nadi_en}</strong>
                  </div>
                  <div className="bg-[#FAF8F5] rounded-xl p-2.5 border border-[#B91C1C]/20">
                    <span className="text-slate-500 block">{isHi ? 'वर्ण' : 'Varna'}</span>
                    <strong className="text-[#1C1917]">{isHi ? data.avakahada.varna_hi : data.avakahada.varna_en}</strong>
                  </div>
                  <div className="bg-[#FAF8F5] rounded-xl p-2.5 border border-[#B91C1C]/20">
                    <span className="text-slate-500 block">{isHi ? 'योनि' : 'Yoni'}</span>
                    <strong className="text-[#1C1917]">{isHi ? data.avakahada.yoni_hi : data.avakahada.yoni_en}</strong>
                  </div>
                </div>
              </div>
            )}

            {/* Karak & Avastha Tables (Side by Side) */}
            {(data.karakas || data.avasthas) && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {data.karakas && (
                  <div className="lg:col-span-5 bg-pearl border border-[#B91C1C]/35 rounded-2xl p-4 sm:p-5 overflow-x-auto">
                    <h3 className="font-heading text-lg font-bold text-[#B91C1C] mb-3">
                      {isHi ? 'कारक तालिका (स्थिर एवं चर)' : 'Karak (Sthir & Chara)'}
                    </h3>
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-[#B91C1C]/30 bg-amber-50/70 text-[#B91C1C]">
                          <th className="py-2 px-2 font-bold">{isHi ? 'कारक' : 'Karak'}</th>
                          <th className="py-2 px-2 font-bold">{isHi ? 'स्थिर' : 'Sthir'}</th>
                          <th className="py-2 px-2 font-bold">{isHi ? 'चर' : 'Chara'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.karakas.map((k) => (
                          <tr key={k.karak_en} className="border-b border-slate-100 last:border-0">
                            <td className="py-2 px-2 font-semibold text-[#1C1917]">{isHi ? k.karak_hi : k.karak_en}</td>
                            <td className="py-2 px-2">{isHi ? k.sthir_hi : k.sthir_en}</td>
                            <td className="py-2 px-2 font-medium text-[#B91C1C]">
                              {isHi ? k.chara_hi : k.chara_en} <span className="text-[11px] text-slate-400">({k.chara_deg})</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {data.avasthas && (
                  <div className="lg:col-span-7 bg-pearl border border-[#B91C1C]/35 rounded-2xl p-4 sm:p-5 overflow-x-auto">
                    <h3 className="font-heading text-lg font-bold text-[#B91C1C] mb-3">
                      {isHi ? 'ग्रह अवस्था तालिका (जाग्रत, बलादि, दीप्तादि)' : 'Planetary Avastha (Jagrat, Baladi, Deeptadi)'}
                    </h3>
                    <table className="w-full text-left text-xs sm:text-sm border-collapse">
                      <thead>
                        <tr className="border-b border-[#B91C1C]/30 bg-amber-50/70 text-[#B91C1C]">
                          <th className="py-2 px-2 font-bold">{isHi ? 'ग्रह' : 'Planets'}</th>
                          <th className="py-2 px-2 font-bold">{isHi ? 'जाग्रतादि' : 'Jagrat'}</th>
                          <th className="py-2 px-2 font-bold">{isHi ? 'बलादि' : 'Baladi'}</th>
                          <th className="py-2 px-2 font-bold">{isHi ? 'दीप्तादि' : 'Deeptadi'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.avasthas.map((a) => (
                          <tr key={a.planet_en} className="border-b border-slate-100 last:border-0">
                            <td className="py-2 px-2 font-semibold text-[#1C1917]">{isHi ? a.planet_hi : a.planet_en}</td>
                            <td className="py-2 px-2">{isHi ? a.jagrat_hi : a.jagrat_en}</td>
                            <td className="py-2 px-2">{isHi ? a.baladi_hi : a.baladi_en}</td>
                            <td className="py-2 px-2">{isHi ? a.deeptadi_hi : a.deeptadi_en}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* 12-Tile Interactive Report Hub */}
            {data.reports && (
              <div className="bg-pearl border border-[#B91C1C]/35 rounded-2xl p-4 sm:p-6 shadow-soft">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <h3 className="font-heading text-xl font-bold text-[#1C1917]">
                    {isHi ? 'सम्पूर्ण कुंडली रिपोर्ट एवं फलादेश' : 'Detailed Kundli Reports & Predictions'}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {isHi ? 'किसी भी कार्ड पर क्लिक करें' : 'Click any tile to view full report'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {[
                    { key: 'chart_focus', icon: Layers, en: 'Kundli (Birth Chart)', hi: 'जन्म कुंडली चक्र' },
                    { key: 'ascendant', icon: FileText, en: 'Ascendant Report', hi: 'लग्न फल रिपोर्ट' },
                    { key: 'lal_kitab', icon: BookOpenCheck, en: 'Lal Kitab Horoscope', hi: 'लाल किताब कुंडली' },
                    { key: 'pdf_export', icon: Download, en: 'Life Report PDF', hi: 'जीवन रिपोर्ट PDF' },
                    { key: 'sade_sati', icon: Orbit, en: 'Sade Sati Life Report', hi: 'शनि साढ़ेसाती रिपोर्ट' },
                    { key: 'varshphal', icon: Sun, en: 'Year Analysis (Varshphal)', hi: 'वर्षफल विश्लेषण' },
                    { key: 'baby_names', icon: Baby, en: 'Rashi & Baby Name', hi: 'राशि एवं नामाक्षर' },
                    { key: 'gochar', icon: Compass, en: 'Gochar Phal (Transits)', hi: 'गोचर फल (लाइव)' },
                    { key: 'general', icon: Sparkles, en: 'General Prediction', hi: 'सामान्य फलादेश' },
                    { key: 'mangal_dosha', icon: ShieldAlert, en: 'Mangal Dosha', hi: 'मंगल दोष विचार' },
                    { key: 'dasha_phal', icon: Clock, en: 'Dasha Phal Analysis', hi: 'दशा फल विश्लेषण' },
                    { key: 'love', icon: Heart, en: 'Love & Marriage', hi: 'प्रेम एवं विवाह फल' }
                  ].map((tile) => {
                    const Icon = tile.icon;
                    const isActive = activeReportKey === tile.key;
                    return (
                      <button
                        key={tile.key}
                        type="button"
                        onClick={() => {
                          if (tile.key === 'pdf_export') {
                            void downloadKundliPdf(data, expertName);
                          } else if (tile.key === 'chart_focus') {
                            setActiveReportKey(null);
                            window.scrollTo({ top: 320, behavior: 'smooth' });
                          } else {
                            setActiveReportKey(isActive ? null : tile.key);
                          }
                        }}
                        className={`flex flex-col items-center justify-center text-center gap-2.5 p-4 rounded-xl border transition-all min-h-[104px] ${
                          isActive
                            ? 'border-[#EA580C] bg-orange-50/70 shadow-sm'
                            : 'border-slate-200 bg-[#FAF8F5] hover:border-[#EA580C]/60 hover:bg-white'
                        }`}
                      >
                        <div className="w-10 h-10 rounded-xl bg-orange-100/80 text-[#EA580C] flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-xs sm:text-sm font-semibold text-[#1C1917]">
                          {isHi ? tile.hi : tile.en}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {activeReportKey && data.reports[activeReportKey] && (
                  <div className="mt-5 rounded-2xl border border-[#EA580C]/40 bg-[#FAF8F5] p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="font-heading text-lg font-bold text-[#EA580C]">
                          {isHi ? data.reports[activeReportKey].title_hi : data.reports[activeReportKey].title_en}
                        </h4>
                        <p className="text-sm text-[#1C1917] mt-1">
                          {isHi ? data.reports[activeReportKey].summary_hi : data.reports[activeReportKey].summary_en}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveReportKey(null)}
                        className="p-1.5 rounded-lg hover:bg-white text-slate-500"
                        aria-label="Close report"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <ul className="space-y-1.5 pt-2 border-t border-[#EA580C]/15">
                      {(isHi ? data.reports[activeReportKey].points_hi : data.reports[activeReportKey].points_en).map(
                        (pt, i) => (
                          <li key={i} className="text-xs sm:text-sm text-slate-700 flex items-start gap-2">
                            <span className="text-[#EA580C] font-bold">•</span>
                            <span>{pt}</span>
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
