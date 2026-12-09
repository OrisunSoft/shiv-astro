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
    current_mahadasha: { lord_en: string; lord_hi: string; start: string; end: string; progress_pct: number } | null;
    current_antardasha: { lord_en: string; lord_hi: string; start: string; end: string } | null;
    timeline: KundliMahadasha[];
  };
  reading: string;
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
