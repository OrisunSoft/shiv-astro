'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Award,
  BadgeCheck,
  Download,
  Facebook,
  Globe,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Printer,
  RefreshCw,
  Twitter,
  Youtube
} from 'lucide-react';
import { assetUrl } from '@/lib/api';

export interface IdCardProps {
  lang: 'en' | 'hi';
  roleLabel: string;
  code: string;
  name: string;
  designation: string;
  photoUrl?: string | null;
  certificateUrl?: string | null;
  rows: Array<{ label: string; value: string }>;
  paymentSettings?: {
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

export function DigitalIdCard({
  lang,
  roleLabel,
  code,
  name,
  designation,
  photoUrl,
  certificateUrl,
  rows,
  paymentSettings
}: IdCardProps) {
  const isHi = lang === 'hi';
  const [flipped, setFlipped] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const logoSrc = isHi ? '/assets/logo-hi.png' : '/assets/logo-en.png';

  const socialLinks = [
    {
      name: 'Instagram',
      href: paymentSettings?.social_instagram || 'https://instagram.com',
      icon: Instagram
    },
    {
      name: 'Facebook',
      href: paymentSettings?.social_facebook || 'https://facebook.com',
      icon: Facebook
    },
    {
      name: 'Twitter / X',
      href: paymentSettings?.social_twitter || 'https://x.com/AcharyaRajkumarGaur',
      icon: Twitter
    },
    {
      name: 'YouTube',
      href: paymentSettings?.social_youtube || 'https://youtube.com',
      icon: Youtube
    }
  ];

  const downloadSide = async (side: 'front' | 'back') => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1000;
      canvas.height = 630;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#FBF9F6';
      ctx.fillRect(0, 0, 1000, 630);
      ctx.strokeStyle = '#141413';
      ctx.lineWidth = 8;
      ctx.strokeRect(16, 16, 968, 598);

      // Header (Clean Parchment with Obsidian & Deep Sindoor accent — zero box behind logo)
      ctx.fillStyle = '#FBF9F6';
      ctx.fillRect(20, 20, 960, 142);
      ctx.fillStyle = '#141413';
      ctx.fillRect(20, 158, 960, 4);
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(20, 162, 960, 5);

      const logo = await loadImg(logoSrc);
      if (logo) {
        ctx.drawImage(logo, 36, 28, 296, 128);
      }

      ctx.fillStyle = '#991B1B';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(side === 'front' ? roleLabel : isHi ? 'कंपनी एवं भुगतान विवरण' : 'COMPANY & PAYMENT DETAILS', 950, 74);
      ctx.fillStyle = '#141413';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`ID: ${code}`, 950, 116);

      if (side === 'front') {
        if (photoUrl) {
          const photo = await loadImg(assetUrl(photoUrl));
          if (photo) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(52, 178, 224, 268, 14);
            ctx.clip();
            ctx.drawImage(photo, 52, 178, 224, 268);
            ctx.restore();
          }
        } else {
          ctx.fillStyle = '#F2EDE6';
          ctx.fillRect(52, 178, 224, 268);
          ctx.fillStyle = '#141413';
          ctx.font = 'bold 64px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(name.slice(0, 2).toUpperCase(), 164, 330);
        }
        ctx.strokeStyle = '#991B1B';
        ctx.lineWidth = 3;
        ctx.strokeRect(52, 178, 224, 268);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#141413';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText(name, 312, 218);

        ctx.fillStyle = '#991B1B';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(designation, 312, 256);

        ctx.fillStyle = '#44403C';
        ctx.font = '19px sans-serif';
        rows.slice(0, 5).forEach((r, i) => {
          ctx.fillStyle = '#141413';
          ctx.font = 'bold 18px sans-serif';
          ctx.fillText(`${r.label}:`, 312, 306 + i * 36);
          ctx.fillStyle = '#44403C';
          ctx.font = '18px sans-serif';
          ctx.fillText(r.value, 455, 306 + i * 36);
        });
      } else {
        if (paymentSettings?.upi_qr_url) {
          const qr = await loadImg(assetUrl(paymentSettings.upi_qr_url));
          if (qr) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(52, 178, 240, 240);
            ctx.strokeStyle = '#141413';
            ctx.lineWidth = 2;
            ctx.strokeRect(52, 178, 240, 240);
            ctx.drawImage(qr, 62, 188, 220, 220);
          }
        }
        ctx.textAlign = 'center';
        ctx.fillStyle = '#141413';
        ctx.font = 'bold 17px monospace';
        ctx.fillText(`UPI: ${paymentSettings?.upi_id || 'shivastro@upi'}`, 172, 448);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#141413';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText('Shiv Astro Group', 336, 214);
        ctx.fillStyle = '#991B1B';
        ctx.font = 'bold 17px sans-serif';
        ctx.fillText('The Astrologer Department Of Aryavart', 336, 244);

