'use client';

import Image from 'next/image';
import { BookOpen, Flame, HeartHandshake, ScrollText, Sparkles, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Heading } from './Heading';
import { MotionReveal } from './MotionReveal';

export function AcharyaBannerSection({ locale }: { locale: string }) {
  return (
    <section className="bg-gradient-to-b from-[#FFFCF5] via-sky-soft/60 to-pista/40 border-b border-gold/30 py-4 sm:py-6">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-4">
        {/* Invocations Strip */}
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-xs sm:text-sm font-semibold text-navy/85 text-center">
          <span>|| जय श्री कृष्ण ||</span>
          <span className="text-gold">•</span>
          <span>|| ॐ नमः शिवाय ||</span>
          <span className="text-gold">•</span>
          <span>|| हर हर महादेव ||</span>
          <span className="hidden sm:inline text-gold">•</span>
          <span className="hidden sm:inline text-royal">|| धर्मो रक्षति रक्षितः ||</span>
        </div>

        {/* Full-Width Responsive Banner Cover (cleanly framed so zero text/portrait crops on mobile or desktop) */}
        <MotionReveal>
          <div className="relative w-full overflow-hidden rounded-2xl border-2 border-gold/55 shadow-soft-lg bg-[#FFF8E7]">
            <Image
              src="/images/acharya-banner.jpg"
              alt={
                locale === 'hi'
                  ? 'आचार्य राजकुमार गौड़ - शिव एस्ट्रो ग्रुप, हमारी सेवाएँ'
                  : 'Acharya Rajkumar Gaur - Shiv Astro Group Services Banner'
              }
              width={1600}
              height={900}
              className="w-full h-auto object-contain block"
              priority
            />
          </div>
        </MotionReveal>

        {/* Organization Tagline Strip */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-pearl/90 border border-royal/15 rounded-2xl px-4 sm:px-6 py-3.5 shadow-soft text-center sm:text-left">
          <div>
            <p className="text-sm sm:text-base font-bold text-navy">
              {locale === 'hi'
                ? 'शिव एस्ट्रो ग्रुप — द एस्ट्रोलॉजर डिपार्टमेंट ऑफ आर्यावर्त'
                : 'Shiv Astro Group — The Astrologer Department Of Aryavart'}
            </p>
            <p className="text-xs sm:text-sm text-royal font-medium mt-0.5">
              {locale === 'hi'
                ? 'निदेशक: आचार्य राजकुमार गौड़ • || ज्ञान • सेवा • समाधान ||'
                : 'Director: Acharya Rajkumar Gaur • Knowledge • Service • Solution'}
            </p>
          </div>
          <Link
            href="/talk-to-expert"
            className="gold-btn px-5 py-2.5 rounded-full text-xs sm:text-sm inline-flex items-center gap-1.5 shrink-0 min-h-[40px]"
          >
            <span>{locale === 'hi' ? 'आज ही संपर्क करें' : 'Contact Today'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

const SERVICE_GROUPS = [
  {
    icon: ScrollText,
    titleHi: 'कुंडली व ज्योतिष',
    titleEn: 'Kundli & Jyotish',
    itemsHi: ['जन्म कुंडली मिलान एवं जन्म-पत्रिका निर्माण', 'जन्म कुंडली विश्लेषण', 'कुंडली PDF भी उपलब्ध (ऑनलाइन सेवा)'],
    itemsEn: ['Kundli Matching & Janam-Patrika Creation', 'Detailed Birth Chart Analysis', 'Digital Kundli PDF Available (Online)']
  },
  {
    icon: Flame,
    titleHi: 'दोष निवारण एवं शांति पूजा',
    titleEn: 'Dosha Nivaran & Shanti Puja',
    itemsHi: ['मूल ग्रह शांति', 'कालसर्प दोष निवारण', 'पितृ दोष शांति', 'नवग्रह शांति पाठ'],
    itemsEn: ['Mool Graha Shanti', 'Kaalsarp Dosha Nivaran', 'Pitra Dosha Shanti', 'Navagraha Shanti Path']
  },
  {
    icon: HeartHandshake,
    titleHi: 'संस्कार व अनुष्ठान',
    titleEn: 'Sanskar & Anushthan',
    itemsHi: ['विवाह एवं अन्य मांगलिक कार्य', 'नामकरण संस्कार', 'मुहूर्त एवं शुभ कार्य निर्धारण', 'समस्त धार्मिक अनुष्ठान (जप, पाठ)'],
    itemsEn: ['Marriage & Mangalik Ceremonies', 'Namakaran Sanskar', 'Auspicious Muhurta Selection', 'All Vedic Japa, Path & Rituals']
  },
  {
    icon: BookOpen,
    titleHi: 'कथा एवं प्रवचन',
    titleEn: 'Katha & Pravachan',
    itemsHi: ['सुंदरकांड पाठ व कथा', 'रामकथा एवं श्रीमद्भागवत कथा', 'एक शाम बिहारी जी के नाम'],
    itemsEn: ['Sunderkand Path & Katha', 'Ramkatha & Shrimad Bhagwat Katha', 'Ek Shaam Bihari Ji Ke Naam']
  },
  {
    icon: Sparkles,
    titleHi: 'अध्यात्म, वास्तु व ऑनलाइन सेवा',
    titleEn: 'Spirituality, Vastu & Online',
    itemsHi: ['साधना, योग एवं सिद्धि', 'वास्तु दोष निवारण', 'ऑनलाइन परामर्श (WhatsApp / कॉल)'],
    itemsEn: ['Sadhana, Yoga & Siddhi Guidance', 'Vastu Dosha Nivaran', 'Online Consultation (WhatsApp / Call)']
  }
];

export function ServicesSection({ locale }: { locale: string }) {
  return (
    <MotionReveal>
      <section className="py-9 sm:py-12 bg-pista/45 border-y border-pista-deep/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-7">
            <p className="text-xs font-bold uppercase tracking-widest text-royal mb-2">
              {locale === 'hi' ? '|| ज्ञान • सेवा • समाधान ||' : 'Knowledge • Service • Solution'}
            </p>
            <Heading as="h2" locale={locale} className="text-3xl sm:text-4xl font-semibold">
              {locale === 'hi' ? 'हमारी धार्मिक एवं ज्योतिषीय सेवाएँ' : 'Our Sacred & Astrological Services'}
            </Heading>
            <p className="mt-2 text-sm sm:text-base text-navy/80">
              {locale === 'hi'
                ? 'ज्योतिष ही नहीं... सही मार्गदर्शन भी। धर्म, ज्योतिष एवं अध्यात्म से जुड़ने के लिए आज ही संपर्क करें।'
                : 'Not just astrology... the right guidance too. Connect with Dharma, Jyotish, and Spirituality today.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICE_GROUPS.map((grp, i) => {
              const Icon = grp.icon;
              const items = locale === 'hi' ? grp.itemsHi : grp.itemsEn;
              return (
                <div key={i} className="gold-card p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-sky-soft border border-royal/20 text-royal flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold text-navy">
                        {locale === 'hi' ? grp.titleHi : grp.titleEn}
                      </h3>
                    </div>
                    <ul className="space-y-2 text-sm text-navy/85">
                      {items.map((it, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-gold mt-2 shrink-0" />
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    href="/talk-to-expert"
                    className="mt-5 text-xs font-bold text-royal hover:underline inline-flex items-center gap-1"
                  >
                    <span>{locale === 'hi' ? 'परामर्श / बुकिंग करें' : 'Book / Enquire'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </MotionReveal>
  );
}
