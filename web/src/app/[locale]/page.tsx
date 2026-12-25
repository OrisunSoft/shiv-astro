import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Star, ArrowRight, Calendar, MapPin, Phone, User, Sparkles } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { assetUrl, fetchApi, getSettingText, pickLang, PublicSettingsMap } from '@/lib/api';
import { BlogPost, EventItem, Testimonial } from '@/lib/types';
import {
  FALLBACK_BLOG,
  FALLBACK_TESTIMONIALS
} from '@/lib/fallbackData';
import { HeroSection } from '@/components/HeroSection';
import { Heading } from '@/components/Heading';
import { AcharyaBannerSection, ServicesSection } from '@/components/ServicesAndBanner';
import { MobileAppExtensionBanner } from '@/components/MobileAppExtensionBanner';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'home' });
  const tFloat = await getTranslations({ locale, namespace: 'floating' });

  const [settingsRes, eventsRes, testimonialsRes, blogRes] = await Promise.all([
    fetchApi<{ settings: PublicSettingsMap }>('/api/settings/public'),
    fetchApi<{ events: EventItem[] }>('/api/events?featured=true'),
    fetchApi<{ testimonials: Testimonial[] }>('/api/testimonials?featured=true'),
    fetchApi<{ posts: BlogPost[] }>('/api/blog?limit=3')
  ]);

  const settings = settingsRes?.settings ?? {};
  const events = (eventsRes?.events ?? []).slice(0, 4);
  const testimonials = (testimonialsRes?.testimonials?.length ? testimonialsRes.testimonials : FALLBACK_TESTIMONIALS).slice(0, 4);
  const posts = (blogRes?.posts?.length ? blogRes.posts : FALLBACK_BLOG).slice(0, 3);
  const isHi = locale === 'hi';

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
      num: '13+',
      label: locale === 'hi' ? 'वर्षों का अनुभव (2014 से)' : 'Years Experience (Since 2014)'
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

      {/* 2. Our Sacred & Astrological Services (हमारी सेवाएँ) */}
      <ServicesSection locale={locale} />

      {/* 3. Trust Strip (Light Sky Blue tint) */}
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

      {/* 5. Janam Kundli & Upcoming Events */}
      <section className="py-9 sm:py-11 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Janam Kundli Highlight */}
        <div className="bg-gradient-to-r from-[#FAF8F5] via-pearl to-sky-soft/60 border border-gold/45 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-soft">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-royal">
              <Sparkles className="w-4 h-4 text-gold-dark" />
              {isHi ? 'स्विस एफेमेरिस आधारित' : 'Swiss Ephemeris Powered'}
            </span>
            <Heading as="h2" locale={locale} className="text-2xl sm:text-3xl font-bold">
              {isHi ? 'निःशुल्क वैदिक जन्म कुंडली बनाएं' : 'Generate Your Vedic Janam Kundli'}
            </Heading>
            <p className="text-sm text-navy/80 leading-relaxed">
              {isHi
                ? 'सटीक लाहिड़ी अयनांश गणना के साथ लग्न (D1), नवांश (D9), चंद्र कुंडली (उत्तर एवं दक्षिण भारतीय SVG चार्ट), ग्रह अंश तालिका, 120-वर्षीय विंशोत्तरी दशा और ज्योतिषीय विश्लेषण तुरंत प्राप्त करें।'
                : 'Get exact Lahiri Ayanamsa calculations, interactive North & South Indian SVG charts (D1, D9, Chandra), planetary degrees, 120-year Vimshottari Dasha, and grounded Vedic insights.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/login"
              className="gold-btn px-6 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2 min-h-[46px]"
            >
              {isHi ? 'लॉगिन करें व कुंडली बनाएं' : 'Login to Generate Kundli'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/signup"
              className="px-5 py-3 rounded-full border border-royal/30 bg-pearl text-royal text-sm font-semibold hover:bg-sky-soft/40 min-h-[46px] inline-flex items-center"
            >
              {isHi ? 'नया खाता बनाएं' : 'Create Account'}
            </Link>
          </div>
        </div>

        {/* Upcoming Events */}
        {events.length > 0 && (
          <div>
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <Heading as="h2" locale={locale} className="text-3xl font-semibold">
                  {isHi ? 'आगामी कार्यक्रम एवं अनुष्ठान' : 'Upcoming Events & Shivirs'}
                </Heading>
                <p className="text-sm text-navy/75 mt-1">
                  {isHi ? 'कथा, अनुष्ठान एवं प्रत्यक्ष परामर्श शिविर' : 'Sacred Katha, Anushthan & in-person consultation camps'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.map((ev) => (
                <div key={ev.id} className="gold-card p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-soft text-royal text-xs font-semibold">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(ev.eventDate).toLocaleString(isHi ? 'hi-IN' : 'en-IN', {
                          dateStyle: 'medium',
                          timeStyle: 'short'
                        })}
                      </span>
                    </div>
                    <h3 className="font-heading text-xl font-bold text-navy">
                      {pickLang(locale, ev.titleEn, ev.titleHi)}
                    </h3>
                    {(ev.descriptionEn || ev.descriptionHi) && (
                      <p className="text-xs sm:text-sm text-navy/80 line-clamp-2">
                        {pickLang(locale, ev.descriptionEn, ev.descriptionHi)}
                      </p>
                    )}
                    <div className="text-xs space-y-1.5 pt-2 border-t border-gold/20 text-navy/85">
                      <p className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gold-dark shrink-0 mt-0.5" />
                        <span>{pickLang(locale, ev.venueEn, ev.venueHi)}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <User className="w-4 h-4 text-royal shrink-0" />
                        <span>
                          {isHi ? 'संपर्क:' : 'Contact:'} <strong>{ev.contactPerson}</strong>
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-emerald shrink-0" />
                        <a href={`tel:${ev.contactPhone}`} className="text-royal font-semibold hover:underline">
                          {ev.contactPhone}
                        </a>
                      </p>
                    </div>
                  </div>

                  {ev.experts?.length > 0 && (
                    <div className="pt-3 border-t border-gold/20 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold text-navy/65">
                        {isHi ? 'विशेषज्ञ:' : 'Experts:'}
                      </span>
                      {ev.experts.map(({ expert }) => (
                        <span
                          key={expert.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-ivory border border-gold/30 text-[11px] font-semibold text-navy"
                        >
                          {expert.photoUrl && (
                            <Image
                              src={assetUrl(expert.photoUrl)}
                              alt={expert.nameEn}
                              width={18}
                              height={18}
                              className="w-4 h-4 rounded-full object-cover"
                            />
                          )}
                          {pickLang(locale, expert.nameEn, expert.nameHi)}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 5b. Mobile App & Browser Extension Download (Middle of Home Page) */}
      <MobileAppExtensionBanner locale={locale} />

      {/* 5c. Sales Agent Recruitment Program */}
      <section className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#991B1B]">
              {isHi ? 'ज्योतिष विशेषज्ञ जोड़ें – शिव एस्ट्रो ग्रुप से जुड़ें' : 'Onboard Experts • Join Our Team'}
            </span>
            <Heading as="h2" locale={locale} className="text-3xl sm:text-4xl font-bold mt-1">
              {isHi ? 'Sales Agent Recruitment Program' : 'Sales Agent Recruitment Program'}
            </Heading>
            <p className="text-sm text-navy/80 mt-1">
              {isHi
                ? 'प्रतिदिन 4 पॉइंट (साप्ताहिक 28 / मासिक 120 पॉइंट) लक्ष्य — प्रत्येक सफल विशेषज्ञ रजिस्ट्रेशन पर 1 पॉइंट!'
                : 'Daily Target: 4 Points (28 Weekly / 120 Monthly) — Earn 1 point per accepted expert registration!'}
            </p>
          </div>
          <Link
            href="/sales-agent"
            className="gold-btn px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0"
          >
            <span>{isHi ? 'पूरा विवरण एवं आवेदन देखें' : 'View Details & Apply'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            '/images/sales/sales-agent-1.jpg',
            '/images/sales/sales-agent-2.jpg',
            '/images/sales/sales-agent-3.jpg'
          ].map((src, idx) => (
            <Link
              key={src}
              href="/sales-agent"
              className="bg-pearl border border-gold/45 rounded-2xl overflow-hidden shadow-soft hover:shadow-md transition-shadow block"
            >
              <Image
                src={src}
                alt={`Sales Agent Recruitment ${idx + 1}`}
                width={900}
                height={600}
                className="w-full h-auto object-cover"
              />
            </Link>
          ))}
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

      {/* 9. Final CTA (Editorial Obsidian Luxury Band) */}
      <section className="py-8 sm:py-11 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="rounded-3xl bg-[#141413] text-[#FBF9F6] p-8 sm:p-12 border border-[#141413] shadow-soft-lg relative overflow-hidden">
          <div className="relative z-10">
            <h2 className="font-serifEn text-3xl sm:text-4xl font-semibold text-[#FBF9F6]">
              {t('finalCtaTitle')}
            </h2>
            <p className="mt-3 text-[#D6D3D1] max-w-xl mx-auto">{t('finalCtaDesc')}</p>
            <Link
              href="/talk-to-expert"
              className="mt-6 px-8 py-3.5 rounded-full text-base font-bold inline-flex items-center justify-center min-h-[48px] bg-[#991B1B] hover:bg-[#7F1D1D] text-white transition-colors shadow-lg"
            >
              {t('finalCtaBtn')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
