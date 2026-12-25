'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Award,
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Download,
  Facebook,
  Globe,
  Instagram,
  Languages,
  Mail,
  MapPin,
  Phone,
  Printer,
  RefreshCw,
  Sparkles,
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

function getRowIcon(label: string) {
  const l = label.toLowerCase();
  if (l.includes('position') || l.includes('पद') || l.includes('role')) return Briefcase;
  if (l.includes('exp') || l.includes('अनुभव')) return Award;
  if (l.includes('special') || l.includes('विशेषज्ञता')) return Sparkles;
  if (l.includes('lang') || l.includes('भाषा')) return Languages;
  if (l.includes('contact') || l.includes('mobile') || l.includes('phone') || l.includes('संपर्क') || l.includes('मोबाइल')) return Phone;
  if (l.includes('email') || l.includes('ईमेल')) return Mail;
  if (l.includes('web') || l.includes('वेबसाइट')) return Globe;
  return MapPin;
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
  const emblemSrc = '/pwa-icon-512.png';

  const socialLinks = [
    { name: 'Instagram', url: paymentSettings?.social_instagram || 'https://instagram.com', icon: Instagram, color: 'text-pink-700 bg-pink-50 border-pink-200' },
    { name: 'Facebook', url: paymentSettings?.social_facebook || 'https://facebook.com', icon: Facebook, color: 'text-blue-700 bg-blue-50 border-blue-200' },
    { name: 'X / Twitter', url: paymentSettings?.social_twitter || 'https://x.com/AcharyaRajkumarGaur', icon: Twitter, color: 'text-stone-900 bg-stone-100 border-stone-300' },
    { name: 'YouTube', url: paymentSettings?.social_youtube || 'https://youtube.com', icon: Youtube, color: 'text-red-700 bg-red-50 border-red-200' }
  ];

  const downloadSide = async (side: 'front' | 'back') => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1050;
      canvas.height = 660;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Parchment Card Background + Gold Frame
      ctx.fillStyle = '#FAF4E6';
      ctx.fillRect(0, 0, 1050, 660);
      ctx.strokeStyle = '#C89B3C';
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, 1030, 640);
      ctx.strokeStyle = 'rgba(200,155,60,0.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, 1014, 624);

      if (side === 'front') {
        // Left Sidebar Background & Divider
        ctx.fillStyle = '#F7EFE0';
        ctx.fillRect(19, 19, 315, 578);
        ctx.strokeStyle = 'rgba(200,155,60,0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(334, 19);
        ctx.lineTo(334, 597);
        ctx.stroke();

        // Top-left Emblem
        const emblem = await loadImg(emblemSrc);
        if (emblem) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(176, 106, 70, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(emblem, 106, 36, 140, 140);
          ctx.restore();
          ctx.strokeStyle = '#C89B3C';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(176, 106, 71, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Portrait Frame
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(76, 190, 200, 232);
        if (photoUrl) {
          const photo = await loadImg(assetUrl(photoUrl));
          if (photo) {
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(82, 196, 188, 220, 10);
            ctx.clip();
            ctx.drawImage(photo, 82, 196, 188, 220);
            ctx.restore();
          }
        } else {
          ctx.fillStyle = '#EFE5D1';
          ctx.fillRect(82, 196, 188, 220);
          ctx.fillStyle = '#6B1218';
          ctx.font = 'bold 58px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(name.slice(0, 2).toUpperCase(), 176, 324);
        }
        ctx.strokeStyle = '#C89B3C';
        ctx.lineWidth = 3;
        ctx.strokeRect(76, 190, 200, 232);

        // Gold ID Pill
        ctx.fillStyle = '#C89B3C';
        ctx.beginPath();
        ctx.roundRect(72, 434, 208, 34, 17);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 18px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`ID: ${code}`, 176, 457);

        // Role Check Label
        ctx.fillStyle = '#6B1218';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(`✓ ${roleLabel}`, 176, 488);

        // Bottom-left QR Box
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(126, 498, 100, 82);
        ctx.strokeStyle = '#C89B3C';
        ctx.lineWidth = 2;
        ctx.strokeRect(126, 498, 100, 82);
        if (paymentSettings?.upi_qr_url) {
          const qr = await loadImg(assetUrl(paymentSettings.upi_qr_url));
          if (qr) {
            ctx.drawImage(qr, 140, 502, 72, 64);
          }
        }
        ctx.fillStyle = '#6B1218';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('स्कैन करें | VERIFY', 176, 576);

        // Top-right Maroon Header
        const grad = ctx.createLinearGradient(335, 19, 1031, 19);
        grad.addColorStop(0, '#7F1D1D');
        grad.addColorStop(0.5, '#6B1218');
        grad.addColorStop(1, '#580E13');
        ctx.fillStyle = grad;
        ctx.fillRect(335, 19, 696, 142);
        ctx.fillStyle = '#D4AF37';
        ctx.fillRect(335, 158, 696, 4);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#FDE68A';
        ctx.font = 'bold 42px Georgia, serif';
        ctx.fillText('SHIV ASTRO GROUP', 683, 74);
        ctx.fillStyle = '#FAF4E6';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText('The Astrologer Department of Aryavart', 683, 108);
        ctx.fillStyle = '#FCD34D';
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText('SHIV SHANKAR JYOTISY SANSTHAN (NAGALA BRAHMAN)', 683, 140);

        // Name & Designation Pill
        ctx.fillStyle = '#6B1218';
        ctx.font = 'bold 36px sans-serif';
        ctx.fillText(name, 683, 214);

        ctx.fillStyle = '#7F1D1D';
        ctx.beginPath();
        ctx.roundRect(493, 232, 380, 34, 17);
        ctx.fill();
        ctx.fillStyle = '#FEF3C7';
        ctx.font = 'bold 17px sans-serif';
        ctx.fillText(designation, 683, 255);

        // 2-Column Details Grid
        const gridRows = [
          ...rows.slice(0, 5),
          { label: isHi ? 'वेबसाइट (Website)' : 'Website', value: 'www.myshivastrogruop.in' }
        ].slice(0, 6);

        ctx.textAlign = 'left';
        gridRows.forEach((r, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const x = col === 0 ? 364 : 704;
          const y = 304 + row * 68;
          ctx.fillStyle = '#6B1218';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText(`${r.label}:`, x, y);
          ctx.fillStyle = '#1C1917';
          ctx.font = '15px sans-serif';
          const val = r.value.length > 34 ? `${r.value.slice(0, 32)}...` : r.value;
          ctx.fillText(val, x, y + 22);
          ctx.strokeStyle = 'rgba(200,155,60,0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x, y + 34);
          ctx.lineTo(x + 305, y + 34);
          ctx.stroke();
        });

        // Official Seal (Gold Circle)
        ctx.save();
        ctx.strokeStyle = '#C89B3C';
        ctx.lineWidth = 3;
        ctx.fillStyle = 'rgba(212,175,55,0.16)';
        ctx.beginPath();
        ctx.arc(695, 540, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#92400E';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('SHIV ASTRO GROUP', 695, 516);
        ctx.font = 'bold 26px serif';
        ctx.fillText('ॐ', 695, 549);
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('OFFICIAL SEAL', 695, 570);
        ctx.restore();

        // Authorised Signatory
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#3F3F46';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(855, 535);
        ctx.quadraticCurveTo(885, 505, 910, 530);
        ctx.quadraticCurveTo(935, 545, 965, 520);
        ctx.stroke();
        ctx.fillStyle = '#1C1917';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(isHi ? 'प्राधिकृत हस्ताक्षर' : 'Authorised Signatory', 910, 560);
        ctx.fillStyle = '#57534E';
        ctx.font = '12px sans-serif';
        ctx.fillText(isHi ? 'निदेशक • शिव एस्ट्रो ग्रुप' : 'Director • Shiv Astro Group', 910, 578);
      } else {
        // BACK SIDE
        const grad = ctx.createLinearGradient(19, 19, 1031, 19);
        grad.addColorStop(0, '#7F1D1D');
        grad.addColorStop(1, '#580E13');
        ctx.fillStyle = grad;
        ctx.fillRect(19, 19, 1012, 134);
        ctx.fillStyle = '#D4AF37';
        ctx.fillRect(19, 149, 1012, 4);

        // Transparent Logo on Clean Light Pill in Back Header
        ctx.fillStyle = '#FAF4E6';
        ctx.beginPath();
        ctx.roundRect(36, 28, 290, 114, 12);
        ctx.fill();
        const logo = await loadImg(logoSrc);
        if (logo) {
          ctx.drawImage(logo, 46, 34, 270, 102);
        }

        ctx.textAlign = 'right';
        ctx.fillStyle = '#FDE68A';
        ctx.font = 'bold 20px sans-serif';
        ctx.fillText(isHi ? 'कंपनी विवरण एवं भुगतान स्कैनर' : 'COMPANY INFO & PAYMENT QR', 1005, 76);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 26px monospace';
        ctx.fillText(`ID: ${code}`, 1005, 116);

        if (paymentSettings?.upi_qr_url) {
          const qr = await loadImg(assetUrl(paymentSettings.upi_qr_url));
          if (qr) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(60, 186, 250, 250);
            ctx.strokeStyle = '#C89B3C';
            ctx.lineWidth = 3;
            ctx.strokeRect(60, 186, 250, 250);
            ctx.drawImage(qr, 70, 196, 230, 230);
          }
        }
        ctx.textAlign = 'center';
        ctx.fillStyle = '#6B1218';
        ctx.font = 'bold 17px monospace';
        ctx.fillText(`UPI: ${paymentSettings?.upi_id || 'shivastro@upi'}`, 185, 468);

        ctx.textAlign = 'left';
        ctx.fillStyle = '#6B1218';
        ctx.font = 'bold 28px Georgia, serif';
        ctx.fillText('SHIV ASTRO GROUP', 356, 224);
        ctx.fillStyle = '#92400E';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('The Astrologer Department Of Aryavart', 356, 254);

        ctx.fillStyle = '#1C1917';
        ctx.font = '18px sans-serif';
        ctx.fillText(`Phone: ${paymentSettings?.call_number || '+91 9027120851 / +91 9456017613'}`, 356, 306);
        ctx.fillText(`Email: ${paymentSettings?.email || 'rajkumargaurshastri5@gmail.com'}`, 356, 344);
        ctx.fillText('Website: www.myshivastrogruop.in', 356, 382);
        ctx.fillText('Address: Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122', 356, 420);
        ctx.fillStyle = '#7F1D1D';
        ctx.font = 'bold 17px sans-serif';
        ctx.fillText('Instagram • Facebook • X (Twitter) • YouTube', 356, 468);
      }

      // Bottom Maroon Footer Strip
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(19, 597, 1012, 44);
      ctx.fillStyle = '#FEF3C7';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHIV ASTRO GROUP • ARYAVART • Website: www.myshivastrogruop.in', 525, 625);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `${code}-${side}-id-card.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  const displayRows = [
    ...rows,
    { label: isHi ? 'वेबसाइट (Website)' : 'Website', value: 'www.myshivastrogruop.in' }
  ];

  return (
    <div className="space-y-4 max-w-[820px] mx-auto">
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
          /* FRONT SIDE — Regal Parchment, Maroon & Gold Split Card with QR (Exact 1050:660 Ratio) */
          <div className="relative bg-[#FAF4E6] border-2 border-[#C89B3C] rounded-2xl shadow-[0_18px_45px_-12px_rgba(68,20,20,0.35)] overflow-hidden sm:aspect-[1050/660] flex flex-col justify-between">
            {/* Subtle Mandala Watermark */}
            <svg className="pointer-events-none absolute -top-10 -left-10 w-32 sm:w-44 h-32 sm:h-44 text-[#C89B3C]/10" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="32" stroke="currentColor" strokeWidth="1" />
              <circle cx="50" cy="50" r="18" stroke="currentColor" strokeWidth="1" />
            </svg>
            <svg className="pointer-events-none absolute -bottom-8 -right-8 w-32 sm:w-44 h-32 sm:h-44 text-[#C89B3C]/10" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="1" />
            </svg>

            <div className="grid grid-cols-12 flex-1">
              {/* LEFT SIDEBAR: Emblem + Photo + Gold ID Pill + QR Code */}
              <div className="col-span-4 bg-[#F7EFE0]/90 border-r border-[#C89B3C]/45 p-2 sm:p-3.5 flex flex-col items-center justify-between gap-1 sm:gap-1.5 text-center">
                {/* Circular Emblem */}
                <div className="relative w-11 h-11 sm:w-16 sm:h-16 rounded-full overflow-hidden border-2 border-[#C89B3C] shadow-md bg-white shrink-0">
                  <Image src={emblemSrc} alt="Shiv Astro Group" fill className="object-cover" />
                </div>

                {/* Portrait Photo */}
                <div className="relative w-14 h-18 sm:w-24 sm:h-28 rounded-lg sm:rounded-xl overflow-hidden border-2 border-[#C89B3C] bg-white p-0.5 shadow-md shrink-0">
                  <div className="relative w-full h-full rounded-md sm:rounded-lg overflow-hidden bg-[#EFE5D1] flex items-center justify-center">
                    {photoUrl ? (
                      <img src={assetUrl(photoUrl)} alt={name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-heading text-lg sm:text-3xl font-bold text-[#6B1218]">{name.slice(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                </div>

                {/* Gold ID Pill & Role */}
                <div className="space-y-1 w-full flex flex-col items-center">
                  <span className="inline-block px-2 sm:px-3.5 py-0.5 sm:py-1 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B4821E] text-white font-mono text-[8px] sm:text-xs font-bold shadow-sm max-w-full truncate">
                    ID: {code}
                  </span>
                  <p className="inline-flex items-center justify-center gap-0.5 sm:gap-1 text-[7px] sm:text-[10px] font-bold text-[#6B1218] leading-tight">
                    <CheckCircle2 className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#7F1D1D] shrink-0" />
                    <span className="line-clamp-2">{roleLabel}</span>
                  </p>
                </div>

                {/* Admin Uploaded QR Code */}
                <div className="bg-white border border-[#C89B3C] rounded-md sm:rounded-lg p-1 shadow-sm inline-flex flex-col items-center">
                  {paymentSettings?.upi_qr_url ? (
                    <img
                      src={assetUrl(paymentSettings.upi_qr_url)}
                      alt="Verify QR"
                      className="w-10 h-10 sm:w-16 sm:h-16 object-contain"
                    />
                  ) : (
                    <div className="w-10 h-10 sm:w-16 sm:h-16 flex items-center justify-center text-[8px] text-navy/50">QR</div>
                  )}
                  <span className="text-[6.5px] sm:text-[9px] font-bold text-[#6B1218] tracking-wide mt-0.5">
                    स्कैन करें | VERIFY
                  </span>
                </div>
              </div>

              {/* RIGHT MAIN CONTENT */}
              <div className="col-span-8 flex flex-col justify-between min-w-0">
                {/* Maroon Top Header */}
                <div className="bg-gradient-to-r from-[#7F1D1D] via-[#6B1218] to-[#580E13] px-2.5 sm:px-5 py-2 sm:py-3 text-center border-b-2 border-[#D4AF37]">
                  <h2 className="font-heading text-sm sm:text-2xl md:text-3xl font-bold tracking-wide text-[#FDE68A] leading-tight">
                    SHIV ASTRO GROUP
                  </h2>
                  <p className="text-[8.5px] sm:text-xs font-semibold text-[#FAF4E6] mt-0.5">
                    The Astrologer Department of Aryavart
                  </p>
                  <p className="text-[7px] sm:text-[10px] font-bold tracking-wider text-[#FCD34D] uppercase mt-0.5 pt-0.5 border-t border-[#D4AF37]/30 truncate">
                    SHIV SHANKAR JYOTISY SANSTHAN (NAGALA BRAHMAN)
                  </p>
                </div>

                {/* Person Name & Designation Pill */}
                <div className="px-2.5 sm:px-5 pt-2 sm:pt-3 pb-1.5 sm:pb-2 text-center space-y-1">
                  <h3 className="font-heading text-base sm:text-2xl font-bold text-[#6B1218] leading-tight truncate">
                    {name}
                  </h3>
                  <span className="inline-block px-2.5 sm:px-4 py-0.5 sm:py-1 rounded-full bg-[#7F1D1D] text-[#FEF3C7] text-[8.5px] sm:text-xs font-bold shadow-sm max-w-full truncate">
                    {designation}
                  </span>
                </div>

                {/* 2-Column Details Grid */}
                <div className="px-2.5 sm:px-5 py-1 grid grid-cols-2 gap-x-2 sm:gap-x-4 gap-y-1 sm:gap-y-2 text-left">
                  {displayRows.map((r) => {
                    const Icon = getRowIcon(r.label);
                    return (
                      <div key={r.label} className="pb-1 sm:pb-1.5 border-b border-[#C89B3C]/30 flex items-start gap-1 sm:gap-1.5 min-w-0">
                        <Icon className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-[#7F1D1D] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-[7.5px] sm:text-[10px] font-bold text-[#6B1218] truncate">{r.label}:</p>
                          <p className="text-[8px] sm:text-[11px] font-medium text-[#1C1917] break-words leading-tight">{r.value}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Official Seal & Authorised Signatory */}
                <div className="px-2.5 sm:px-5 py-1.5 sm:py-2.5 flex items-center justify-end gap-3 sm:gap-5">
                  {/* Golden Official Seal */}
                  <div className="w-10 h-10 sm:w-14 sm:h-14 rounded-full border-2 border-[#C89B3C] bg-[#D4AF37]/15 flex flex-col items-center justify-center text-[#92400E] shadow-sm shrink-0">
                    <span className="text-[4.5px] sm:text-[5.5px] font-bold tracking-wider">SHIV ASTRO</span>
                    <span className="text-xs sm:text-base font-bold leading-none my-0.5">ॐ</span>
                    <span className="text-[4.5px] sm:text-[5.5px] font-bold tracking-wider">SEAL</span>
                  </div>

                  {/* Signatory */}
                  <div className="text-center">
                    <svg className="w-14 sm:w-20 h-4 sm:h-6 mx-auto text-[#1C1917]" viewBox="0 0 120 36" fill="none">
                      <path d="M12 26 C26 8, 38 30, 54 16 C64 8, 72 28, 90 14 C98 8, 106 18, 112 12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                    </svg>
                    <p className="text-[7.5px] sm:text-[10px] font-bold text-[#1C1917] border-t border-[#C89B3C]/50 pt-0.5">
                      {isHi ? 'प्राधिकृत हस्ताक्षर' : 'Authorised Signatory'}
                    </p>
                    <p className="text-[6.5px] sm:text-[8.5px] text-[#57534E]">
                      {isHi ? 'निदेशक • शिव एस्ट्रो ग्रुप' : 'Director • Shiv Astro Group'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Maroon Strip */}
            <div className="bg-[#7F1D1D] px-2.5 sm:px-5 py-1.5 flex items-center justify-between gap-2 text-[8px] sm:text-[11px] text-[#FEF3C7] border-t border-[#D4AF37]/50">
              <span className="font-semibold truncate">SHIV ASTRO GROUP • ARYAVART • www.myshivastrogruop.in</span>
              <span className="font-bold text-[#FDE68A] shrink-0">{isHi ? 'पीछे देखने के लिए टैप करें ↔' : 'Tap for Back ↔'}</span>
            </div>
          </div>
        ) : (
          /* BACK SIDE — Transparent Logo, Payment QR, Company Info & Social Media (Exact 1050:660 Ratio) */
          <div className="bg-[#FAF4E6] border-2 border-[#C89B3C] rounded-2xl shadow-[0_18px_45px_-12px_rgba(68,20,20,0.35)] overflow-hidden sm:aspect-[1050/660] flex flex-col justify-between">
            <div className="bg-gradient-to-r from-[#7F1D1D] via-[#6B1218] to-[#580E13] px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 border-b-2 border-[#D4AF37]">
              <div className="bg-[#FAF4E6] rounded-lg sm:rounded-xl px-2 py-0.5 sm:py-1 inline-flex items-center shadow-sm">
                <Image src={logoSrc} alt="Shiv Astro Group" width={420} height={192} className="h-9 sm:h-14 w-auto object-contain" />
              </div>
              <div className="text-right min-w-0">
                <span className="text-[8px] sm:text-xs font-bold uppercase tracking-wider text-[#FDE68A] block">
                  {isHi ? 'कंपनी विवरण एवं भुगतान स्कैनर' : 'COMPANY INFO & PAYMENT QR'}
                </span>
                <p className="font-mono text-[10px] sm:text-sm font-bold text-white mt-0.5">ID: {code}</p>
              </div>
            </div>

            <div className="p-3 sm:p-6 grid grid-cols-12 gap-3 sm:gap-5 items-center text-left flex-1">
              {/* Payment QR */}
              <div className="col-span-5 flex flex-col items-center gap-1.5 sm:gap-2">
                <div className="relative w-24 h-24 sm:w-40 sm:h-40 rounded-xl overflow-hidden border-2 border-[#C89B3C] bg-white p-1 sm:p-1.5 shadow-md flex items-center justify-center">
                  {paymentSettings?.upi_qr_url ? (
                    <img src={assetUrl(paymentSettings.upi_qr_url)} alt="Payment QR" className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[9px] text-navy/50 text-center p-1">
                      {isHi ? 'QR सेट नहीं है' : 'QR not set'}
                    </div>
                  )}
                </div>
                <p className="font-mono text-[8px] sm:text-xs font-bold text-[#6B1218] bg-[#F2EDE6] px-2 sm:px-3 py-1 rounded-lg border border-[#C89B3C]/40 max-w-full truncate">
                  UPI: {paymentSettings?.upi_id || 'shivastro@upi'}
                </p>
              </div>

              {/* Company Details & Social Links */}
              <div className="col-span-7 space-y-1.5 sm:space-y-2 text-left text-[9px] sm:text-xs text-[#1C1917] min-w-0">
                <div>
                  <h3 className="font-heading text-sm sm:text-xl font-bold text-[#6B1218]">SHIV ASTRO GROUP</h3>
                  <p className="text-[8px] sm:text-[11px] font-bold text-[#92400E]">The Astrologer Department Of Aryavart</p>
                </div>
                <p className="flex items-start gap-1.5">
                  <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#7F1D1D] shrink-0 mt-0.5" />
                  <span className="leading-tight">
                    {paymentSettings?.address ||
                      'Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122 (Uttar Pradesh)'}
                  </span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#7F1D1D] shrink-0" />
                  <span className="truncate">{paymentSettings?.call_number || '+91 9027120851 / +91 9456017613'}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#7F1D1D] shrink-0" />
                  <span className="break-all">{paymentSettings?.email || 'rajkumargaurshastri5@gmail.com'}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#7F1D1D] shrink-0" />
                  <span>www.myshivastrogruop.in</span>
                </p>

                <div className="pt-1.5 border-t border-[#C89B3C]/30 flex flex-wrap items-center gap-1 sm:gap-1.5" onClick={(e) => e.stopPropagation()}>
                  {socialLinks.map((soc) => {
                    const Icon = soc.icon;
                    return (
                      <a
                        key={soc.name}
                        href={soc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full border text-[8px] sm:text-[10px] font-semibold ${soc.color}`}
                      >
                        <Icon className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span>{soc.name}</span>
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-[#7F1D1D] px-3 sm:px-6 py-1.5 flex items-center justify-between gap-2 text-[8px] sm:text-[11px] text-[#FEF3C7] border-t border-[#D4AF37]/50">
              <span className="font-semibold">SHIV ASTRO GROUP • ARYAVART</span>
              <span className="font-bold text-[#FDE68A]">{isHi ? 'आगे देखने के लिए टैप करें ↔' : 'Tap for Front ↔'}</span>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center gap-2.5 print:hidden">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="px-4 py-2 rounded-full border border-[#1C1917]/25 bg-pearl text-xs font-semibold text-navy inline-flex items-center gap-1.5 hover:bg-sand"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{flipped ? (isHi ? 'आगे का हिस्सा देखें' : 'Show Front Side') : isHi ? 'पीछे का हिस्सा देखें' : 'Show Back Side'}</span>
        </button>
        <button
          type="button"
          disabled={downloading}
          onClick={() => downloadSide('front')}
          className="gold-btn px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isHi ? 'फ्रंट डाउनलोड (PNG)' : 'Download Front (PNG)'}</span>
        </button>
        <button
          type="button"
          disabled={downloading}
          onClick={() => downloadSide('back')}
          className="px-4 py-2 rounded-full bg-navy text-pearl text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isHi ? 'बैक डाउनलोड (PNG)' : 'Download Back (PNG)'}</span>
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2 rounded-full border border-navy/20 bg-ivory text-xs font-semibold text-navy inline-flex items-center gap-1.5 hover:bg-sand"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>{isHi ? 'प्रिंट' : 'Print'}</span>
        </button>
      </div>

      {/* Official Certificate Section */}
      <div className="bg-pearl border border-gold/40 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-sm font-bold text-navy">
            <Award className="w-4 h-4 text-[#991B1B]" />
            <span>{isHi ? 'आधिकारिक प्रमाणपत्र (Official Certificate)' : 'Official Certificate'}</span>
          </div>
          {certificateUrl && (
            <a
              href={assetUrl(certificateUrl)}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="gold-btn px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isHi ? 'प्रमाणपत्र डाउनलोड' : 'Download Certificate'}</span>
            </a>
          )}
        </div>
        {certificateUrl ? (
          certificateUrl.toLowerCase().endsWith('.pdf') ? (
            <div className="p-4 rounded-xl bg-ivory border border-gold/30 flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold text-navy">{isHi ? 'प्रमाणपत्र PDF उपलब्ध है' : 'Official Certificate PDF Available'}</span>
              <a href={assetUrl(certificateUrl)} target="_blank" rel="noopener noreferrer" className="text-royal font-bold underline">
                {isHi ? 'PDF खोलें' : 'Open PDF'}
              </a>
            </div>
          ) : (
            <div className="relative w-full max-w-lg rounded-xl overflow-hidden border border-gold/35 bg-white">
              <img src={assetUrl(certificateUrl)} alt="Official Certificate" className="w-full h-auto object-contain" />
            </div>
          )
        ) : (
          <p className="text-xs text-navy/65">
            {isHi ? 'एडमिन द्वारा अभी प्रमाणपत्र अपलोड नहीं किया गया है।' : 'Certificate not uploaded by Admin yet.'}
          </p>
        )}
      </div>
    </div>
  );
}
