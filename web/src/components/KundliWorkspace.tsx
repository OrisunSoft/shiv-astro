'use client';

import { useEffect, useState } from 'react';
import { Sparkles, MapPin, Calendar, Clock, ChevronDown, ChevronRight, AlertCircle, BookOpenCheck, Download } from 'lucide-react';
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
  const isHi = locale === 'hi';

  const [name, setName] = useState(isHi ? 'आरव शर्मा' : 'Aarav Sharma');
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
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F5] text-[#1E2433] text-sm">
        {isHi ? 'सत्र की जांच हो रही है...' : 'Checking session...'}
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#FAF8F5] px-4 py-12">
        <div className="max-w-md w-full bg-pearl border border-[#C88A2E]/40 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-soft">
          <Sparkles className="w-10 h-10 text-[#C88A2E] mx-auto" />
          <h1 className="font-heading text-2xl font-bold text-[#1E2433]">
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
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F5] text-[#1E2433] text-sm">
        {isHi ? 'सत्र की जांच हो रही है...' : 'Checking session...'}
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#FAF8F5] px-4 py-12">
        <div className="max-w-md w-full bg-pearl border border-[#C88A2E]/40 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-soft">
          <Sparkles className="w-10 h-10 text-[#C88A2E] mx-auto" />
          <h1 className="font-heading text-2xl font-bold text-[#1E2433]">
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
    <div className="bg-[#FAF8F5] min-h-screen py-6 sm:py-10 text-[#1E2433]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header & Form */}
        <div className="bg-pearl border border-[#C88A2E]/35 rounded-2xl p-5 sm:p-6 shadow-soft">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5 border-b border-[#C88A2E]/20 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9B6718]">
                <Sparkles className="w-3.5 h-3.5" />
                {isHi ? 'स्विस एफेमेरिस • लाहिड़ी अयनांश' : 'Swiss Ephemeris • Lahiri Ayanamsa'}
              </span>
              <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#1E2433] mt-1">
                {isHi ? 'वैदिक जन्म कुंडली निर्माण' : 'Vedic Janam Kundli Generator'}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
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
            <div className="lg:col-span-3">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {isHi ? 'जातक का नाम' : 'Full Name'}
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C88A2E]/40 bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#C88A2E]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#C88A2E]" />
                {isHi ? 'जन्म तिथि' : 'Date of Birth'}
              </label>
              <input
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#C88A2E]/40 bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#C88A2E]"
              />
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#C88A2E]" />
                {isHi ? 'जन्म समय' : 'Birth Time'}
              </label>
              <input
                type="time"
                step="1"
                disabled={unknownTime}
                value={tob}
                onChange={(e) => setTob(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-[#C88A2E]/40 bg-[#FAF8F5] text-sm disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#C88A2E]"
              />
            </div>

            <div className="lg:col-span-3 relative">
              <label className="block text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#C88A2E]" />
                {isHi ? 'जन्म स्थान (शहर)' : 'Birth City'}
              </label>
              <input
                type="text"
                value={cityQuery}
                onFocus={() => handleCityInput(cityQuery)}
                onChange={(e) => handleCityInput(e.target.value)}
                placeholder={isHi ? 'शहर खोजें...' : 'Search city...'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C88A2E]/40 bg-[#FAF8F5] text-sm focus:outline-none focus:ring-2 focus:ring-[#C88A2E]"
              />
              {showCityDropdown && cityOptions.length > 0 && (
                <div className="absolute z-30 left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-pearl border border-[#C88A2E]/40 rounded-xl shadow-lg">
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
                      <span className="font-semibold text-[#1E2433]">{c.city}</span>{' '}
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
                  className="rounded border-[#C88A2E] text-[#C88A2E] focus:ring-[#C88A2E]"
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
              <div className="bg-pearl border border-[#C88A2E]/30 rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  {isHi ? 'लग्न (Ascendant)' : 'Lagna (Ascendant)'}
                </p>
                <p className="font-heading text-lg sm:text-xl font-bold text-[#1E2433] mt-1">
                  {isHi ? data.lagna.sign_hi : data.lagna.sign_en}
                </p>
                <p className="text-xs text-[#9B6718] mt-0.5">
                  {data.lagna.dms} • {isHi ? `स्वामी: ${data.lagna.lord_hi}` : `Lord: ${data.lagna.lord_en}`}
                </p>
              </div>

              <div className="bg-pearl border border-[#C88A2E]/30 rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  {isHi ? 'चंद्र राशि (Rashi)' : 'Rashi (Moon Sign)'}
                </p>
                <p className="font-heading text-lg sm:text-xl font-bold text-[#1E2433] mt-1">
                  {isHi ? data.moon_summary.sign_hi : data.moon_summary.sign_en}
                </p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {isHi ? `राशि संख्या ${data.moon_summary.sign}` : `Sign #${data.moon_summary.sign}`}
                </p>
              </div>

              <div className="bg-pearl border border-[#C88A2E]/30 rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  {isHi ? 'जन्म नक्षत्र एवं चरण' : 'Janma Nakshatra + Pada'}
                </p>
                <p className="font-heading text-lg sm:text-xl font-bold text-[#1E2433] mt-1">
                  {isHi ? data.moon_summary.nakshatra_hi : data.moon_summary.nakshatra_en}
                </p>
                <p className="text-xs text-[#9B6718] mt-0.5">
                  {isHi ? `चरण ${data.moon_summary.pada}` : `Pada ${data.moon_summary.pada}`}
                </p>
              </div>

              <div className="bg-pearl border border-[#C88A2E]/30 rounded-2xl p-4">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                  {isHi ? 'वर्तमान महादशा / अंतर्दशा' : 'Current Mahadasha / Antardasha'}
                </p>
                <p className="font-heading text-lg sm:text-xl font-bold text-[#1E2433] mt-1">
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
              <div className="lg:col-span-5 bg-pearl border border-[#C88A2E]/35 rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {/* Chart Tabs */}
                  <div className="inline-flex rounded-xl bg-[#FAF8F5] border border-[#C88A2E]/30 p-1 text-xs">
                    {(['d1', 'd9', 'chandra'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setChartTab(tab)}
                        className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                          chartTab === tab ? 'bg-[#1E2433] text-white' : 'text-[#1E2433] hover:bg-white'
                        }`}
                      >
                        {tab === 'd1' ? (isHi ? 'लग्न D1' : 'D1') : tab === 'd9' ? (isHi ? 'नवांश D9' : 'D9') : isHi ? 'चंद्र' : 'Chandra'}
                      </button>
                    ))}
                  </div>

                  {/* North / South Layout Toggle */}
                  <div className="inline-flex rounded-xl bg-[#FAF8F5] border border-[#C88A2E]/30 p-1 text-xs">
                    <button
                      type="button"
                      onClick={() => setLayout('north')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                        layout === 'north' ? 'bg-[#C88A2E] text-white' : 'text-[#1E2433]'
                      }`}
                    >
                      {isHi ? 'उत्तर भारतीय' : 'North'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLayout('south')}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                        layout === 'south' ? 'bg-[#C88A2E] text-white' : 'text-[#1E2433]'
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
                  locale={locale}
                  useD9Degrees={chartTab === 'd9'}
                />
              </div>

              {/* Right Column: Tabbed Details */}
              <div className="lg:col-span-7 bg-pearl border border-[#C88A2E]/35 rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap gap-2 border-b border-[#C88A2E]/25 pb-3 mb-4">
                  <button
                    type="button"
                    onClick={() => setDetailTab('planets')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                      detailTab === 'planets' ? 'bg-[#1E2433] text-white' : 'bg-[#FAF8F5] text-[#1E2433] border border-[#C88A2E]/30'
                    }`}
                  >
                    {isHi ? 'ग्रह स्थिति तालिका' : 'Planets Table'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('dasha')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                      detailTab === 'dasha' ? 'bg-[#1E2433] text-white' : 'bg-[#FAF8F5] text-[#1E2433] border border-[#C88A2E]/30'
                    }`}
                  >
                    {isHi ? 'विंशोत्तरी दशा' : 'Vimshottari Dasha'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab('reading')}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5 ${
                      detailTab === 'reading' ? 'bg-[#1E2433] text-white' : 'bg-[#FAF8F5] text-[#1E2433] border border-[#C88A2E]/30'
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
                        <tr className="border-b border-[#C88A2E]/30 text-slate-600">
                          <th className="py-2.5 pr-3 font-semibold">{isHi ? 'ग्रह' : 'Planet'}</th>
                          <th className="py-2.5 pr-3 font-semibold">{isHi ? 'राशि' : 'Sign'}</th>
                          <th className="py-2.5 pr-3 font-semibold">{isHi ? 'अंश' : 'Degree'}</th>
                          <th className="py-2.5 pr-3 font-semibold">{isHi ? 'नक्षत्र / चरण' : 'Nakshatra / Pada'}</th>
                          <th className="py-2.5 pr-3 font-semibold">{isHi ? 'भाव' : 'House'}</th>
                          <th className="py-2.5 font-semibold">{isHi ? 'अवस्था' : 'Status'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.planets.map((p) => (
                          <tr key={p.id} className="border-b border-slate-100 last:border-0 hover:bg-[#FAF8F5]">
                            <td className="py-2.5 pr-3 font-semibold text-[#1E2433]">
                              {isHi ? p.name_hi : p.name_en}
                            </td>
                            <td className="py-2.5 pr-3">{isHi ? p.sign_hi : p.sign_en}</td>
                            <td className="py-2.5 pr-3 font-mono text-xs">{p.dms}</td>
                            <td className="py-2.5 pr-3">
                              {isHi ? p.nakshatra_hi : p.nakshatra_en}{' '}
                              <span className="text-slate-500">({p.pada})</span>
                            </td>
                            <td className="py-2.5 pr-3 font-semibold">{p.house}</td>
                            <td className="py-2.5">
                              <div className="flex flex-wrap gap-1">
                                {p.is_retrograde && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-bold">
                                    R
                                  </span>
                                )}
                                {p.is_combust && (
                                  <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-bold">
                                    C
                                  </span>
                                )}
                                {p.dignity === 'Exalted' && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                    Ex
                                  </span>
                                )}
                                {p.dignity === 'Debilitated' && (
                                  <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[10px] font-bold">
                                    Db
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {detailTab === 'dasha' && (
                  <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                    {data.vimshottari_dasha.timeline.map((maha) => {
                      const isOpen = expandedMaha === maha.lord_en;
                      if (!authChecked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FAF8F5] text-[#1E2433] text-sm">
        {isHi ? 'सत्र की जांच हो रही है...' : 'Checking session...'}
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-[#FAF8F5] px-4 py-12">
        <div className="max-w-md w-full bg-pearl border border-[#C88A2E]/40 rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-soft">
          <Sparkles className="w-10 h-10 text-[#C88A2E] mx-auto" />
          <h1 className="font-heading text-2xl font-bold text-[#1E2433]">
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
                        <div
                          key={maha.lord_en}
                          className={`rounded-xl border ${
                            maha.is_current ? 'border-[#C88A2E] bg-[#FAF8F5]' : 'border-slate-200 bg-white'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedMaha(isOpen ? null : maha.lord_en)}
                            className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left"
                          >
                            <div className="flex items-center gap-2">
                              {isOpen ? (
                                <ChevronDown className="w-4 h-4 text-[#C88A2E]" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-slate-400" />
                              )}
                              <span className="font-bold text-sm text-[#1E2433]">
                                {isHi ? maha.lord_hi : maha.lord_en}{' '}
                                {isHi ? 'महादशा' : 'Mahadasha'}
                              </span>
                              {maha.is_current && (
                                <span className="px-2 py-0.5 rounded-full bg-[#C88A2E] text-white text-[10px] font-semibold">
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
                                  className="h-full bg-[#C88A2E] rounded-full"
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
                                      ? 'border-[#C88A2E] bg-amber-50 font-semibold text-[#1E2433]'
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

                {detailTab === 'reading' && (
                  <div className="bg-[#FAF8F5] border border-[#C88A2E]/30 rounded-xl p-4 sm:p-5 text-sm leading-relaxed text-[#1E2433] whitespace-pre-line">
                    {data.reading}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
