import { DateTime } from 'luxon';
import { resolveCityAsync } from '../lib/cities.js';
import { env } from '../lib/env.js';
import {
  GenderType,
  AvakahadaInfo,
  KarakaItem,
  AvasthaItem,
  TransitPlanet,
  ReportTileContent,
  getPlanetaryRelation,
  getAvakahada,
  formatBalanceOfDasha,
  computeKarakas,
  computeAvasthas,
  computeMangalDosha,
  computeSadeSati,
  build12Reports
} from './kundliExtras.js';

export interface KundliInput {
  name: string;
  gender?: GenderType;
  date_of_birth: string; // YYYY-MM-DD
  time_of_birth: string; // HH:MM or HH:MM:SS
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone_iana?: string;
  unknown_time?: boolean;
  language?: 'en' | 'hi';
}

export interface PlanetPlacement {
  id: string;
  name_en: string;
  name_hi: string;
  abbr_en: string;
  abbr_hi: string;
  longitude: number;
  sign: number; // 1..12
  sign_en: string;
  sign_hi: string;
  degree_in_sign: number;
  dms: string;
  house: number; // 1..12
  d9_sign: number; // 1..12
  nakshatra_index: number; // 0..26
  nakshatra_en: string;
  nakshatra_hi: string;
  nakshatra_lord: string;
  pada: number; // 1..4
  speed: number;
  is_retrograde: boolean;
  is_combust: boolean;
  dignity: 'Exalted' | 'Debilitated' | 'Own' | 'Neutral';
  relation_en: string;
  relation_hi: string;
}

export interface HouseInfo {
  house: number;
  sign: number;
  sign_en: string;
  sign_hi: string;
  lord_en: string;
  lord_hi: string;
  planets: string[]; // planet ids
}

export interface AntardashaItem {
  lord_en: string;
  lord_hi: string;
  start: string;
  end: string;
  years: number;
  is_current: boolean;
}

export interface MahadashaItem {
  lord_en: string;
  lord_hi: string;
  start: string;
  end: string;
  years: number;
  is_current: boolean;
  progress_pct: number;
  antardashas: AntardashaItem[];
}

export interface KundliResult {
  meta: {
    name: string;
    gender: GenderType;
    date_of_birth: string;
    time_of_birth: string;
    utc_iso: string;
    julian_day_ut: number;
    ayanamsa_name: string;
    ayanamsa_degree: number;
    city: string;
    latitude: number;
    longitude: number;
    timezone_iana: string;
    unknown_time: boolean;
    is_chandra_kundli: boolean;
    house_data_approximate: boolean;
  };
  lagna: {
    longitude: number;
    sign: number;
    sign_en: string;
    sign_hi: string;
    degree_in_sign: number;
    dms: string;
    lord_en: string;
    lord_hi: string;
    d9_sign: number;
    nakshatra_en: string;
    nakshatra_hi: string;
    pada: number;
  };
  moon_summary: {
    sign: number;
    sign_en: string;
    sign_hi: string;
    nakshatra_en: string;
    nakshatra_hi: string;
    pada: number;
  };
  avakahada: AvakahadaInfo;
  planets: PlanetPlacement[];
  houses: HouseInfo[];
  d9_chart: {
    lagna_sign: number;
    houses: HouseInfo[];
  };
  chandra_chart: {
    lagna_sign: number;
    houses: HouseInfo[];
  };
  vimshottari_dasha: {
    birth_nakshatra_en: string;
    birth_nakshatra_hi: string;
    birth_lord_en: string;
    birth_lord_hi: string;
    balance_years: number;
    balance_str_en: string;
    balance_str_hi: string;
    current_mahadasha: { lord_en: string; lord_hi: string; start: string; end: string; progress_pct: number } | null;
    current_antardasha: { lord_en: string; lord_hi: string; start: string; end: string } | null;
    timeline: MahadashaItem[];
  };
  karakas: KarakaItem[];
  avasthas: AvasthaItem[];
  mangal_dosha: ReturnType<typeof computeMangalDosha>;
  sade_sati: ReturnType<typeof computeSadeSati>;
  transits: TransitPlanet[];
  reports: Record<string, ReportTileContent>;
}

const SIGNS = [
  { num: 1, en: 'Aries', hi: 'मेष', lord_en: 'Mars', lord_hi: 'मंगल' },
  { num: 2, en: 'Taurus', hi: 'वृषभ', lord_en: 'Venus', lord_hi: 'शुक्र' },
  { num: 3, en: 'Gemini', hi: 'मिथुन', lord_en: 'Mercury', lord_hi: 'बुध' },
  { num: 4, en: 'Cancer', hi: 'कर्क', lord_en: 'Moon', lord_hi: 'चंद्र' },
  { num: 5, en: 'Leo', hi: 'सिंह', lord_en: 'Sun', lord_hi: 'सूर्य' },
  { num: 6, en: 'Virgo', hi: 'कन्या', lord_en: 'Mercury', lord_hi: 'बुध' },
  { num: 7, en: 'Libra', hi: 'तुला', lord_en: 'Venus', lord_hi: 'शुक्र' },
  { num: 8, en: 'Scorpio', hi: 'वृश्चिक', lord_en: 'Mars', lord_hi: 'मंगल' },
  { num: 9, en: 'Sagittarius', hi: 'धनु', lord_en: 'Jupiter', lord_hi: 'गुरु' },
  { num: 10, en: 'Capricorn', hi: 'मकर', lord_en: 'Saturn', lord_hi: 'शनि' },
  { num: 11, en: 'Aquarius', hi: 'कुंभ', lord_en: 'Saturn', lord_hi: 'शनि' },
  { num: 12, en: 'Pisces', hi: 'मीन', lord_en: 'Jupiter', lord_hi: 'गुरु' }
];

