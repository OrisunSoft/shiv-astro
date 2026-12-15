'use client';

import { jsPDF } from 'jspdf';
import { KundliHouse, KundliPlanet, KundliResponse } from '@/lib/types';

async function fetchLogoDataUrl(src: string): Promise<{ dataUrl: string; width: number; height: number } | null> {
  try {
    const res = await fetch(src);
    if (!res.ok) return null;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || ''));
      reader.readAsDataURL(blob);
    });
    if (!dataUrl) return null;
    const dims = await new Promise<{ width: number; height: number }>((resolve) => {
      const img = new window.Image();
      img.onload = () => resolve({ width: img.width || 1199, height: img.height || 291 });
      img.onerror = () => resolve({ width: 1199, height: 291 });
      img.src = dataUrl;
    });
    return { dataUrl, ...dims };
  } catch {
    return null;
  }
}

function drawWatermark(
  doc: jsPDF,
  logo: { dataUrl: string; width: number; height: number } | null
) {
  if (!logo) return;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const wmW = 125;
  const wmH = wmW * (logo.height / logo.width);
  const x = (pageW - wmW) / 2;
  const y = (pageH - wmH) / 2;
  try {
    const GState = (doc as unknown as { GState?: new (opts: { opacity: number }) => unknown }).GState;
    if (GState && typeof (doc as unknown as { saveGraphicsState?: () => void }).saveGraphicsState === 'function') {
      (doc as unknown as { saveGraphicsState: () => void }).saveGraphicsState();
      (doc as unknown as { setGState: (gs: unknown) => void }).setGState(new GState({ opacity: 0.035 }));
      doc.addImage(logo.dataUrl, 'PNG', x, y, wmW, wmH);
      (doc as unknown as { restoreGraphicsState: () => void }).restoreGraphicsState();
    }
  } catch {
    // skip if GState unsupported so text stays clean
  }
}

function drawNorthChartPdf(
  doc: jsPDF,
  title: string,
  houses: KundliHouse[],
  planets: KundliPlanet[],
  x: number,
  y: number,
  size: number
) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 26, 90);
  doc.text(title, x + size / 2, y - 2.5, { align: 'center' });

  doc.setDrawColor(234, 88, 12);
  doc.setLineWidth(0.55);
  doc.rect(x, y, size, size);
  doc.line(x, y, x + size, y + size);
  doc.line(x + size, y, x, y + size);
  doc.line(x + size / 2, y, x + size, y + size / 2);
  doc.line(x + size, y + size / 2, x + size / 2, y + size);
  doc.line(x + size / 2, y + size, x, y + size / 2);
  doc.line(x, y + size / 2, x + size / 2, y);

  const centers: Record<number, { r: [number, number]; p: [number, number] }> = {
    1: { r: [0.5, 0.43], p: [0.5, 0.24] },
    2: { r: [0.25, 0.19], p: [0.25, 0.09] },
    3: { r: [0.18, 0.25], p: [0.08, 0.25] },
    4: { r: [0.43, 0.5], p: [0.24, 0.5] },
    5: { r: [0.18, 0.75], p: [0.08, 0.75] },
    6: { r: [0.25, 0.81], p: [0.25, 0.92] },
    7: { r: [0.5, 0.57], p: [0.5, 0.76] },
    8: { r: [0.75, 0.81], p: [0.75, 0.92] },
    9: { r: [0.82, 0.75], p: [0.92, 0.75] },
    10: { r: [0.57, 0.5], p: [0.76, 0.5] },
    11: { r: [0.82, 0.25], p: [0.92, 0.25] },
    12: { r: [0.75, 0.19], p: [0.75, 0.09] }
  };

  for (let hNum = 1; hNum <= 12; hNum++) {
    const h = houses.find((item) => item.house === hNum);
    const pos = centers[hNum];
    if (!h || !pos) continue;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(155, 103, 24);
    doc.text(String(h.sign), x + pos.r[0] * size, y + pos.r[1] * size, { align: 'center' });

    const tokens = h.planets.map((id) => {
      const p = planets.find((pl) => pl.id === id);
      if (!p) return id.slice(0, 2);
      const deg = String(Math.floor(p.degree_in_sign)).padStart(2, '0');
      return p.is_retrograde && p.id !== 'Rahu' && p.id !== 'Ketu' ? `${p.abbr_en}${deg}(R)` : `${p.abbr_en}${deg}`;
    });

    if (tokens.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(tokens.length > 3 ? 6.2 : 7.2);
      doc.setTextColor(30, 36, 51);
      const lines = [tokens.slice(0, 2).join(' '), tokens.slice(2, 4).join(' '), tokens.slice(4).join(' ')].filter(Boolean);
      const baseY = y + pos.p[1] * size - ((lines.length - 1) * 3) / 2;
      lines.forEach((ln, idx) => {
        doc.text(ln, x + pos.p[0] * size, baseY + idx * 3.4, { align: 'center' });
      });
    }
  }
}