        ctx.fillStyle = '#44403C';
        ctx.font = '18px sans-serif';
        ctx.fillText(`Phone: ${paymentSettings?.call_number || '+91 9027120851 / +91 9456017613'}`, 336, 294);
        ctx.fillText(`Email: ${paymentSettings?.email || 'rajkumargaurshastri5@gmail.com'}`, 336, 330);
        ctx.fillText('Web: www.myshivastrogruop.in', 336, 366);
        ctx.fillText('Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122', 336, 402);
        ctx.fillStyle = '#991B1B';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('Instagram • Facebook • X (Twitter) • YouTube', 336, 448);
      }

      ctx.fillStyle = '#141413';
      ctx.fillRect(20, 526, 960, 84);
      ctx.fillStyle = '#FCA5A5';
      ctx.font = 'bold 19px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Shiv Astro Group • The Astrologer Department Of Aryavart', 500, 562);
      ctx.fillStyle = '#FBF9F6';
      ctx.font = '16px sans-serif';
      ctx.fillText('www.myshivastrogruop.in  |  Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122 (UP)', 500, 592);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${code}-ID-${side}.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  const isCertPdf = Boolean(certificateUrl && certificateUrl.toLowerCase().includes('.pdf'));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-navy">
            {isHi ? 'आधिकारिक पहचान पत्र (2-तरफा ID Card)' : 'Official 2-Sided Digital ID Card'}
          </h2>
          <p className="text-xs text-navy/65">
            {isHi ? 'पीछे का भाग (QR व सोशल मीडिया) देखने के लिए कार्ड पर टैप करें' : 'Tap anywhere on the card to flip between Front & Back'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="px-3.5 py-2 rounded-full border border-navy/25 bg-pearl text-navy text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-sand"
          >
            <RefreshCw className="w-3.5 h-3.5 text-royal" />
            {flipped ? (isHi ? 'आगे का भाग' : 'Show Front') : isHi ? 'पीछे का भाग' : 'Flip to Back'}
          </button>
          <button
            type="button"
            onClick={() => void downloadSide(flipped ? 'back' : 'front')}
            disabled={downloading}
            className="gold-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading
              ? isHi
                ? 'बन रहा है...'
                : 'Saving...'
              : flipped
              ? isHi
                ? 'बैक डाउनलोड'
                : 'Download Back'
              : isHi
              ? 'फ्रंट डाउनलोड'
              : 'Download Front'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-navy text-white text-xs font-semibold"
          >
            <Printer className="w-3.5 h-3.5" />
            {isHi ? 'प्रिंट' : 'Print'}
          </button>
        </div>
      </div>

      {/* 2-Sided Interactive Flip Card */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        className="cursor-pointer select-none focus:outline-none"
        aria-label={isHi ? 'आईडी कार्ड पलटें' : 'Flip ID Card'}
      >
        {!flipped ? (
          /* FRONT SIDE — Professional Left-Aligned Layout */
          <div className="bg-[#FBF9F6] border-2 border-navy rounded-2xl shadow-soft-lg overflow-hidden">
            <div className="px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b-4 border-[#991B1B]">
              <Image src={logoSrc} alt="Shiv Astro Group" width={480} height={205} className="h-24 sm:h-28 w-auto object-contain shrink-0 self-start" />
              <div className="text-left sm:text-right min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-bold text-[#991B1B] uppercase tracking-wider">
                  <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>{roleLabel}</span>
                </span>
                <p className="font-mono text-sm sm:text-base font-bold text-[#141413] mt-0.5">ID: {code}</p>
              </div>
            </div>

            <div className="p-4 sm:p-6 flex flex-row items-start gap-4 sm:gap-6 text-left">
              <div className="relative w-24 h-28 sm:w-32 sm:h-36 rounded-xl overflow-hidden border-2 border-[#991B1B]/70 shadow-md shrink-0 bg-pearl flex items-center justify-center">
                {photoUrl ? (
                  <img src={assetUrl(photoUrl)} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-heading text-2xl sm:text-3xl font-bold text-navy">{name.slice(0, 2).toUpperCase()}</span>
                )}
              </div>

              <div className="flex-1 min-w-0 text-left space-y-1.5">
                <div>
                  <h3 className="font-heading text-lg sm:text-2xl font-bold text-navy leading-tight break-words">{name}</h3>
                  <p className="text-xs sm:text-sm font-bold text-royal mt-0.5">{designation}</p>
                </div>
                <div className="pt-2 border-t border-navy/10 grid grid-cols-1 gap-1.5 text-xs text-navy/85">
                  <div className="flex items-start gap-2 text-left">
                    <span className="font-semibold text-navy shrink-0 min-w-[76px] sm:min-w-[92px]">
                      {isHi ? 'नाम' : 'Name'}:
                    </span>
                    <span className="font-bold text-navy break-words min-w-0">{name}</span>
                  </div>
                  <div className="flex items-start gap-2 text-left">
                    <span className="font-semibold text-navy shrink-0 min-w-[76px] sm:min-w-[92px]">
                      {isHi ? 'पद (Position)' : 'Position'}:
                    </span>
                    <span className="font-semibold text-royal break-words min-w-0">{designation}</span>
                  </div>
                  {rows.map((r) => (
                    <div key={r.label} className="flex items-start gap-2 text-left">
                      <span className="font-semibold text-navy shrink-0 min-w-[76px] sm:min-w-[92px]">{r.label}:</span>
                      <span className="text-navy/80 break-words min-w-0">{r.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[#141413] px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#FBF9F6] border-t border-white/10">
              <span className="font-semibold text-[#FCA5A5]">Shiv Astro Group • Aryavart</span>
              <span className="text-white/75">{isHi ? 'पीछे देखने के लिए टैप करें ↔' : 'Tap card for Back Side ↔'}</span>
            </div>
          </div>
        ) : (
          /* BACK SIDE — Payment QR, Company Info & Social Media */
          <div className="bg-[#FBF9F6] border-2 border-navy rounded-2xl shadow-soft-lg overflow-hidden">
            <div className="bg-[#141413] px-4 sm:px-6 py-3 flex items-center justify-between gap-3 border-b-4 border-[#991B1B]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FCA5A5]">
                {isHi ? 'कंपनी विवरण एवं भुगतान स्कैनर' : 'COMPANY INFO & PAYMENT QR'}
              </span>
              <span className="font-mono text-xs font-bold text-white">ID: {code}</span>
            </div>

            <div className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center text-left">
              {/* Payment QR */}
              <div className="sm:col-span-5 flex flex-col items-center sm:items-start gap-2">
                <div className="relative w-36 h-36 sm:w-40 sm:h-40 rounded-xl overflow-hidden border-2 border-navy/20 bg-white p-1.5 shadow-sm flex items-center justify-center">
                  {paymentSettings?.upi_qr_url ? (
                    <img src={assetUrl(paymentSettings.upi_qr_url)} alt="Payment QR" className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-navy/50 text-center p-2">
                      {isHi ? 'एडमिन द्वारा QR सेट नहीं है' : 'QR not set in Admin'}
                    </div>
                  )}
                </div>
                <p className="font-mono text-xs font-bold text-navy bg-sand px-3 py-1.5 rounded-lg border border-navy/15">
                  UPI: {paymentSettings?.upi_id || 'shivastro@upi'}
                </p>
              </div>

              {/* Company Details & Social Links */}
              <div className="sm:col-span-7 space-y-2.5 text-left text-xs text-navy/85">
                <div>
                  <h3 className="font-heading text-lg font-bold text-navy">Shiv Astro Group</h3>
                  <p className="text-[11px] font-bold text-royal">The Astrologer Department Of Aryavart</p>
                </div>
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-royal shrink-0 mt-0.5" />
                  <span>
                    {paymentSettings?.address ||
                      'Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122 (Uttar Pradesh)'}
                  </span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-royal shrink-0" />
                  <span>{paymentSettings?.call_number || '+91 9027120851 / +91 9456017613'}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-royal shrink-0" />
                  <span className="break-all">{paymentSettings?.email || 'rajkumargaurshastri5@gmail.com'}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-royal shrink-0" />
                  <span>www.myshivastrogruop.in</span>
                </p>

                <div className="pt-2 border-t border-navy/10 flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  {socialLinks.map((soc) => {
                    const Icon = soc.icon;
                    return (
                      <a
                        key={soc.name}
                        href={soc.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-pearl border border-navy/15 text-[11px] font-semibold text-navy hover:border-royal hover:text-royal"
                        title={soc.name}
                      >
                        <Icon className="w-3.5 h-3.5 text-royal" />
                        <span>{soc.name}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-[#141413] px-4 sm:px-6 py-2.5 flex items-center justify-between text-[11px] text-[#FBF9F6]">
              <span className="text-[#FCA5A5] font-semibold">www.myshivastrogruop.in</span>
              <span className="text-white/75">{isHi ? 'आगे देखने के लिए टैप करें ↔' : 'Tap card for Front Side ↔'}</span>
            </div>
          </div>
        )}
      </div>

      {/* Official Certificate Section (Uploaded by Admin) */}
      <div className="bg-pearl border border-navy/15 rounded-2xl p-5 space-y-3 shadow-soft print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-heading text-lg font-bold text-navy flex items-center gap-2">
            <Award className="w-5 h-5 text-royal" />
            {isHi ? 'आधिकारिक प्रमाणपत्र (Certificate)' : 'Official Authorization Certificate'}
          </h3>
          {certificateUrl && (
            <a
              href={assetUrl(certificateUrl)}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="gold-btn px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              {isHi ? 'प्रमाणपत्र डाउनलोड करें' : 'Download Certificate'}
            </a>
          )}
        </div>

        {certificateUrl ? (
          isCertPdf ? (
            <div className="p-4 rounded-xl bg-sand border border-navy/15 flex items-center justify-between gap-3">
              <span className="text-xs sm:text-sm font-medium text-navy">
                {isHi ? 'आपका आधिकारिक प्रमाणपत्र (PDF) उपलब्ध है।' : 'Your official authorization certificate (PDF) is ready.'}
              </span>
              <a
                href={assetUrl(certificateUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold shrink-0"
              >
                {isHi ? 'PDF खोलें' : 'Open PDF'}
              </a>
            </div>
          ) : (
            <div className="relative w-full max-w-md aspect-[4/3] rounded-xl overflow-hidden border border-navy/15 bg-ivory flex items-center justify-center">
              <img src={assetUrl(certificateUrl)} alt="Certificate" className="w-full h-full object-contain p-2" />
            </div>
          )
        ) : (
          <p className="text-xs sm:text-sm text-navy/65">
            {isHi
              ? 'एडमिन द्वारा आपका प्रमाणपत्र अपलोड किए जाने पर यहाँ दिखाई देगा।'
              : 'Your official certificate will appear here once uploaded by Admin.'}
          </p>
        )}
      </div>
    </div>
  );
}