const NAKSHATRAS = [
  { en: 'Ashwini', hi: 'अश्विनी', lord: 'Ketu' },
  { en: 'Bharani', hi: 'भरणी', lord: 'Venus' },
  { en: 'Krittika', hi: 'कृत्तिका', lord: 'Sun' },
  { en: 'Rohini', hi: 'रोहिणी', lord: 'Moon' },
  { en: 'Mrigashira', hi: 'मृगशिरा', lord: 'Mars' },
  { en: 'Ardra', hi: 'आर्द्रा', lord: 'Rahu' },
  { en: 'Punarvasu', hi: 'पुनर्वसु', lord: 'Jupiter' },
  { en: 'Pushya', hi: 'पुष्य', lord: 'Saturn' },
  { en: 'Ashlesha', hi: 'अश्लेषा', lord: 'Mercury' },
  { en: 'Magha', hi: 'मघा', lord: 'Ketu' },
  { en: 'Purva Phalguni', hi: 'पूर्वा फाल्गुनी', lord: 'Venus' },
  { en: 'Uttara Phalguni', hi: 'उत्तरा फाल्गुनी', lord: 'Sun' },
  { en: 'Hasta', hi: 'हस्त', lord: 'Moon' },
  { en: 'Chitra', hi: 'चित्रा', lord: 'Mars' },
  { en: 'Swati', hi: 'स्वाति', lord: 'Rahu' },
  { en: 'Vishakha', hi: 'विशाखा', lord: 'Jupiter' },
  { en: 'Anuradha', hi: 'अनुराधा', lord: 'Saturn' },
  { en: 'Jyeshtha', hi: 'ज्येष्ठा', lord: 'Mercury' },
  { en: 'Mula', hi: 'मूल', lord: 'Ketu' },
  { en: 'Purva Ashadha', hi: 'पूर्वाषाढ़ा', lord: 'Venus' },
  { en: 'Uttara Ashadha', hi: 'उत्तराषाढ़ा', lord: 'Sun' },
  { en: 'Shravana', hi: 'श्रवण', lord: 'Moon' },
  { en: 'Dhanishta', hi: 'धनिष्ठा', lord: 'Mars' },
  { en: 'Shatabhisha', hi: 'शतभिषा', lord: 'Rahu' },
  { en: 'Purva Bhadrapada', hi: 'पूर्व भाद्रपद', lord: 'Jupiter' },
  { en: 'Uttara Bhadrapada', hi: 'उत्तर भाद्रपद', lord: 'Saturn' },
  { en: 'Revati', hi: 'रेवती', lord: 'Mercury' }
];

const DASHA_SEQUENCE = [
  { en: 'Ketu', hi: 'केतु', years: 7 },
  { en: 'Venus', hi: 'शुक्र', years: 20 },
  { en: 'Sun', hi: 'सूर्य', years: 6 },
  { en: 'Moon', hi: 'चंद्र', years: 10 },
  { en: 'Mars', hi: 'मंगल', years: 7 },
  { en: 'Rahu', hi: 'राहु', years: 18 },
  { en: 'Jupiter', hi: 'गुरु', years: 16 },
  { en: 'Saturn', hi: 'शनि', years: 19 },
  { en: 'Mercury', hi: 'बुध', years: 17 }
];

const DIGNITY_TABLE: Record<string, { exalted: number; debilitated: number; own: number[] }> = {
  Sun: { exalted: 1, debilitated: 7, own: [5] },
  Moon: { exalted: 2, debilitated: 8, own: [4] },
  Mars: { exalted: 10, debilitated: 4, own: [1, 8] },
  Mercury: { exalted: 6, debilitated: 12, own: [3, 6] },
  Jupiter: { exalted: 4, debilitated: 10, own: [9, 12] },
  Venus: { exalted: 12, debilitated: 6, own: [2, 7] },
  Saturn: { exalted: 7, debilitated: 1, own: [10, 11] },
  Rahu: { exalted: 2, debilitated: 8, own: [11] },
  Ketu: { exalted: 8, debilitated: 2, own: [8] }
};

let sweSingleton: Promise<any> | null = null;
async function getSwe() {
  if (!sweSingleton) {
    sweSingleton = (async () => {
      const mod = await import('swisseph-wasm');
      const SweClass = mod.default;
      const swe = new SweClass();
      await swe.initSwissEph();
      swe.set_sid_mode(swe.SE_SIDM_LAHIRI, 0, 0);
      return swe;
    })();
  }
  return sweSingleton;
}