const SOUTH_CELLS: Record<number, { col: number; row: number }> = {
  12: { col: 0, row: 0 },
  1: { col: 1, row: 0 },
  2: { col: 2, row: 0 },
  3: { col: 3, row: 0 },
  4: { col: 3, row: 1 },
  5: { col: 3, row: 2 },
  6: { col: 3, row: 3 },
  7: { col: 2, row: 3 },
  8: { col: 1, row: 3 },
  9: { col: 0, row: 3 },
  10: { col: 0, row: 2 },
  11: { col: 0, row: 1 }
};

function drawSouthChartPdf(
  doc: jsPDF,
  title: string,
  centerLabel: string,
  lagnaSign: number,
  houses: KundliHouse[],
  planets: KundliPlanet[],
  x: number,
  y: number,
  size: number
) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 26, 90);
  doc.text(title, x + size / 2, y - 2.5, { align: 'center' });

  const cell = size / 4;
  doc.setDrawColor(234, 88, 12);
  doc.setLineWidth(0.55);
  doc.rect(x, y, size, size);
  doc.rect(x + cell, y + cell, cell * 2, cell * 2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 26, 90);
  doc.text(centerLabel, x + size / 2, y + size / 2 - 1, { align: 'center' });
  doc.setFontSize(7);
  doc.setTextColor(155, 103, 24);
  doc.text(`Lagna: Sign ${lagnaSign}`, x + size / 2, y + size / 2 + 4, { align: 'center' });

  for (const h of houses) {
    const pos = SOUTH_CELLS[h.sign];
    if (!pos) continue;
    const cx = x + pos.col * cell;
    const cy = y + pos.row * cell;
    doc.setDrawColor(234, 88, 12);
    doc.rect(cx, cy, cell, cell);
    if (h.sign === lagnaSign) {
      doc.line(cx, cy + 4.5, cx + 4.5, cy);
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.setTextColor(155, 103, 24);
    doc.text(`${h.sign} (H${h.house})`, cx + 1.5, cy + 4);

    const tokens = h.planets.map((id) => {
      const p = planets.find((pl) => pl.id === id);
      if (!p) return id.slice(0, 2);
      const deg = String(Math.floor(p.degree_in_sign)).padStart(2, '0');
      return p.is_retrograde && p.id !== 'Rahu' && p.id !== 'Ketu' ? `${p.abbr_en}${deg}(R)` : `${p.abbr_en}${deg}`;
    });
    if (tokens.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(tokens.length > 4 ? 6 : 6.8);
      doc.setTextColor(30, 36, 51);
      const lines = [tokens.slice(0, 2).join(' '), tokens.slice(2, 4).join(' '), tokens.slice(4).join(' ')].filter(Boolean);
      const baseY = cy + cell / 2 + 1.5 - ((lines.length - 1) * 3) / 2;
      lines.forEach((ln, idx) => {
        doc.text(ln, cx + cell / 2, baseY + idx * 3.2, { align: 'center' });
      });
    }
  }
}

