export interface Expert {
  id: number;
  expertCode?: string | null;
  email?: string | null;
  hasLogin?: boolean;
  nameEn: string;
  nameHi: string | null;
  specialityEn: string | null;
  specialityHi: string | null;
  bioEn: string | null;
  bioHi: string | null;
  photoUrl: string | null;
  experienceYears: number;
  languages: string | null;
  whatsapp: string | null;
  rating: string | number;
  featured: boolean;
  active: boolean;
}

export interface EventItem {
  id: number;
  titleEn: string;
  titleHi: string | null;
  descriptionEn: string | null;
  descriptionHi: string | null;
  venueEn: string;
  venueHi: string | null;
  contactPerson: string;
  contactPhone: string;
  eventDate: string;
  featured: boolean;
  active: boolean;
  experts: Array<{
    expert: {
      id: number;
      expertCode?: string | null;
      nameEn: string;
      nameHi: string | null;
      specialityEn?: string | null;
      specialityHi?: string | null;
      photoUrl: string | null;
    };
  }>;
}

export interface KundliPlanet {
  id: string;
  name_en: string;
  name_hi: string;
  abbr_en: string;
  abbr_hi: string;
  longitude: number;
  sign: number;
  sign_en: string;
  sign_hi: string;
  degree_in_sign: number;
  dms: string;
  house: number;
  d9_sign: number;
  nakshatra_index: number;
  nakshatra_en: string;
  nakshatra_hi: string;
  nakshatra_lord: string;
  pada: number;
  speed: number;
  is_retrograde: boolean;
  is_combust: boolean;
  dignity: 'Exalted' | 'Debilitated' | 'Own' | 'Neutral';
  relation_en?: string;
  relation_hi?: string;
}

export interface KundliAvakahada {
  rashi_en: string;
  rashi_hi: string;
  rashi_lord_en: string;
  rashi_lord_hi: string;
  nakshatra_en: string;
  nakshatra_hi: string;
  pada: number;
  nama_akshara: string;
  all_padas_akshara: string[];
  gana_en: string;
  gana_hi: string;
  nadi_en: string;
  nadi_hi: string;
  varna_en: string;
  varna_hi: string;
  yoni_en: string;
  yoni_hi: string;
}

export interface KundliKaraka {
  karak_en: string;
  karak_hi: string;
  sthir_en: string;
  sthir_hi: string;
  chara_en: string;
  chara_hi: string;
  chara_deg: string;
}

export interface KundliAvastha {
  planet_en: string;
  planet_hi: string;
  jagrat_en: string;
  jagrat_hi: string;
  baladi_en: string;
  baladi_hi: string;
  deeptadi_en: string;
  deeptadi_hi: string;
}

export interface KundliTransit {
  id: string;
  name_en: string;
  name_hi: string;
  sign: number;
  sign_en: string;
  sign_hi: string;
  house_from_moon: number;
  house_from_lagna: number;
  degree_in_sign: number;
  dms: string;
  is_retrograde: boolean;
  effect_en: string;
  effect_hi: string;
}

export interface KundliReportTile {
  key: string;
  title_en: string;
  title_hi: string;
  summary_en: string;
  summary_hi: string;
  points_en: string[];
  points_hi: string[];
}

export interface KundliHouse {
  house: number;
  sign: number;
  sign_en: string;
  sign_hi: string;
  lord_en: string;
  lord_hi: string;
  planets: string[];
}

export interface KundliMahadasha {
  lord_en: string;
  lord_hi: string;
  start: string;
  end: string;
  years: number;
  is_current: boolean;
  progress_pct: number;
  antardashas: Array<{
    lord_en: string;
    lord_hi: string;
    start: string;
    end: string;
    years: number;
    is_current: boolean;
  }>;
}

export interface KundliResponse {
  meta: {
    name: string;
    gender?: 'male' | 'female' | 'other';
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
  planets: KundliPlanet[];
  houses: KundliHouse[];
  d9_chart: { lagna_sign: number; houses: KundliHouse[] };
  chandra_chart: { lagna_sign: number; houses: KundliHouse[] };
  vimshottari_dasha: {
    birth_nakshatra_en: string;
    birth_nakshatra_hi: string;
    birth_lord_en: string;
    birth_lord_hi: string;
    balance_years: number;
    balance_str_en?: string;
    balance_str_hi?: string;
    current_mahadasha: { lord_en: string; lord_hi: string; start: string; end: string; progress_pct: number } | null;
    current_antardasha: { lord_en: string; lord_hi: string; start: string; end: string } | null;
    timeline: KundliMahadasha[];
  };
  avakahada?: KundliAvakahada;
  karakas?: KundliKaraka[];
  avasthas?: KundliAvastha[];
  mangal_dosha?: {
    has_dosha: boolean;
    severity_en: string;
    severity_hi: string;
    mars_house_lagna: number;
    mars_house_moon: number;
    cancelled: boolean;
    summary_en: string;
    summary_hi: string;
  };
  sade_sati?: {
    in_sade_sati: boolean;
    phase_en: string;
    phase_hi: string;
    saturn_sign_en: string;
    saturn_sign_hi: string;
    summary_en: string;
    summary_hi: string;
  };
  transits?: KundliTransit[];
  reports?: Record<string, KundliReportTile>;
  reading: string;
  reading_hi?: string;
  reading_en?: string;
  savedId?: number | null;
}

export interface Book {
  id: number;
  titleEn: string;
  titleHi: string | null;
  authorEn: string | null;
  authorHi: string | null;
  descEn: string | null;
  descHi: string | null;
  tocEn?: string | null;
  tocHi?: string | null;
  coverUrl: string | null;
  previewPdfPath?: string | null;
  previewPages: number;
  pages: number | null;
  language: string;
  price: string | number;
  isFree: boolean;
  hasHardCopy: boolean;
  stock: number;
  featured: boolean;
  slug: string;
}

export interface Product {
  id: number;
  nameEn: string;
  nameHi: string | null;
  descEn: string | null;
  descHi: string | null;
  category: string;
  planet: string | null;
  rashi: string | null;
  carat: string | number | null;
  price: string | number;
  stock: number;
  certified: boolean;
  certificateUrl: string | null;
  images: string[] | null;
  featured: boolean;
  slug: string;
}

export interface BlogPost {
  id: number;
  slug: string;
  titleEn: string;
  titleHi: string | null;
  bodyEn: string | null;
  bodyHi: string | null;
  excerptEn: string | null;
  excerptHi: string | null;
  coverUrl: string | null;
  tags: string | null;
  seoTitleEn?: string | null;
  seoTitleHi?: string | null;
  seoDescEn?: string | null;
  seoDescHi?: string | null;
  createdAt: string;
}

export interface Testimonial {
  id: number;
  name: string;
  city: string | null;
  textEn: string;
  textHi: string | null;
  rating: number;
  photoUrl: string | null;
}
