'use client';

import { useState } from 'react';
import { KundliHouse, KundliPlanet } from '@/lib/types';

interface Props {
  houses: KundliHouse[];
  planets: KundliPlanet[];
  chartTitle: string;
  lagnaSign: number;
  layout: 'north' | 'south';
  locale: string;
  useD9Degrees?: boolean;
}

const PLANET_COLORS: Record<string, string> = {
  Sun: '#DC2626',
  Moon: '#6366F1',
  Mars: '#166534',
  Mercury: '#1D4ED8',
  Jupiter: '#9333EA',
  Venus: '#15803D',
  Saturn: '#991B1B',
  Rahu: '#B45309',
  Ketu: '#A16207'
};

const RASHI_COLORS: string[] = [
  '#DC2626', '#16A34A', '#1E293B', '#0F172A', '#DC2626', '#4F46E5',
  '#15803D', '#2563EB', '#9333EA', '#166534', '#DC2626', '#991B1B'
];

const NORTH_POLYGONS: Array<{
  house: number;
  points: string;
  rashiPos: [number, number];
  planetCenter: [number, number];
  maxPerRow: number;
}> = [
  { house: 1, points: '200,2 298,100 200,198 102,100', rashiPos: [200, 178], planetCenter: [200, 96], maxPerRow: 2 },
  { house: 2, points: '2,2 198,2 100,98', rashiPos: [100, 76], planetCenter: [100, 36], maxPerRow: 2 },
  { house: 3, points: '2,2 98,100 2,198', rashiPos: [72, 100], planetCenter: [34, 100], maxPerRow: 1 },
  { house: 4, points: '2,200 100,102 198,200 100,298', rashiPos: [176, 200], planetCenter: [98, 200], maxPerRow: 2 },
  { house: 5, points: '2,202 98,300 2,398', rashiPos: [72, 300], planetCenter: [34, 300], maxPerRow: 1 },
  { house: 6, points: '2,398 100,302 198,398', rashiPos: [100, 326], planetCenter: [100, 368], maxPerRow: 2 },
  { house: 7, points: '200,202 298,300 200,398 102,300', rashiPos: [200, 224], planetCenter: [200, 304], maxPerRow: 2 },
  { house: 8, points: '202,398 300,302 398,398', rashiPos: [300, 326], planetCenter: [300, 368], maxPerRow: 2 },
  { house: 9, points: '302,300 398,202 398,398', rashiPos: [328, 300], planetCenter: [366, 300], maxPerRow: 1 },
  { house: 10, points: '202,200 300,102 398,200 300,298', rashiPos: [224, 200], planetCenter: [302, 200], maxPerRow: 2 },
  { house: 11, points: '302,100 398,2 398,198', rashiPos: [328, 100], planetCenter: [366, 100], maxPerRow: 1 },
  { house: 12, points: '202,2 398,2 300,98', rashiPos: [300, 76], planetCenter: [300, 36], maxPerRow: 2 }
];

