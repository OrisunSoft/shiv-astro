export interface Expert {
  id: number;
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