function norm360(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function formatDms(degInSign: number): string {
  const d = Math.floor(degInSign);
  const remMin = (degInSign - d) * 60;
  const m = Math.floor(remMin);
  const s = Math.floor((remMin - m) * 60);
  return `${String(d).padStart(2, '0')}° ${String(m).padStart(2, '0')}' ${String(s).padStart(2, '0')}"`;
}

function angularDiff(a: number, b: number): number {
  const d = Math.abs(norm360(a) - norm360(b));
  return d > 180 ? 360 - d : d;
}

function isCombust(id: string, lon: number, sunLon: number, speed: number): boolean {
  if (id === 'Sun' || id === 'Rahu' || id === 'Ketu') return false;
  const diff = angularDiff(lon, sunLon);
  const retro = speed < 0;
  switch (id) {
    case 'Moon':
      return diff <= 12;
    case 'Mars':
      return diff <= 17;
    case 'Mercury':
      return diff <= (retro ? 12 : 14);
    case 'Jupiter':
      return diff <= 11;
    case 'Venus':
      return diff <= (retro ? 8 : 10);
    case 'Saturn':
      return diff <= 15;
    default:
      return false;
  }
}

function getDignity(id: string, sign: number): 'Exalted' | 'Debilitated' | 'Own' | 'Neutral' {
  const row = DIGNITY_TABLE[id];
  if (!row) return 'Neutral';
  if (row.exalted === sign) return 'Exalted';
  if (row.debilitated === sign) return 'Debilitated';
  if (row.own.includes(sign)) return 'Own';
  return 'Neutral';
}

function buildHouses(lagnaSign: number, placements: { id: string; sign: number }[]): HouseInfo[] {
  const houses: HouseInfo[] = [];
  for (let h = 1; h <= 12; h++) {
    const signNum = ((lagnaSign - 1 + (h - 1)) % 12) + 1;
    const signMeta = SIGNS[signNum - 1];
    houses.push({
      house: h,
      sign: signNum,
      sign_en: signMeta.en,
      sign_hi: signMeta.hi,
      lord_en: signMeta.lord_en,
      lord_hi: signMeta.lord_hi,
      planets: placements.filter((p) => p.sign === signNum).map((p) => p.id)
    });
  }
  return houses;
}

function addJulianYears(dt: DateTime, years: number): DateTime {
  const days = years * 365.2425;
  return dt.plus({ milliseconds: Math.round(days * 86400 * 1000) });
}

export async function calculateKundli(input: KundliInput): Promise<KundliResult> {
  const swe = await getSwe();
  const resolved = await resolveCityAsync(input.city);
  const latitude = typeof input.latitude === 'number' && !Number.isNaN(input.latitude) ? input.latitude : resolved.latitude;
  const longitude = typeof input.longitude === 'number' && !Number.isNaN(input.longitude) ? input.longitude : resolved.longitude;
  const timezone = input.timezone_iana || resolved.timezone_iana || 'Asia/Kolkata';
  const cityLabel = input.city?.trim() || `${resolved.city}, ${resolved.country}`;
  const unknownTime = Boolean(input.unknown_time);
  const timeStr = unknownTime ? '12:00:00' : input.time_of_birth.length === 5 ? `${input.time_of_birth}:00` : input.time_of_birth;

  const localDt = DateTime.fromISO(`${input.date_of_birth}T${timeStr}`, { zone: timezone });
  if (!localDt.isValid) {
    throw new Error('Invalid date_of_birth, time_of_birth, or timezone_iana');
  }
  const utcDt = localDt.toUTC();
  const utcHour = utcDt.hour + utcDt.minute / 60 + utcDt.second / 3600;
  const jdUt: number = swe.julday(utcDt.year, utcDt.month, utcDt.day, utcHour, swe.SE_GREG_CAL ?? 1);
  const ayanamsa: number = swe.get_ayanamsa_ut(jdUt);

  const flags = swe.SEFLG_SIDEREAL | swe.SEFLG_SPEED;
  const planetDefs = [
    { id: 'Sun', seId: swe.SE_SUN, en: 'Sun', hi: 'सूर्य', abbr_en: 'Su', abbr_hi: 'सू' },
    { id: 'Moon', seId: swe.SE_MOON, en: 'Moon', hi: 'चंद्र', abbr_en: 'Mo', abbr_hi: 'चं' },
    { id: 'Mars', seId: swe.SE_MARS, en: 'Mars', hi: 'मंगल', abbr_en: 'Ma', abbr_hi: 'मं' },
    { id: 'Mercury', seId: swe.SE_MERCURY, en: 'Mercury', hi: 'बुध', abbr_en: 'Me', abbr_hi: 'बु' },
    { id: 'Jupiter', seId: swe.SE_JUPITER, en: 'Jupiter', hi: 'गुरु', abbr_en: 'Ju', abbr_hi: 'गु' },
    { id: 'Venus', seId: swe.SE_VENUS, en: 'Venus', hi: 'शुक्र', abbr_en: 'Ve', abbr_hi: 'शु' },
    { id: 'Saturn', seId: swe.SE_SATURN, en: 'Saturn', hi: 'शनि', abbr_en: 'Sa', abbr_hi: 'श' },
    { id: 'Rahu', seId: swe.SE_TRUE_NODE, en: 'Rahu', hi: 'राहु', abbr_en: 'Ra', abbr_hi: 'रा' }
  ];

  const rawPlanets: Array<{
    id: string;
    en: string;
    hi: string;
    abbr_en: string;
    abbr_hi: string;
    lon: number;
    speed: number;
  }> = [];

  for (const p of planetDefs) {
    const res = swe.calc_ut(jdUt, p.seId, flags);
    rawPlanets.push({
      id: p.id,
      en: p.en,
      hi: p.hi,
      abbr_en: p.abbr_en,
      abbr_hi: p.abbr_hi,
      lon: norm360(res[0]),
      speed: res[3]
    });
  }

  const rahuRaw = rawPlanets.find((p) => p.id === 'Rahu')!;
  rawPlanets.push({
    id: 'Ketu',
    en: 'Ketu',
    hi: 'केतु',
    abbr_en: 'Ke',
    abbr_hi: 'के',
    lon: norm360(rahuRaw.lon + 180),
    speed: rahuRaw.speed
  });

  const sunLon = rawPlanets.find((p) => p.id === 'Sun')!.lon;
  const moonLon = rawPlanets.find((p) => p.id === 'Moon')!.lon;
  const moonSign = Math.floor(moonLon / 30) + 1;

  // Tropical Ascendant -> Sidereal Lagna
  const housesRes = swe.houses(jdUt, latitude, longitude, 'W');
  const tropicalAsc: number = housesRes?.ascmc?.[0] ?? 0;
  const siderealLagnaDeg = norm360(tropicalAsc - ayanamsa);
  const trueLagnaSign = Math.floor(siderealLagnaDeg / 30) + 1;
  const activeLagnaSign = unknownTime ? moonSign : trueLagnaSign;
  const activeLagnaDeg = unknownTime ? moonLon : siderealLagnaDeg;
  const activeLagnaMeta = SIGNS[activeLagnaSign - 1];
  const nakSpan = 40 / 3; // 13.333333 deg
  const lagnaNakIdx = Math.floor(activeLagnaDeg / nakSpan) % 27;
  const lagnaPada = Math.floor((activeLagnaDeg % nakSpan) / (nakSpan / 4)) + 1;

  const planets: PlanetPlacement[] = rawPlanets.map((p) => {
    const sign = Math.floor(p.lon / 30) + 1;
    const signMeta = SIGNS[sign - 1];
    const degInSign = p.lon % 30;
    const house = ((sign - activeLagnaSign + 12) % 12) + 1;
    const d9Sign = Math.floor(((p.lon * 9) % 360) / 30) + 1;
    const nakIdx = Math.floor(p.lon / nakSpan) % 27;
    const nakMeta = NAKSHATRAS[nakIdx];
    const pada = Math.floor((p.lon % nakSpan) / (nakSpan / 4)) + 1;
    const retro = p.id === 'Rahu' || p.id === 'Ketu' ? true : p.speed < 0;
    const dignity = getDignity(p.id, sign);
    const relation = getPlanetaryRelation(p.id, sign, dignity);
    return {
      id: p.id,
      name_en: p.en,
      name_hi: p.hi,
      abbr_en: p.abbr_en,
      abbr_hi: p.abbr_hi,
      longitude: Number(p.lon.toFixed(4)),
      sign,
      sign_en: signMeta.en,
      sign_hi: signMeta.hi,
      degree_in_sign: Number(degInSign.toFixed(4)),
      dms: formatDms(degInSign),
      house,
      d9_sign: d9Sign,
      nakshatra_index: nakIdx,
      nakshatra_en: nakMeta.en,
      nakshatra_hi: nakMeta.hi,
      nakshatra_lord: nakMeta.lord,
      pada,
      speed: Number(p.speed.toFixed(5)),
      is_retrograde: retro,
      is_combust: isCombust(p.id, p.lon, sunLon, p.speed),
      dignity,
      relation_en: relation.en,
      relation_hi: relation.hi
    };
  });

  const lagnaD9Sign = Math.floor(((activeLagnaDeg * 9) % 360) / 30) + 1;
  const houses = buildHouses(activeLagnaSign, planets);
  const d9Houses = buildHouses(
    lagnaD9Sign,
    planets.map((p) => ({ id: p.id, sign: p.d9_sign }))
  );
  const chandraHouses = buildHouses(moonSign, planets);

  // Vimshottari Dasha
  const moonNakIdx = Math.floor(moonLon / nakSpan) % 27;
  const moonNak = NAKSHATRAS[moonNakIdx];
  const moonPada = Math.floor((moonLon % nakSpan) / (nakSpan / 4)) + 1;
  const moonElapsedFrac = (moonLon % nakSpan) / nakSpan;
  const startDashaIdx = DASHA_SEQUENCE.findIndex((d) => d.en === moonNak.lord);
  const firstDasha = DASHA_SEQUENCE[startDashaIdx];
  const balanceYears = firstDasha.years * (1 - moonElapsedFrac);

  const nowDt = DateTime.now().toUTC();
  // Start date of the theoretical full first Mahadasha (before birth) so Antardasha proportions stay exact
  let cursorDt = addJulianYears(utcDt, -(firstDasha.years * moonElapsedFrac));
  const timeline: MahadashaItem[] = [];
  let currentMaha: KundliResult['vimshottari_dasha']['current_mahadasha'] = null;
  let currentAntar: KundliResult['vimshottari_dasha']['current_antardasha'] = null;

  for (let i = 0; i < 9; i++) {
    const mahaDef = DASHA_SEQUENCE[(startDashaIdx + i) % 9];
    const mahaStart = i === 0 ? utcDt : cursorDt;
    const fullMahaStart = cursorDt;
    const mahaEnd = addJulianYears(fullMahaStart, mahaDef.years);
    const isCurrentMaha = nowDt >= mahaStart && nowDt < mahaEnd;
    const totalMs = mahaEnd.toMillis() - mahaStart.toMillis();
    const progressPct = isCurrentMaha
      ? Math.max(0, Math.min(100, Number((((nowDt.toMillis() - mahaStart.toMillis()) / totalMs) * 100).toFixed(1))))
      : nowDt >= mahaEnd
      ? 100
      : 0;

    // Antardashas within this Mahadasha
    const antardashas: AntardashaItem[] = [];
    let antarCursor = fullMahaStart;
    const mahaOrderStart = DASHA_SEQUENCE.findIndex((d) => d.en === mahaDef.en);
    for (let j = 0; j < 9; j++) {
      const antarDef = DASHA_SEQUENCE[(mahaOrderStart + j) % 9];
      const antarYears = (mahaDef.years * antarDef.years) / 120;
      const antarEnd = addJulianYears(antarCursor, antarYears);
      if (antarEnd > utcDt) {
        const clampedStart = antarCursor < utcDt ? utcDt : antarCursor;
        const isCurrentAntar = nowDt >= clampedStart && nowDt < antarEnd;
        const item: AntardashaItem = {
          lord_en: antarDef.en,
          lord_hi: antarDef.hi,
          start: clampedStart.toISODate() || '',
          end: antarEnd.toISODate() || '',
          years: Number(antarYears.toFixed(2)),
          is_current: isCurrentAntar
        };
        antardashas.push(item);
        if (isCurrentAntar) {
          currentAntar = { lord_en: item.lord_en, lord_hi: item.lord_hi, start: item.start, end: item.end };
        }
      }
      antarCursor = antarEnd;
    }

    const mahaItem: MahadashaItem = {
      lord_en: mahaDef.en,
      lord_hi: mahaDef.hi,
      start: mahaStart.toISODate() || '',
      end: mahaEnd.toISODate() || '',
      years: i === 0 ? Number(balanceYears.toFixed(2)) : mahaDef.years,
      is_current: isCurrentMaha,
      progress_pct: progressPct,
      antardashas
    };
    timeline.push(mahaItem);
    if (isCurrentMaha) {
      currentMaha = {
        lord_en: mahaItem.lord_en,
        lord_hi: mahaItem.lord_hi,
        start: mahaItem.start,
        end: mahaItem.end,
        progress_pct: progressPct
      };
    }
    cursorDt = mahaEnd;
  }

  const gender: GenderType = input.gender === 'female' || input.gender === 'other' ? input.gender : 'male';
  const moonSignMeta = SIGNS[moonSign - 1];
  const avakahada = getAvakahada(
    moonSign,
    moonSignMeta.en,
    moonSignMeta.hi,
    moonSignMeta.lord_en,
    moonSignMeta.lord_hi,
    moonNakIdx,
    moonNak.en,
    moonNak.hi,
    moonPada
  );
  const balanceStr = formatBalanceOfDasha(firstDasha.en, firstDasha.hi, balanceYears);
  const karakas = computeKarakas(planets);
  const avasthas = computeAvasthas(planets);
  const mangalDosha = computeMangalDosha(planets, activeLagnaSign, moonSign);

  // Live Transits (Gochar) using Swiss Ephemeris at nowDt
  const nowHour = nowDt.hour + nowDt.minute / 60 + nowDt.second / 3600;
  const nowJd: number = swe.julday(nowDt.year, nowDt.month, nowDt.day, nowHour, swe.SE_GREG_CAL ?? 1);
  const transits: TransitPlanet[] = [];
  for (const p of planetDefs) {
    const tRes = swe.calc_ut(nowJd, p.seId, flags);
    const tLon = norm360(tRes[0]);
    const tSign = Math.floor(tLon / 30) + 1;
    const tMeta = SIGNS[tSign - 1];
    const hMoon = ((tSign - moonSign + 12) % 12) + 1;
    const hLagna = ((tSign - activeLagnaSign + 12) % 12) + 1;
    const isFavorable = [1, 3, 6, 10, 11].includes(hMoon) || (p.id === 'Jupiter' && [2, 5, 7, 9, 11].includes(hMoon));
    transits.push({
      id: p.id,
      name_en: p.en,
      name_hi: p.hi,
      sign: tSign,
      sign_en: tMeta.en,
      sign_hi: tMeta.hi,
      house_from_moon: hMoon,
      house_from_lagna: hLagna,
      degree_in_sign: Number((tLon % 30).toFixed(2)),
      dms: formatDms(tLon % 30),
      is_retrograde: p.id === 'Rahu' ? true : tRes[3] < 0,
      effect_en: isFavorable ? 'Favorable transit' : 'Requires steady focus',
      effect_hi: isFavorable ? 'शुभ गोचर' : 'सावधानी व धैर्य आवश्यक'
    });
  }
  const saturnTransit = transits.find((t) => t.id === 'Saturn');
  const sadeSati = computeSadeSati(
    moonSign,
    saturnTransit?.sign || moonSign,
    saturnTransit?.sign_en || moonSignMeta.en,
    saturnTransit?.sign_hi || moonSignMeta.hi
  );

  const reports = build12Reports({
    name: input.name.trim(),
    gender,
    lagnaSignEn: activeLagnaMeta.en,
    lagnaSignHi: activeLagnaMeta.hi,
    lagnaLordEn: activeLagnaMeta.lord_en,
    lagnaLordHi: activeLagnaMeta.lord_hi,
    avakahada,
    balanceStr,
    currentMaha,
    currentAntar,
    mangalDosha,
    sadeSati,
    transits,
    planets,
    houses,
    dashas: timeline
  });

  return {
    meta: {
      name: input.name.trim(),
      gender,
      date_of_birth: input.date_of_birth,
      time_of_birth: timeStr,
      utc_iso: utcDt.toISO() || '',
      julian_day_ut: Number(jdUt.toFixed(6)),
      ayanamsa_name: 'Lahiri (Chitrapaksha)',
      ayanamsa_degree: Number(ayanamsa.toFixed(5)),
      city: cityLabel,
      latitude,
      longitude,
      timezone_iana: timezone,
      unknown_time: unknownTime,
      is_chandra_kundli: unknownTime,
      house_data_approximate: unknownTime
    },
    lagna: {
      longitude: Number(activeLagnaDeg.toFixed(4)),
      sign: activeLagnaSign,
      sign_en: activeLagnaMeta.en,
      sign_hi: activeLagnaMeta.hi,
      degree_in_sign: Number((activeLagnaDeg % 30).toFixed(4)),
      dms: formatDms(activeLagnaDeg % 30),
      lord_en: activeLagnaMeta.lord_en,
      lord_hi: activeLagnaMeta.lord_hi,
      d9_sign: lagnaD9Sign,
      nakshatra_en: NAKSHATRAS[lagnaNakIdx].en,
      nakshatra_hi: NAKSHATRAS[lagnaNakIdx].hi,
      pada: lagnaPada
    },
    moon_summary: {
      sign: moonSign,
      sign_en: moonSignMeta.en,
      sign_hi: moonSignMeta.hi,
      nakshatra_en: moonNak.en,
      nakshatra_hi: moonNak.hi,
      pada: moonPada
    },
    avakahada,
    planets,
    houses,
    d9_chart: {
      lagna_sign: lagnaD9Sign,
      houses: d9Houses
    },
    chandra_chart: {
      lagna_sign: moonSign,
      houses: chandraHouses
    },
    vimshottari_dasha: {
      birth_nakshatra_en: moonNak.en,
      birth_nakshatra_hi: moonNak.hi,
      birth_lord_en: firstDasha.en,
      birth_lord_hi: firstDasha.hi,
      balance_years: Number(balanceYears.toFixed(2)),
      balance_str_en: balanceStr.en,
      balance_str_hi: balanceStr.hi,
      current_mahadasha: currentMaha,
      current_antardasha: currentAntar,
      timeline
    },
    karakas,
    avasthas,
    mangal_dosha: mangalDosha,
    sade_sati: sadeSati,
    transits,
    reports
  };
}

export async function generateKundliReading(chart: KundliResult, language: 'en' | 'hi' = 'hi'): Promise<string> {
  // Always ground strictly in the computed JSON
  if (env.GEMINI_API_KEY) {
    try {
      const prompt = `You are a respectful Vedic Jyotish scholar at Shiv Astro Group.
Write a clear, grounded, non-fatalistic astrological reading in ${language === 'hi' ? 'Hindi (Devanagari)' : 'English'} based STRICTLY on the computed Kundli JSON below.
Rules:
- Never guess, invent, or alter any planetary degree, sign, nakshatra, or dasha date; cite only what is in the JSON.
- Cover: (1) Lagna / Ascendant personality & life direction, (2) Moon Rashi & Janma Nakshatra emotional profile, (3) Notable planetary dignities/conjunctions/retrograde/combust placements, (4) Current Mahadasha & Antardasha themes, and (5) Gentle sattvic guidance.
- Never promise cures or guarantees.

Computed Kundli JSON:
${JSON.stringify({
  meta: chart.meta,
  lagna: chart.lagna,
  moon_summary: chart.moon_summary,
  planets: chart.planets.map((p) => ({
    id: p.id,
    sign: language === 'hi' ? p.sign_hi : p.sign_en,
    dms: p.dms,
    house: p.house,
    nakshatra: `${language === 'hi' ? p.nakshatra_hi : p.nakshatra_en} (Pada ${p.pada})`,
    dignity: p.dignity,
    retrograde: p.is_retrograde,
    combust: p.is_combust
  })),
  current_dasha: {
    mahadasha: chart.vimshottari_dasha.current_mahadasha,
    antardasha: chart.vimshottari_dasha.current_antardasha
  }
})}`;
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return text;
      }
    } catch {
      // Fallback to grounded rule-based reading below
    }
  }

  const maha = chart.vimshottari_dasha.current_mahadasha;
  const antar = chart.vimshottari_dasha.current_antardasha;
  const exalted = chart.planets.filter((p) => p.dignity === 'Exalted' || p.dignity === 'Own');
  const debilitated = chart.planets.filter((p) => p.dignity === 'Debilitated');
  const retro = chart.planets.filter((p) => p.is_retrograde && p.id !== 'Rahu' && p.id !== 'Ketu');
  const combust = chart.planets.filter((p) => p.is_combust);
  const conjunctions = chart.houses.filter((h) => h.planets.length >= 2);
  const mars = chart.planets.find((p) => p.id === 'Mars');
  const isManglik = mars ? [1, 2, 4, 7, 8, 12].includes(mars.house) : false;
  const rahu = chart.planets.find((p) => p.id === 'Rahu');
  const ketu = chart.planets.find((p) => p.id === 'Ketu');
  const careerPlanets = chart.planets.filter((p) => p.house === 10);
  const marriagePlanets = chart.planets.filter((p) => p.house === 7);

  if (language === 'hi') {
    const parts = [
      `• लग्न एवं व्यक्तित्व: ${chart.meta.is_chandra_kundli ? 'जन्म समय अज्ञात होने के कारण यह चंद्र कुंडली पर आधारित है — ' : ''}आपका लग्न ${chart.lagna.sign_hi} (${chart.lagna.dms}) है, जिसके स्वामी ${chart.lagna.lord_hi} हैं। यह जीवन में स्थिर दृष्टिकोण, कर्तव्यनिष्ठा और आत्म-विकास की प्रेरणा दर्शाता है।`,
      `• चंद्र राशि, नक्षत्र एवं नामाक्षर: आपकी चंद्र राशि ${chart.moon_summary.sign_hi} तथा जन्म नक्षत्र ${chart.moon_summary.nakshatra_hi} (चरण ${chart.moon_summary.pada}) है। यह मानसिक संवेदनशीलता, अंतर्ज्ञान और पारिवारिक जुड़ाव को स्पष्ट करता है।`,
      exalted.length
        ? `• शुभ एवं बलवान ग्रह: ${exalted.map((p) => `${p.name_hi} (${p.sign_hi}, भाव ${p.house})`).join(', ')} अपनी उच्च या स्वराशि में स्थित हैं, जो अत्यंत शुभ फलदायक आधार प्रदान करते हैं।`
        : `• ग्रह संतुलन: सभी ग्रह संतुलित भावों में गोचर कर रहे हैं; कर्म और धैर्य से प्रगति के स्पष्ट संकेत हैं।`,
      debilitated.length
        ? `• सावधानी योग्य ग्रह: ${debilitated.map((p) => `${p.name_hi} (भाव ${p.house})`).join(', ')} नीच राशि में हैं — संबंधित विषयों में संयम व मंत्र-दान लाभकारी रहेगा।`
        : '',
      `• करियर एवं कार्यक्षेत्र (दशम भाव): ${careerPlanets.length ? `दशम भाव में ${careerPlanets.map((p) => p.name_hi).join(', ')} स्थित हैं, जो कार्यक्षेत्र में नेतृत्व व प्रतिष्ठा का संकेत देते हैं।` : 'दशम भाव में कोई ग्रह नहीं है; दशमेश की स्थिति और कर्म-निष्ठा से करियर में निरंतर उन्नति होगी।'}`,
      `• विवाह एवं साझेदारी (सप्तम भाव / मंगल विचार): ${marriagePlanets.length ? `सप्तम भाव में ${marriagePlanets.map((p) => p.name_hi).join(', ')} स्थित हैं। ` : ''}${isManglik ? `मंगल भाव ${mars?.house} में होने से मांगलिक विचार लागू होता है — विवाह से पूर्व कुंडली मिलान अवश्य करें।` : 'मंगल अमांगलिक भाव में होने से सामान्यतः मांगलिक दोष प्रभावी नहीं है।'}`,
      conjunctions.length
        ? `• मुख्य ग्रह युतियाँ: ${conjunctions.map((h) => `भाव ${h.house} (${h.sign_hi}) में ${h.planets.map((id) => chart.planets.find((p) => p.id === id)?.name_hi || id).join(' + ')}`).join('; ')}।`
        : '',
      rahu && ketu
        ? `• राहु-केतु अक्ष: राहु भाव ${rahu.house} (${rahu.sign_hi}) और केतु भाव ${ketu.house} (${ketu.sign_hi}) में हैं — यह जीवन की प्रमुख दिशा और आध्यात्मिक अनुभव दर्शाते हैं।`
        : '',
      retro.length || combust.length
        ? `• वक्री / अस्त संकेत: ${[retro.length ? `वक्री: ${retro.map((p) => p.name_hi).join(', ')}` : '', combust.length ? `अस्त: ${combust.map((p) => p.name_hi).join(', ')}` : ''].filter(Boolean).join(' | ')} — इन ग्रहों के विषयों में अतिरिक्त धैर्य और विचारशील निर्णय लाभकारी रहते हैं।`
        : '',
      maha
        ? `• वर्तमान विंशोत्तरी दशा: वर्तमान में ${maha.lord_hi} की महादशा (${maha.start} से ${maha.end})${antar ? ` एवं ${antar.lord_hi} की अंतर्दशा (${antar.start} से ${antar.end})` : ''} चल रही है। यह समय अनुशासन, आध्यात्मिक संतुलन और सचेत कर्म के लिए उपयुक्त है।`
        : '',
      `• विशेष परामर्श: कुंडली के सूक्ष्म फलकथन व उपाय हेतु शिव एस्ट्रो ग्रुप के आचार्य से व्यक्तिगत परामर्श अवश्य लें।`
    ];
    return parts.filter(Boolean).join('\n\n');
  }

  const partsEn = [
    `• Ascendant & Personality: ${chart.meta.is_chandra_kundli ? 'Based on Chandra Kundli (birth time marked unknown) — ' : ''}Your Lagna is ${chart.lagna.sign_en} (${chart.lagna.dms}), ruled by ${chart.lagna.lord_en}. This shapes your core temperament, initiative, and approach to responsibility.`,
    `• Moon Rashi & Janma Nakshatra: Your Moon is placed in ${chart.moon_summary.sign_en} in ${chart.moon_summary.nakshatra_en} (Pada ${chart.moon_summary.pada}), highlighting your emotional rhythm, memory, and intuitive strengths.`,
    exalted.length
      ? `• Key Planetary Strengths: ${exalted.map((p) => `${p.name_en} in ${p.sign_en} (House ${p.house}, ${p.dignity})`).join(', ')} provide strong supportive foundational energy.`
      : `• Planetary Balance: Planets are distributed across signs without extreme exaltation/debilitation, favoring steady, disciplined effort.`,
    debilitated.length
      ? `• Planets Needing Care: ${debilitated.map((p) => `${p.name_en} (House ${p.house})`).join(', ')} are debilitated — patience and mindful remedies help balance these areas.`
      : '',
    `• Career & Karma (10th House): ${careerPlanets.length ? `${careerPlanets.map((p) => p.name_en).join(', ')} occupy your 10th house, indicating visibility and leadership in your profession.` : 'No planets sit directly in the 10th house; career growth flows through the 10th lord and steady karma.'}`,
    `• Marriage & Mangal Dosha (7th House): ${marriagePlanets.length ? `${marriagePlanets.map((p) => p.name_en).join(', ')} are placed in the 7th house. ` : ''}${isManglik ? `Mars in House ${mars?.house} indicates Manglik consideration — proper Kundli matching is advised before marriage.` : 'Mars is in a non-Manglik house, so classical Mangal Dosha is not active.'}`,
    conjunctions.length
      ? `• Planetary Conjunctions: ${conjunctions.map((h) => `House ${h.house} (${h.sign_en}): ${h.planets.join(' + ')}`).join('; ')}.`
      : '',
    rahu && ketu
      ? `• Rahu-Ketu Karmic Axis: Rahu in House ${rahu.house} (${rahu.sign_en}) and Ketu in House ${ketu.house} (${ketu.sign_en}) point to areas of ambition and spiritual detachment.`
      : '',
    retro.length || combust.length
      ? `• Retrograde / Combust Notes: ${[retro.length ? `Retrograde: ${retro.map((p) => p.name_en).join(', ')}` : '', combust.length ? `Combust: ${combust.map((p) => p.name_en).join(', ')}` : ''].filter(Boolean).join(' | ')}. These placements reward patience and deliberate reflection.`
      : '',
    maha
      ? `• Current Vimshottari Dasha: Running ${maha.lord_en} Mahadasha (${maha.start} to ${maha.end})${antar ? ` with ${antar.lord_en} Antardasha (${antar.start} to ${antar.end})` : ''}. Focus on aligned action, mindful communication, and dharmic routine.`
      : '',
    `• Note: For deeper remedial guidance or Muhurat matching, consult an Acharya at Shiv Astro Group.`
  ];
  return partsEn.filter(Boolean).join('\n\n');
}
