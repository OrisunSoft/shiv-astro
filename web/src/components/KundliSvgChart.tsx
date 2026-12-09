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

const NORTH_POLYGONS: Array<{
  house: number;
  points: string;
  rashiPos: [number, number];
  planetCenter: [number, number];
  maxPerRow: number;
}> = [
  { house: 1, points: '200,2 298,100 200,198 102,100', rashiPos: [200, 178], planetCenter: [200, 96], maxPerRow: 3 },
  { house: 2, points: '2,2 198,2 100,98', rashiPos: [100, 76], planetCenter: [100, 36], maxPerRow: 3 },
  { house: 3, points: '2,2 98,100 2,198', rashiPos: [72, 100], planetCenter: [34, 100], maxPerRow: 2 },
  { house: 4, points: '2,200 100,102 198,200 100,298', rashiPos: [176, 200], planetCenter: [98, 200], maxPerRow: 3 },
  { house: 5, points: '2,202 98,300 2,398', rashiPos: [72, 300], planetCenter: [34, 300], maxPerRow: 2 },
  { house: 6, points: '2,398 100,302 198,398', rashiPos: [100, 326], planetCenter: [100, 368], maxPerRow: 3 },
  { house: 7, points: '200,202 298,300 200,398 102,300', rashiPos: [200, 224], planetCenter: [200, 304], maxPerRow: 3 },
  { house: 8, points: '202,398 300,302 398,398', rashiPos: [300, 326], planetCenter: [300, 368], maxPerRow: 3 },
  { house: 9, points: '302,300 398,202 398,398', rashiPos: [328, 300], planetCenter: [366, 300], maxPerRow: 2 },
  { house: 10, points: '202,200 300,102 398,200 300,298', rashiPos: [224, 200], planetCenter: [302, 200], maxPerRow: 3 },
  { house: 11, points: '302,100 398,2 398,198', rashiPos: [328, 100], planetCenter: [366, 100], maxPerRow: 2 },
  { house: 12, points: '202,2 398,2 300,98', rashiPos: [300, 76], planetCenter: [300, 36], maxPerRow: 3 }
];

