'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Sparkles } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { Heading } from './Heading';
import { RashiEmblem } from './RashiEmblem';

interface RashiItem {
  id: string;
  nameEn: string;
  nameHi: string;
  planetEn: string;
  planetHi: string;
  number: string;
  gemEn: string;
  gemHi: string;
  gemImg: string;
  gemSlug: string;
  dayEn: string;
  dayHi: string;
  traitEn: string;
  traitHi: string;
}

const RASHIS: RashiItem[] = [
  { id: 'aries', nameEn: 'Aries', nameHi: 'मेष', planetEn: 'Mars', planetHi: 'मंगल', number: '9', gemEn: 'Red Coral (Moonga)', gemHi: 'लाल मूंगा', gemImg: '/images/gem-1.jpg', gemSlug: 'natural-burmese-ruby', dayEn: 'Tuesday', dayHi: 'मंगलवार', traitEn: 'Courageous & decisive fire sign.', traitHi: 'साहसी और ऊर्जावान अग्नि तत्व राशि।' },
  { id: 'taurus', nameEn: 'Taurus', nameHi: 'वृषभ', planetEn: 'Venus', planetHi: 'शुक्र', number: '6', gemEn: 'White Pearl / Opal', gemHi: 'मोती / ओपल', gemImg: '/images/gem-2.jpg', gemSlug: 'south-sea-pearl-moti', dayEn: 'Friday', dayHi: 'शुक्रवार', traitEn: 'Steadfast & artistic earth sign.', traitHi: 'स्थिर और कलाप्रेमी पृथ्वी तत्व राशि।' },
  { id: 'gemini', nameEn: 'Gemini', nameHi: 'मिथुन', planetEn: 'Mercury', planetHi: 'बुध', number: '5', gemEn: 'Emerald (Panna)', gemHi: 'पन्ना (एमराल्ड)', gemImg: '/images/gem-3.jpg', gemSlug: 'zambian-emerald-panna', dayEn: 'Wednesday', dayHi: 'बुधवार', traitEn: 'Eloquent & intellectually agile.', traitHi: 'बुद्धिमान और संवाद कुशल राशि।' },
  { id: 'cancer', nameEn: 'Cancer', nameHi: 'कर्क', planetEn: 'Moon', planetHi: 'चंद्र', number: '2', gemEn: 'Natural Pearl (Moti)', gemHi: 'प्राकृतिक मोती', gemImg: '/images/gem-2.jpg', gemSlug: 'south-sea-pearl-moti', dayEn: 'Monday', dayHi: 'सोमवार', traitEn: 'Compassionate & intuitive.', traitHi: 'संवेदनशील और करुणामय राशि।' },
  { id: 'leo', nameEn: 'Leo', nameHi: 'सिंह', planetEn: 'Sun', planetHi: 'सूर्य', number: '1', gemEn: 'Natural Ruby (Manikya)', gemHi: 'प्रामाणिक माणिक्य', gemImg: '/images/gem-1.jpg', gemSlug: 'natural-burmese-ruby', dayEn: 'Sunday', dayHi: 'रविवार', traitEn: 'Dignified & naturally radiant.', traitHi: 'तेजस्वी और उदार सूर्य-शासित राशि।' },
  { id: 'virgo', nameEn: 'Virgo', nameHi: 'कन्या', planetEn: 'Mercury', planetHi: 'बुध', number: '5', gemEn: 'Emerald (Panna)', gemHi: 'पन्ना (एमराल्ड)', gemImg: '/images/gem-3.jpg', gemSlug: 'zambian-emerald-panna', dayEn: 'Wednesday', dayHi: 'बुधवार', traitEn: 'Analytical & disciplined.', traitHi: 'विवेकशील और व्यवस्थित राशि।' },
  { id: 'libra', nameEn: 'Libra', nameHi: 'तुला', planetEn: 'Venus', planetHi: 'शुक्र', number: '6', gemEn: 'Pearl / White Sapphire', gemHi: 'मोती / सफेद पुखराज', gemImg: '/images/gem-2.jpg', gemSlug: 'south-sea-pearl-moti', dayEn: 'Friday', dayHi: 'शुक्रवार', traitEn: 'Harmonious & fair-minded.', traitHi: 'संतुलित और न्यायप्रिय राशि।' },
  { id: 'scorpio', nameEn: 'Scorpio', nameHi: 'वृश्चिक', planetEn: 'Mars', planetHi: 'मंगल', number: '9', gemEn: 'Ruby / Red Coral', gemHi: 'माणिक्य / मूंगा', gemImg: '/images/gem-1.jpg', gemSlug: 'natural-burmese-ruby', dayEn: 'Tuesday', dayHi: 'मंगलवार', traitEn: 'Resilient & deeply perceptive.', traitHi: 'दृढ़निश्चयी और आत्मबल से युक्त राशि।' },
  { id: 'sagittarius', nameEn: 'Sagittarius', nameHi: 'धनु', planetEn: 'Jupiter', planetHi: 'बृहस्पति', number: '3', gemEn: 'Yellow Sapphire (Pukhraj)', gemHi: 'सीलोनी पुखराज', gemImg: '/images/gem-4.jpg', gemSlug: 'ceylon-yellow-sapphire-pukhraj', dayEn: 'Thursday', dayHi: 'गुरुवार', traitEn: 'Philosophical & wisdom-seeking.', traitHi: 'ज्ञानपिपासु और धर्मनिष्ठ राशि।' },
  { id: 'capricorn', nameEn: 'Capricorn', nameHi: 'मकर', planetEn: 'Saturn', planetHi: 'शनि', number: '8', gemEn: 'Emerald / Yellow Sapphire', gemHi: 'पन्ना / पुखराज (परामर्श पश्चात)', gemImg: '/images/gem-3.jpg', gemSlug: 'zambian-emerald-panna', dayEn: 'Saturday', dayHi: 'शनिवार', traitEn: 'Patient & steadily ambitious.', traitHi: 'कर्मठ और धैर्यशील राशि।' },
  { id: 'aquarius', nameEn: 'Aquarius', nameHi: 'कुंभ', planetEn: 'Saturn', planetHi: 'शनि', number: '8', gemEn: 'Emerald / Amethyst', gemHi: 'पन्ना / जमुनिया', gemImg: '/images/gem-3.jpg', gemSlug: 'zambian-emerald-panna', dayEn: 'Saturday', dayHi: 'शनिवार', traitEn: 'Visionary & humanitarian.', traitHi: 'दूरदर्शी और मानवतावादी राशि।' },
  { id: 'pisces', nameEn: 'Pisces', nameHi: 'मीन', planetEn: 'Jupiter', planetHi: 'बृहस्पति', number: '3', gemEn: 'Yellow Sapphire (Pukhraj)', gemHi: 'सीलोनी पुखराज', gemImg: '/images/gem-4.jpg', gemSlug: 'ceylon-yellow-sapphire-pukhraj', dayEn: 'Thursday', dayHi: 'गुरुवार', traitEn: 'Spiritual & gentle-hearted.', traitHi: 'आध्यात्मिक और शांत स्वभाव राशि।' }
];

