import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Star, ShieldCheck, BookOpen, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { assetUrl, fetchApi, getSettingText, pickLang, PublicSettingsMap } from '@/lib/api';
import { BlogPost, Book, Expert, Product, Testimonial } from '@/lib/types';
import {
  FALLBACK_BLOG,
  FALLBACK_BOOKS,
  FALLBACK_EXPERTS,
  FALLBACK_PRODUCTS,
  FALLBACK_TESTIMONIALS
} from '@/lib/fallbackData';
import { HeroSection } from '@/components/HeroSection';
import { RashiStrip } from '@/components/RashiStrip';
import { Heading } from '@/components/Heading';
import { MotionReveal } from '@/components/MotionReveal';
import { SmoothCarousel } from '@/components/SmoothCarousel';
import { AcharyaBannerSection, ServicesSection } from '@/components/ServicesAndBanner';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const tBooks = await getTranslations({ locale, namespace: 'books' });
  const tShop = await getTranslations({ locale, namespace: 'shop' });
  const tFloat = await getTranslations({ locale, namespace: 'floating' });

  const [settingsRes, expertsRes, productsRes, booksRes, testimonialsRes, blogRes] = await Promise.all([
    fetchApi<{ settings: PublicSettingsMap }>('/api/settings/public'),
    fetchApi<{ experts: Expert[] }>('/api/experts?featured=true'),
    fetchApi<{ products: Product[] }>('/api/products'),
    fetchApi<{ books: Book[] }>('/api/books'),
    fetchApi<{ testimonials: Testimonial[] }>('/api/testimonials?featured=true'),
    fetchApi<{ posts: BlogPost[] }>('/api/blog?limit=3')
  ]);

  const settings = settingsRes?.settings ?? {};
  const experts = (expertsRes?.experts?.length ? expertsRes.experts : FALLBACK_EXPERTS).slice(0, 3);
  const products = productsRes?.products?.length ? productsRes.products : FALLBACK_PRODUCTS;
  const books = booksRes?.books?.length ? booksRes.books : FALLBACK_BOOKS;
  const testimonials = (testimonialsRes?.testimonials?.length ? testimonialsRes.testimonials : FALLBACK_TESTIMONIALS).slice(0, 4);
  const posts = (blogRes?.posts?.length ? blogRes.posts : FALLBACK_BLOG).slice(0, 3);

  const headline = getSettingText(
    settings,
    'hero_headline',
    locale,
    locale === 'hi'
      ? 'ज्योतिष ही नहीं... सही मार्गदर्शन भी।'
      : 'Not Just Astrology... The Right Guidance Too.'
  );
  const subline = getSettingText(
    settings,
    'hero_subline',
    locale,
    locale === 'hi'
      ? 'शिव एस्ट्रो ग्रुप (द एस्ट्रोलॉजर डिपार्टमेंट ऑफ आर्यावर्त) — निदेशक: आचार्य राजकुमार गौड़। विवाह, मूल ग्रह शांति, कालसर्प व पितृ दोष निवारण विशेषज्ञ।'
      : 'Shiv Astro Group (The Astrologer Department Of Aryavart) — Director: Acharya Rajkumar Gaur. Marriage, Mool Graha Shanti, Kaalsarp & Pitra Dosha Specialists.'
  );
  const videoUrl = assetUrl(settings?.hero_video_url?.value || '/assets/hero-video.mp4');
  const waNum = (settings?.whatsapp_number?.value || '919027120851').replace(/\D/g, '');
  const waHref = `https://wa.me/${waNum.length === 10 ? `91${waNum}` : waNum}?text=${encodeURIComponent(
    tFloat('whatsappGreeting')
  )}`;

  const trustItems = [
    {
      num: settings?.trust_years?.value || '25+',
      label: getSettingText(settings, 'trust_years', locale, locale === 'hi' ? 'वर्षों की परंपरा' : 'Years of Lineage')
    },
    {
      num: settings?.trust_consultations?.value || '18,500+',
      label: getSettingText(settings, 'trust_consultations', locale, locale === 'hi' ? 'परामर्श पूर्ण' : 'Consultations Guided')
    },
    {
      num: settings?.trust_languages?.value || (locale === 'hi' ? 'हिंदी एवं अंग्रेजी' : 'Hindi & English'),
      label: getSettingText(settings, 'trust_languages', locale, locale === 'hi' ? 'भाषाएं' : 'Languages Spoken')
    },
    {
      num: settings?.trust_gems?.value || '100% Lab',
      label: getSettingText(settings, 'trust_gems', locale, locale === 'hi' ? 'प्रमाणित रत्न' : 'Certified Gemstones')
    }
  ];

  return (
    <div>
      {/* 1. Hero */}
      <HeroSection locale={locale} headline={headline} subline={subline} videoUrl={videoUrl} waHref={waHref} />

      {/* 1B. Full-Width Acharya Rajkumar Gaur Banner Cover */}
      <AcharyaBannerSection locale={locale} />

      {/* 2. Trust Strip (Light Sky Blue tint) */}
      <section className="bg-sky/70 border-b border-royal/15 py-5 sm:py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 text-center">
          {trustItems.map((item, idx) => (
            <div key={idx} className="bg-pearl/90 rounded-2xl p-4 border border-royal/15 shadow-soft">
              <p className="text-2xl sm:text-3xl font-bold text-navy font-serifEn">{item.num}</p>
              <p className="text-sm text-navy/80 mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Our Experts */}
      <MotionReveal>
      <section className="py-9 sm:py-11 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <Heading as="h2" locale={locale} className="text-3xl sm:text-4xl font-semibold">
              {t('expertsTitle')}
            </Heading>
            <p className="mt-2 text-navy/75">{t('expertsSubtitle')}</p>
          </div>
          <Link href="/talk-to-expert" className="text-royal font-semibold inline-flex items-center gap-1 hover:underline">
            {t('viewAllExperts')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {experts.map((ex) => (
            <div key={ex.id} className="gold-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4">
                  <Image
                    src={assetUrl(ex.photoUrl)}
                    alt={pickLang(locale, ex.nameEn, ex.nameHi)}
                    width={80}
                    height={80}
                    className="w-20 h-20 rounded-full object-cover border-2 border-gold/50 shrink-0"
                  />
                  <div>
                    <h3 className="text-lg font-semibold text-navy">{pickLang(locale, ex.nameEn, ex.nameHi)}</h3>
                    <p className="text-sm text-royal font-medium">{pickLang(locale, ex.specialityEn, ex.specialityHi)}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-navy/75">
                      <span>{ex.experienceYears} {t('yearsExp')}</span>
                      <span className="inline-flex items-center gap-1 text-gold font-semibold">
                        <Star className="w-3.5 h-3.5 fill-gold text-gold" /> {ex.rating}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="mt-4 text-sm text-navy/80 line-clamp-2">{pickLang(locale, ex.bioEn, ex.bioHi)}</p>
              </div>
              <Link
                href={`/talk-to-expert?expert=${ex.id}`}
                className="gold-btn mt-5 w-full py-2.5 rounded-full text-center text-sm min-h-[44px] flex items-center justify-center"
              >
                {t('bookNow')}
              </Link>
            </div>
          ))}
        </div>
      </section>
      </MotionReveal>

      {/* 4. Rashi Strip */}
      <RashiStrip locale={locale} />

      {/* 4B. Our Services (हमारी सेवाएँ) */}
      <ServicesSection locale={locale} />

      {/* 5. Featured Gems & Books */}
      <section className="py-9 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Featured Gems */}
        <div>
          <div className="flex items-end justify-between gap-4 mb-5">
            <Heading as="h2" locale={locale} className="text-3xl font-semibold">
              {t('featuredGems')}
            </Heading>
            <Link href="/shop" className="text-royal font-semibold inline-flex items-center gap-1 hover:underline text-sm">
              {t('viewShop')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <SmoothCarousel label={t('featuredGems')}>
            {products.map((p) => {
              const firstImg = Array.isArray(p.images) && p.images[0] ? p.images[0] : null;
              return (
                <Link
                  key={p.id}
                  href={`/shop/${p.slug}`}
                  className="gold-card p-4 w-[250px] sm:w-[270px] shrink-0 snap-start flex flex-col justify-between group"
                >
                  <div>
                    <div className="relative aspect-square rounded-xl overflow-hidden bg-sky-soft mb-3 border border-royal/10">
                      <Image
                        src={assetUrl(firstImg)}
                        alt={pickLang(locale, p.nameEn, p.nameHi)}
                        fill
                        className="object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                      {p.certified && (
                        <span className="absolute top-2.5 left-2.5 bg-emerald text-pearl text-xs px-2.5 py-1 rounded-full inline-flex items-center gap-1 shadow-sm">
                          <ShieldCheck className="w-3.5 h-3.5" /> {tShop('certified')}
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-navy text-base line-clamp-2">{pickLang(locale, p.nameEn, p.nameHi)}</h3>
                    <p className="text-xs text-royal font-medium mt-1">
                      {p.planet} {p.rashi ? `• ${p.rashi}` : ''} {p.carat ? `• ${p.carat} ct` : ''}
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-royal/10 flex items-center justify-between gap-2">
                    <p className="text-lg font-bold text-navy">₹{Number(p.price).toLocaleString('en-IN')}</p>
                    <span className="gold-btn px-3.5 py-1.5 rounded-full text-xs inline-flex items-center">
                      {tShop('enquireBuy')}
                    </span>
                  </div>
                </Link>
              );
            })}
          </SmoothCarousel>
        </div>

        {/* Featured Books */}
        <div>
          <div className="flex items-end justify-between gap-4 mb-8">
            <Heading as="h2" locale={locale} className="text-3xl font-semibold">
              {t('featuredBooks')}
            </Heading>
            <Link href="/books" className="text-royal font-semibold inline-flex items-center gap-1 hover:underline text-sm">
              {t('viewBooks')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <SmoothCarousel label={t('featuredBooks')}>
            {books.map((b) => (
              <Link
                key={b.id}
                href={`/books/${b.slug}`}
                className="gold-card overflow-hidden w-[210px] sm:w-[240px] shrink-0 snap-start flex flex-col justify-between group"
              >
                <div>
                  <div className="relative w-full aspect-[2/3] overflow-hidden bg-sky-soft">
                    <Image
                      src={assetUrl(b.coverUrl)}
                      alt={pickLang(locale, b.titleEn, b.titleHi)}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-2.5 left-2.5 text-[11px] px-2.5 py-0.5 rounded-full bg-pearl/95 text-navy font-semibold inline-flex items-center gap-1 shadow-sm">
                      <BookOpen className="w-3 h-3 text-royal" /> {tBooks('pdfBadge')}
                    </span>
                  </div>
                  <div className="p-4 pb-2">
                    <span className="inline-block text-[11px] px-2.5 py-0.5 rounded-full bg-pista text-pista-deep font-semibold mb-1.5">
                      {b.isFree ? tBooks('free') : `₹${Number(b.price).toLocaleString('en-IN')}`}
                    </span>
                    <h3 className="font-bold text-navy text-base leading-snug line-clamp-2">{pickLang(locale, b.titleEn, b.titleHi)}</h3>
                    <p className="text-xs text-navy/65 mt-1 truncate">{pickLang(locale, b.authorEn, b.authorHi)}</p>
                  </div>
                </div>
                <div className="px-4 pb-4 pt-2">
                  <span className="gold-btn w-full py-2 rounded-full text-xs flex items-center justify-center">
                    {b.isFree ? tBooks('downloadFree') : tShop('enquireBuy')}
                  </span>
                </div>
              </Link>
            ))}
          </SmoothCarousel>
        </div>
      </section>

      {/* 6. How It Works (Pista Green calm section) */}
      <section className="py-9 sm:py-12 bg-pista/70 border-y border-pista-deep/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Heading as="h2" locale={locale} className="text-3xl sm:text-4xl font-semibold text-center mb-7">
            {t('howItWorksTitle')}
          </Heading>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: t('step1Title'), desc: t('step1Desc') },
              { title: t('step2Title'), desc: t('step2Desc') },
              { title: t('step3Title'), desc: t('step3Desc') }
            ].map((s, i) => (
              <div key={i} className="pista-card p-6 text-center">
                <div className="w-10 h-10 rounded-full bg-sun/80 text-navy font-bold flex items-center justify-center mx-auto mb-3 border border-gold/50">
                  {i + 1}
                </div>
                <h3 className="text-lg font-semibold text-navy">{s.title}</h3>
                <p className="mt-2 text-sm text-navy/80 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-9 sm:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Heading as="h2" locale={locale} className="text-3xl font-semibold text-center mb-7">
            {t('testimonialsTitle')}
          </Heading>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((item) => (
              <div key={item.id} className="gold-card p-6 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-gold text-gold" />
                    ))}
                  </div>
                  <p className="text-sm text-navy/85 leading-relaxed">“{pickLang(locale, item.textEn, item.textHi)}”</p>
                </div>
                <div className="mt-4 pt-3 border-t border-gold/20">
                  <p className="text-sm font-semibold text-navy">{item.name}</p>
                  {item.city && <p className="text-xs text-navy/65">{item.city}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 8. Latest Blog Posts */}
      {posts.length > 0 && (
        <section className="py-9 sm:py-11 bg-sand/40 border-t border-gold/25">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Heading as="h2" locale={locale} className="text-3xl font-semibold mb-6">
              {t('blogTitle')}
            </Heading>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {posts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="gold-card overflow-hidden group">
                  <div className="relative h-48 bg-sky-soft overflow-hidden">
                    <Image
                      src={assetUrl(post.coverUrl)}
                      alt={pickLang(locale, post.titleEn, post.titleHi)}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5">
                    {post.tags && (
                      <span className="inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky text-royal mb-2">
                        {post.tags.split(',')[0]}
                      </span>
                    )}
                    <h3 className="font-bold text-navy text-lg line-clamp-2">{pickLang(locale, post.titleEn, post.titleHi)}</h3>
                    <p className="mt-2 text-sm text-navy/75 line-clamp-2">{pickLang(locale, post.excerptEn, post.excerptHi)}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-royal group-hover:underline">
                      {t('readMore')} <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. Final CTA */}
      <section className="py-8 sm:py-11 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="gold-card p-8 sm:p-12 zodiac-bg">
          <Heading as="h2" locale={locale} className="text-3xl sm:text-4xl font-semibold">
            {t('finalCtaTitle')}
          </Heading>
          <p className="mt-3 text-navy/80 max-w-xl mx-auto">{t('finalCtaDesc')}</p>
          <Link
            href="/talk-to-expert"
            className="gold-btn mt-6 px-8 py-3.5 rounded-full text-base inline-flex items-center justify-center min-h-[48px]"
          >
            {t('finalCtaBtn')}
          </Link>
        </div>
      </section>
    </div>
  );
}