export async function downloadKundliPdf(data: KundliResponse, expertName?: string) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const logo = await fetchLogoDataUrl('/assets/logo-en.png');

  // Page 1: Very Light Watermark
  drawWatermark(doc, logo);

  // Header Banner
  doc.setFillColor(255, 252, 245);
  doc.rect(10, 8, 190, 23, 'F');
  doc.setDrawColor(201, 162, 74);
  doc.setLineWidth(0.5);
  doc.rect(10, 8, 190, 23);

  if (logo) {
    const lh = 13.5;
    const lw = lh * (logo.width / logo.height);
    doc.addImage(logo.dataUrl, 'PNG', 14, 12.8, lw, lh);
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 26, 90);
  doc.text('VEDIC JANAM KUNDLI REPORT', 196, 15.5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 100);
  doc.text('Shiv Astro Group • 13+ Years Experience (Since 2014)', 196, 20.8, { align: 'right' });
  doc.text(
    expertName ? `Prepared by: ${expertName}` : 'Acharya Rajkumar Gaur • www.myshivastrogruop.in',
    196,
    25.8,
    { align: 'right' }
  );

  // Birth Details & Summary Box
  doc.setFillColor(250, 248, 245);
  doc.rect(10, 34, 190, 25, 'F');
  doc.setDrawColor(201, 162, 74);
  doc.rect(10, 34, 190, 25);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(30, 26, 90);
  const gLabel = data.meta.gender ? ` (${data.meta.gender.toUpperCase()})` : '';
  doc.text(`Name: ${data.meta.name}${gLabel}`, 14, 40.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(`DOB: ${data.meta.date_of_birth}   Time: ${data.meta.time_of_birth}${data.meta.unknown_time ? ' (Approx)' : ''}`, 14, 45.8);
  doc.text(`Place: ${data.meta.city} (${data.meta.latitude.toFixed(2)}, ${data.meta.longitude.toFixed(2)} | ${data.meta.timezone_iana})`, 14, 51.1);
  doc.text(`Ayanamsa: Lahiri (${data.meta.ayanamsa_degree.toFixed(2)} deg)  |  Nama Akshara: ${data.avakahada?.nama_akshara?.replace(/[^\x00-\x7F]/g, '').trim() || '-'}`, 14, 56.4);

  doc.setFont('helvetica', 'bold');
  doc.text(`Lagna: ${data.lagna.sign_en} (${data.lagna.dms})`, 124, 40.5);
  doc.text(`Moon Rashi: ${data.moon_summary.sign_en}`, 124, 45.8);
  doc.text(`Nakshatra: ${data.moon_summary.nakshatra_en} (Pada ${data.moon_summary.pada})`, 124, 51.1);
  const maha = data.vimshottari_dasha.current_mahadasha;
  const antar = data.vimshottari_dasha.current_antardasha;
  doc.text(`Dasha: ${maha?.lord_en || '-'} / ${antar?.lord_en || '-'}`, 124, 56.4);

  // Page 1 Charts: Lagna (D1) Uttar Bharat & Dakshin Bharat
  drawNorthChartPdf(doc, 'Lagna D1 - Uttar Bharat (North)', data.houses, data.planets, 16, 67, 76);
  drawSouthChartPdf(doc, 'Lagna D1 - Dakshin Bharat (South)', 'Lagna D1', data.lagna.sign, data.houses, data.planets, 114, 67, 76);

  // Planetary Positions Table
  let y = 152;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(30, 26, 90);
  doc.text('Planetary Positions (Sidereal Lahiri)', 10, y);
  y += 4;

  doc.setFillColor(30, 26, 90);
  doc.rect(10, y, 190, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.8);
  doc.text('Planet', 13, y + 4.8);
  doc.text('Sign', 38, y + 4.8);
  doc.text('Degree', 66, y + 4.8);
  doc.text('House', 94, y + 4.8);
  doc.text('Nakshatra (Pada)', 112, y + 4.8);
  doc.text('Relation', 155, y + 4.8);
  doc.text('Status', 180, y + 4.8);
  y += 7;

  doc.setFont('helvetica', 'normal');
  data.planets.forEach((p, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(250, 248, 245);
      doc.rect(10, y, 190, 6.5, 'F');
    }
    doc.setDrawColor(230, 220, 195);
    doc.rect(10, y, 190, 6.5);
    doc.setTextColor(30, 36, 51);
    doc.text(p.name_en, 13, y + 4.5);
    doc.text(p.sign_en, 38, y + 4.5);
    doc.text(p.dms, 66, y + 4.5);
    doc.text(String(p.house), 98, y + 4.5);
    doc.text(`${p.nakshatra_en} (${p.pada})`, 112, y + 4.5);
    doc.text(p.relation_en || p.dignity, 155, y + 4.5);
    const flags = [
      p.is_retrograde ? 'R' : '',
      p.is_combust ? 'C' : '',
      p.dignity === 'Exalted' ? 'Ex' : p.dignity === 'Debilitated' ? 'Db' : p.dignity === 'Own' ? 'Own' : ''
    ]
      .filter(Boolean)
      .join(', ');
    doc.text(flags || '-', 180, y + 4.5);
    y += 6.5;
  });

  doc.setFontSize(7.5);
  doc.setTextColor(110, 110, 120);
  doc.text(
    'Shiv Astro Group • Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122 (UP) • +91 9027120851 / +91 9456017613',
    105,
    287,
    { align: 'center' }
  );

  // Page 2: Navamsa (D9) Uttar & Dakshin Bharat + Vimshottari Dasha
  doc.addPage();
  drawWatermark(doc, logo);

  drawNorthChartPdf(doc, 'Navamsa D9 - Uttar Bharat (North)', data.d9_chart.houses, data.planets, 16, 18, 72);
  drawSouthChartPdf(doc, 'Navamsa D9 - Dakshin Bharat (South)', 'Navamsa D9', data.d9_chart.lagna_sign, data.d9_chart.houses, data.planets, 114, 18, 72);

  let dy = 100;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 26, 90);
  const balTxt = data.vimshottari_dasha.balance_str_en ? `  (Balance: ${data.vimshottari_dasha.balance_str_en})` : '';
  doc.text(`Vimshottari Mahadasha Timeline${balTxt}`, 10, dy);
  dy += 4;

  doc.setFillColor(30, 26, 90);
  doc.rect(10, dy, 190, 7, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.text('Mahadasha Lord', 14, dy + 4.8);
  doc.text('Start Date', 75, dy + 4.8);
  doc.text('End Date', 120, dy + 4.8);
  doc.text('Duration', 168, dy + 4.8);
  dy += 7;

  doc.setFont('helvetica', 'normal');
  data.vimshottari_dasha.timeline.forEach((m, idx) => {
    if (m.is_current) {
      doc.setFillColor(253, 245, 220);
      doc.rect(10, dy, 190, 6.8, 'F');
      doc.setFont('helvetica', 'bold');
    } else {
      if (idx % 2 === 1) {
        doc.setFillColor(250, 248, 245);
        doc.rect(10, dy, 190, 6.8, 'F');
      }
      doc.setFont('helvetica', 'normal');
    }
    doc.setDrawColor(230, 220, 195);
    doc.rect(10, dy, 190, 6.8);
    doc.setTextColor(30, 36, 51);
    doc.text(`${m.lord_en}${m.is_current ? ' (Active)' : ''}`, 14, dy + 4.6);
    doc.text(m.start, 75, dy + 4.6);
    doc.text(m.end, 120, dy + 4.6);
    doc.text(`${m.years} yrs`, 168, dy + 4.6);
    dy += 6.8;
  });

  dy += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 26, 90);
  doc.text('Vedic Chart Summary', 10, dy);
  dy += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  doc.setTextColor(45, 50, 65);
  const summaryLines = [
    `1. Ascendant (Lagna): ${data.lagna.sign_en} at ${data.lagna.dms}, ruled by ${data.lagna.lord_en}.`,
    `2. Moon Sign (Rashi): ${data.moon_summary.sign_en}, Janma Nakshatra ${data.moon_summary.nakshatra_en} (Pada ${data.moon_summary.pada}).`,
    `3. Current Dasha: ${maha?.lord_en || '-'} Mahadasha (${maha?.start || ''} to ${maha?.end || ''}) & ${antar?.lord_en || '-'} Antardasha.`,
    `4. Navamsa Lagna (D9): Sign #${data.d9_chart.lagna_sign}.`,
    `Note: Astrology is traditional guidance, not a substitute for medical, legal, or financial advice.`
  ];
  summaryLines.forEach((line) => {
    const wrapped = doc.splitTextToSize(line, 186) as string[];
    doc.text(wrapped, 12, dy);
    dy += wrapped.length * 4.8 + 1.5;
  });

  doc.setFontSize(7.5);
  doc.setTextColor(110, 110, 120);
  doc.text(
    'Generated by Shiv Astro Group • Official Vedic Astrology Portal • www.myshivastrogruop.in',
    105,
    287,
    { align: 'center' }
  );

  const safeName = (data.meta.name || 'Kundli').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`${safeName}-Janam-Kundli.pdf`);
}