export function RashiStrip({ locale }: { locale: string }) {
  const t = useTranslations('home');
  const [selected, setSelected] = useState<RashiItem>(RASHIS[0]);

  return (
    <section className="py-9 sm:py-12 bg-sky-soft zodiac-bg border-y border-royal/15">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-6">
          <Heading as="h2" locale={locale} className="text-3xl sm:text-4xl font-semibold">
            {t('rashiTitle')}
          </Heading>
          <p className="mt-1.5 text-navy/75 text-sm sm:text-base">{t('rashiSubtitle')}</p>
        </div>

        {/* Clean 12-Rashi Selector */}
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-2.5 mb-8">
          {RASHIS.map((r) => {
            const active = selected.id === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelected(r)}
                className={`flex flex-col items-center justify-center py-2.5 px-1.5 rounded-2xl border transition-all duration-200 min-h-[76px] ${
                  active
                    ? 'bg-navy text-pearl border-sun shadow-soft-lg scale-[1.04]'
                    : 'bg-pearl text-navy border-royal/15 hover:border-gold hover:bg-pista/60'
                }`}
              >
                <RashiEmblem id={r.id} className="w-8 h-8 mb-1" />
                <span className="text-xs font-semibold">{locale === 'hi' ? r.nameHi : r.nameEn}</span>
              </button>
            );
          })}
        </div>

        {/* Simple, Modern 2-Column Rashi + Suggested Gem Card */}
        <div className="gold-card p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-navy text-pearl flex items-center justify-center shrink-0">
                <RashiEmblem id={selected.id} className="w-9 h-9" />
              </div>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-navy">
                  {locale === 'hi' ? `${selected.nameHi} राशि` : selected.nameEn}
                </h3>
                <p className="text-sm text-navy/75">{locale === 'hi' ? selected.traitHi : selected.traitEn}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl bg-sky-soft border border-royal/15">
                <p className="text-[11px] uppercase tracking-wide text-navy/75 font-medium">{t('rulingPlanet')}</p>
                <p className="text-sm sm:text-base font-bold text-navy mt-0.5">
                  {locale === 'hi' ? selected.planetHi : selected.planetEn}
                </p>
              </div>
              <div className="p-3 rounded-xl bg-pista border border-pista-deep/15">
                <p className="text-[11px] uppercase tracking-wide text-navy/75 font-medium">{t('luckyNumber')}</p>
                <p className="text-sm sm:text-base font-bold text-pista-deep mt-0.5">{selected.number}</p>
              </div>
              <div className="p-3 rounded-xl bg-sky-soft border border-royal/15">
                <p className="text-[11px] uppercase tracking-wide text-navy/75 font-medium">{t('luckyDay')}</p>
                <p className="text-sm sm:text-base font-bold text-navy mt-0.5">
                  {locale === 'hi' ? selected.dayHi : selected.dayEn}
                </p>
              </div>
            </div>

            <Link
              href="/talk-to-expert"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-royal hover:underline"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{locale === 'hi' ? 'अपनी कुंडली के अनुसार सटीक परामर्श लें' : 'Consult an Acharya for your exact Kundli'}</span>
            </Link>
          </div>

          {/* Informative Gemstone & Consultation Guidance Box (No shopping on Home) */}
          <div className="md:col-span-5 bg-gradient-to-br from-pista/70 to-sky-soft rounded-2xl p-4 border border-gold/40 flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-gold/40 bg-pearl shadow-sm">
              <Image
                src={selected.gemImg}
                alt={locale === 'hi' ? selected.gemHi : selected.gemEn}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-pista-deep">
                {locale === 'hi' ? 'राशि अनुसार प्रमुख रत्न' : 'Associated Gemstone'}
              </p>
              <p className="font-bold text-navy text-base truncate mt-0.5">
                {locale === 'hi' ? selected.gemHi : selected.gemEn}
              </p>
              <Link
                href="/kundli"
                className="gold-btn mt-2.5 px-4 py-1.5 rounded-full text-xs inline-flex items-center gap-1.5 min-h-[36px]"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{locale === 'hi' ? 'कुंडली से जांचें' : 'Check in Kundli'}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