const SOUTH_SIGN_CELLS: Record<number, { col: number; row: number }> = {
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

function chunk<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export function KundliSvgChart({ houses, planets, chartTitle, lagnaSign, layout, locale, useD9Degrees }: Props) {
  const [selectedHouseNum, setSelectedHouseNum] = useState<number>(1);
  const isHi = locale === 'hi';

  const getPlanetParts = (planetId: string) => {
    const p = planets.find((item) => item.id === planetId);
    if (!p) return { label: planetId, deg: '', color: '#1E2433', retro: '' };
    const base = isHi ? p.abbr_hi : p.abbr_en;
    const retro = p.is_retrograde && p.id !== 'Rahu' && p.id !== 'Ketu' ? (isHi ? 'व' : 'R') : '';
    const degVal = useD9Degrees
      ? Math.floor(((p.longitude * 9) % 360) % 30)
      : Math.floor(p.degree_in_sign);
    const degStr = String(degVal).padStart(2, '0');
    return {
      label: base,
      deg: useD9Degrees ? '' : degStr,
      color: PLANET_COLORS[p.id] || '#1E2433',
      retro
    };
  };

  const activeHouse = houses.find((h) => h.house === selectedHouseNum) || houses[0];
  const activePlanets = activeHouse
    ? activeHouse.planets
        .map((id) => planets.find((p) => p.id === id))
        .filter((p): p is KundliPlanet => Boolean(p))
    : [];

  return (
    <div className="space-y-3">
      <div className="relative bg-white border border-[#EA580C]/40 rounded-2xl p-2 sm:p-3 shadow-soft overflow-hidden">
        <div className="flex items-center justify-between px-2 pb-2">
          <span className="text-xs sm:text-sm font-bold text-[#1E2433] tracking-wide">{chartTitle}</span>
          <span className="text-[11px] font-medium text-[#EA580C]">
            {isHi ? 'भाव पर टैप करें' : 'Tap any house'}
          </span>
        </div>

        <div className="relative">
          {/* Very light & transparent Shiv Astro Group watermark */}
          <img
            src={isHi ? '/images/logo-hi.png' : '/images/logo-en.png'}
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 m-auto w-36 sm:w-44 h-auto object-contain opacity-[0.045]"
          />

          <svg viewBox="0 0 400 400" className="w-full h-auto select-none relative z-10" role="img" aria-label={chartTitle}>
            <rect x="2" y="2" width="396" height="396" fill="transparent" stroke="#EA580C" strokeWidth="1.6" />

            {layout === 'north' ? (
              <g>
                {/* North Indian diamond & diagonal lines */}
                <line x1="2" y1="2" x2="398" y2="398" stroke="#EA580C" strokeWidth="1.25" />
                <line x1="398" y1="2" x2="2" y2="398" stroke="#EA580C" strokeWidth="1.25" />
                <polygon points="200,2 398,200 200,398 2,200" fill="none" stroke="#EA580C" strokeWidth="1.25" />

                {NORTH_POLYGONS.map((poly) => {
                  const hData = houses.find((h) => h.house === poly.house);
                  const isSelected = selectedHouseNum === poly.house;
                  const pCount = hData?.planets.length || 0;
                  const fontSize = pCount >= 5 ? 9.5 : pCount >= 3 ? 11 : 13;
                  const rows = chunk(hData?.planets || [], poly.maxPerRow);
                  const lineHeight = pCount >= 5 ? 12 : 14.5;
                  const startY = poly.planetCenter[1] - ((rows.length - 1) * lineHeight) / 2;
                  const rashiColor = RASHI_COLORS[((hData?.sign || 1) - 1) % 12];

                  return (
                    <g
                      key={poly.house}
                      className="cursor-pointer transition-colors"
                      onClick={() => setSelectedHouseNum(poly.house)}
                    >
                      <polygon
                        points={poly.points}
                        fill={isSelected ? 'rgba(234, 88, 12, 0.08)' : 'transparent'}
                        stroke="transparent"
                      />
                      <text
                        x={poly.rashiPos[0]}
                        y={poly.rashiPos[1]}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize="11.5"
                        fontWeight="800"
                        fill={rashiColor}
                      >
                        {hData?.sign}
                      </text>
                      {rows.map((row, rowIdx) => (
                        <text
                          key={rowIdx}
                          x={poly.planetCenter[0]}
                          y={startY + rowIdx * lineHeight}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={fontSize}
                          fontWeight="800"
                        >
                          {row.map((pId, idx) => {
                            const parts = getPlanetParts(pId);
                            return (
                              <tspan key={pId} fill={parts.color}>
                                {idx > 0 ? '  ' : ''}
                                {parts.label}
                                {parts.deg && (
                                  <tspan dy="-4" fontSize={fontSize - 3.5} fontWeight="700">
                                    {parts.deg}
                                  </tspan>
                                )}
                                {parts.deg && <tspan dy="4" fontSize={fontSize}>{' '}</tspan>}
                                {parts.retro && (
                                  <tspan fontSize={fontSize - 2.5} fontWeight="700">
                                    ({parts.retro})
                                  </tspan>
                                )}
                              </tspan>
                            );
                          })}
                        </text>
                      ))}
                    </g>
                  );
                })}
              </g>
            ) : (
              <g>
                {/* South Indian 4x4 Sign-fixed grid */}
                {[1, 2, 3].map((i) => (
                  <g key={i}>
                    <line x1={i * 100} y1="2" x2={i * 100} y2={i === 2 ? 100 : 398} stroke="#EA580C" strokeWidth="1.25" />
                    {i === 2 && <line x1="200" y1="300" x2="200" y2="398" stroke="#EA580C" strokeWidth="1.25" />}
                    <line x1="2" y1={i * 100} x2={i === 2 ? 100 : 398} y2={i * 100} stroke="#EA580C" strokeWidth="1.25" />
                    {i === 2 && <line x1="300" y1="200" x2="398" y2="200" stroke="#EA580C" strokeWidth="1.25" />}
                  </g>
                ))}
                {/* Center Info Box */}
                <rect x="100" y="100" width="200" height="200" fill="rgba(255,252,245,0.6)" stroke="#EA580C" strokeWidth="1.25" />
                <text x="200" y="188" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1E2433">
                  {chartTitle}
                </text>
                <text x="200" y="210" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#EA580C">
                  {isHi ? 'दक्षिण भारतीय चक्र' : 'South Indian Grid'}
                </text>

                {Array.from({ length: 12 }, (_, i) => i + 1).map((signNum) => {
                  const cell = SOUTH_SIGN_CELLS[signNum];
                  const hData = houses.find((h) => h.sign === signNum);
                  const houseNum = hData?.house || 1;
                  const isSelected = selectedHouseNum === houseNum;
                  const isLagna = signNum === lagnaSign;
                  const x = cell.col * 100;
                  const y = cell.row * 100;
                  const pCount = hData?.planets.length || 0;
                  const fontSize = pCount >= 5 ? 9.5 : pCount >= 3 ? 11 : 12.5;
                  const rows = chunk(hData?.planets || [], 2);
                  const lineHeight = pCount >= 5 ? 12 : 14.5;
                  const startY = y + 54 - ((rows.length - 1) * lineHeight) / 2;
                  const rashiColor = RASHI_COLORS[(signNum - 1) % 12];

                  return (
                    <g
                      key={signNum}
                      className="cursor-pointer"
                      onClick={() => setSelectedHouseNum(houseNum)}
                    >
                      <rect
                        x={x + 1}
                        y={y + 1}
                        width="98"
                        height="98"
                        fill={isSelected ? 'rgba(234, 88, 12, 0.08)' : 'transparent'}
                      />
                      {isLagna && (
                        <line x1={x + 2} y1={y + 22} x2={x + 22} y2={y + 2} stroke="#EA580C" strokeWidth="1.2" />
                      )}
                      <text x={x + 8} y={y + 16} fontSize="10.5" fontWeight="800" fill={rashiColor}>
                        {signNum}
                      </text>
                      <text x={x + 92} y={y + 16} textAnchor="end" fontSize="9" fontWeight="600" fill="#64748B">
                        H{houseNum}
                      </text>
                      {rows.map((row, rIdx) => (
                        <text
                          key={rIdx}
                          x={x + 50}
                          y={startY + rIdx * lineHeight}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          fontSize={fontSize}
                          fontWeight="800"
                        >
                          {row.map((pId, idx) => {
                            const parts = getPlanetParts(pId);
                            return (
                              <tspan key={pId} fill={parts.color}>
                                {idx > 0 ? ' ' : ''}
                                {parts.label}
                                {parts.deg && (
                                  <tspan dy="-3.5" fontSize={fontSize - 3.5}>
                                    {parts.deg}
                                  </tspan>
                                )}
                                {parts.deg && <tspan dy="3.5" fontSize={fontSize}>{' '}</tspan>}
                              </tspan>
                            );
                          })}
                        </text>
                      ))}
                    </g>
                  );
                })}
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Selected House Details */}
      {activeHouse && (
        <div className="bg-white border border-[#EA580C]/25 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1E2433] shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-bold text-[#EA580C]">
                {isHi ? `भाव ${activeHouse.house}` : `House ${activeHouse.house}`}
              </span>
              <span className="mx-1.5 text-slate-300">|</span>
              <span className="font-semibold">
                {isHi ? activeHouse.sign_hi : activeHouse.sign_en} ({activeHouse.sign})
              </span>
              <span className="mx-1.5 text-slate-300">|</span>
              <span className="text-slate-600">
                {isHi ? `स्वामी: ${activeHouse.lord_hi}` : `Lord: ${activeHouse.lord_en}`}
              </span>
            </div>
          </div>
          {activePlanets.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {activePlanets.map((p) => (
                <span
                  key={p.id}
                  style={{ color: PLANET_COLORS[p.id] || '#1E2433' }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-50/70 border border-orange-200 text-xs font-semibold"
                >
                  {isHi ? p.name_hi : p.name_en} ({p.dms})
                  {p.is_retrograde && <span className="text-rose-700 font-bold">R</span>}
                  {p.is_combust && <span className="text-amber-700 font-bold">C</span>}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-xs text-slate-500">
              {isHi ? 'इस भाव में कोई ग्रह स्थित नहीं है।' : 'No planets in this house.'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