// South Indian sign-fixed grid (col, row) for signs 1..12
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

  const formatPlanetToken = (planetId: string) => {
    const p = planets.find((item) => item.id === planetId);
    if (!p) return planetId;
    const base = isHi ? p.abbr_hi : p.abbr_en;
    const retro = p.is_retrograde && p.id !== 'Rahu' && p.id !== 'Ketu' ? (isHi ? '(व)' : '(R)') : '';
    return `${base}${retro}`;
  };

  const activeHouse = houses.find((h) => h.house === selectedHouseNum) || houses[0];
  const activePlanets = activeHouse
    ? activeHouse.planets
        .map((id) => planets.find((p) => p.id === id))
        .filter((p): p is KundliPlanet => Boolean(p))
    : [];

  return (
    <div className="space-y-3">
      <div className="relative bg-[#FAF8F5] border border-[#C88A2E]/40 rounded-2xl p-2 sm:p-3 shadow-soft">
        <svg viewBox="0 0 400 400" className="w-full max-w-[420px] mx-auto h-auto select-none" role="img" aria-label={chartTitle}>
          <rect x="1" y="1" width="398" height="398" fill="#FAF8F5" stroke="#C88A2E" strokeWidth="1.5" rx="6" />

          {layout === 'north' ? (
            <>
              {NORTH_POLYGONS.map((poly) => {
                const h = houses.find((item) => item.house === poly.house);
                if (!h) return null;
                const isSelected = selectedHouseNum === poly.house;
                const tokens = h.planets.map(formatPlanetToken);
                const rows = chunk(tokens, poly.maxPerRow);
                const fontSize = tokens.length >= 6 ? 9 : tokens.length >= 4 ? 10 : 11.5;
                const lineGap = fontSize + 3;
                const startY = poly.planetCenter[1] - ((rows.length - 1) * lineGap) / 2;

                return (
                  <g
                    key={poly.house}
                    onClick={() => setSelectedHouseNum(poly.house)}
                    onMouseEnter={() => setSelectedHouseNum(poly.house)}
                    className="cursor-pointer"
                  >
                    <polygon
                      points={poly.points}
                      fill={isSelected ? 'rgba(200, 138, 46, 0.17)' : 'transparent'}
                      stroke="#C88A2E"
                      strokeWidth="1.2"
                    />
                    <text
                      x={poly.rashiPos[0]}
                      y={poly.rashiPos[1]}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#9B6718"
                    >
                      {h.sign}
                    </text>
                    {rows.map((rowTokens, rIdx) => (
                      <text
                        key={rIdx}
                        x={poly.planetCenter[0]}
                        y={startY + rIdx * lineGap}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={fontSize}
                        fontWeight="700"
                        fill="#1E2433"
                      >
                        {rowTokens.join(' ')}
                      </text>
                    ))}
                  </g>
                );
              })}
            </>
          ) : (
            <>
              {/* Center 2x2 Info Box */}
              <rect x="100" y="100" width="200" height="200" fill="#FFFDF8" stroke="#C88A2E" strokeWidth="1.2" />
              <text x="200" y="186" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1E2433">
                {chartTitle}
              </text>
              <text x="200" y="210" textAnchor="middle" fontSize="11" fill="#9B6718" fontWeight="600">
                {isHi ? `लग्न: राशि ${lagnaSign}` : `Lagna: Sign ${lagnaSign}`}
              </text>

              {houses.map((h) => {
                const cell = SOUTH_SIGN_CELLS[h.sign];
                if (!cell) return null;
                const x = cell.col * 100;
                const y = cell.row * 100;
                const isSelected = selectedHouseNum === h.house;
                const isLagna = h.sign === lagnaSign;
                const tokens = h.planets.map(formatPlanetToken);
                const rows = chunk(tokens, 3);
                const fontSize = tokens.length >= 5 ? 9.5 : 11;

                return (
                  <g
                    key={h.sign}
                    onClick={() => setSelectedHouseNum(h.house)}
                    onMouseEnter={() => setSelectedHouseNum(h.house)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width="100"
                      height="100"
                      fill={isSelected ? 'rgba(200, 138, 46, 0.17)' : 'transparent'}
                      stroke="#C88A2E"
                      strokeWidth="1.2"
                    />
                    {isLagna && (
                      <line x1={x} y1={y + 20} x2={x + 20} y2={y} stroke="#C88A2E" strokeWidth="1.5" />
                    )}
                    <text x={x + 8} y={y + 16} fontSize="10" fontWeight="700" fill="#9B6718">
                      {h.sign} ({isHi ? `भा${h.house}` : `H${h.house}`})
                    </text>
                    {rows.map((rowTokens, rIdx) => (
                      <text
                        key={rIdx}
                        x={x + 50}
                        y={y + 45 + rIdx * 16}
                        textAnchor="middle"
                        fontSize={fontSize}
                        fontWeight="700"
                        fill="#1E2433"
                      >
                        {rowTokens.join(' ')}
                      </text>
                    ))}
                  </g>
                );
              })}
            </>
          )}
        </svg>
      </div>

      {/* Selected House Inspector / Tooltip */}
      {activeHouse && (
        <div className="bg-pearl border border-[#C88A2E]/35 rounded-xl px-4 py-3 text-xs sm:text-sm text-[#1E2433] flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-bold text-[#9B6718]">
              {isHi ? `भाव ${activeHouse.house}` : `House ${activeHouse.house}`} •{' '}
              {isHi ? activeHouse.sign_hi : activeHouse.sign_en} ({activeHouse.sign})
            </span>
            <span className="text-slate-600 ml-2">
              {isHi ? `स्वामी: ${activeHouse.lord_hi}` : `Lord: ${activeHouse.lord_en}`}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activePlanets.length === 0 ? (
              <span className="text-slate-400">{isHi ? 'कोई ग्रह नहीं' : 'No planets'}</span>
            ) : (
              activePlanets.map((p) => (
                <span
                  key={p.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#C88A2E]/40 text-xs font-medium"
                >
                  {isHi ? p.name_hi : p.name_en}
                  {!useD9Degrees && <span className="text-slate-500">{p.dms}</span>}
                </span>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
