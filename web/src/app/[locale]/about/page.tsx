import Image from 'next/image';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Award, HeartHandshake, Lock, Star } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { assetUrl, fetchApi, getSettingText, pickLang, PublicSettingsMap } from '@/lib/api';
import { Expert } from '@/lib/types';
import { FALLBACK_EXPERTS } from '@/lib/fallbackData';
import { Heading } from '@/components/Heading';

export default async function AboutPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'about' });
  const tHome = await getTranslations({ locale, namespace: 'home' });

  const [settingsRes, expertsRes] = await Promise.all([
    fetchApi<{ settings: PublicSettingsMap }>('/api/settings/public'),
    fetchApi<{ experts: Expert[] }>('/api/experts')
  ]);
  const settings = settingsRes?.settings ?? {};
  const experts = expertsRes?.experts?.length ? expertsRes.experts : FALLBACK_EXPERTS;

  const story = getSettingText(
    settings,
    'about_story',
    locale,
    locale === 'hi'
      ? 'काशी की पावन परंपरा से प्रेरित शिव एस्ट्रो आधुनिक परिवारों तक शास्त्रीय ज्योतिष को सरल और प्रामाणिक रूप में पहुंचाता है।'
      : 'Founded in the sacred tradition of Kashi, ShivAstro brings classical Vedic Jyotish to modern families with honesty and clarity.'
  );
  const mission = getSettingText(
    settings,
    'about_mission',
    locale,
    locale === 'hi'
      ? 'हमारा उद्देश्य भय-मुक्त, शास्त्र-सम्मत और शांत ज्योतिषीय मार्गदर्शन प्रदान करना है।'
      : 'Our mission is to offer calm, fear-free astrological guidance rooted in scripture.'
  );
  const lineage = getSettingText(
    settings,
    'about_lineage',
    locale,
    locale === 'hi'
      ? 'वाराणसी में प्रशिक्षित संस्कृत विद्वानों और ज्योतिषाचार्यों की तीन पीढ़ियों की परंपरा।'
      : 'Three generations of Sanskrit scholars and Jyotishacharyas trained in Varanasi.'
  );

  const timeline =
    locale === 'hi'
      ? [
          { year: '1999', text: 'काशी में पारंपरिक पंचांग एवं कुंडली अध्ययन केंद्र की स्थापना।' },
          { year: '2012', text: 'शास्त्रीय ग्रंथों का प्रकाशन और प्रमाणित रत्न परामर्श सेवा का शुभारंभ।' },
          { year: '2026', text: 'डिजिटल शिव एस्ट्रो मंच द्वारा देश-विदेश में द्विभाषी ऑनलाइन परामर्श।' }
        ]
      : [
          { year: '1999', text: 'Established traditional Kundli and Panchang study center in Varanasi.' },
          { year: '2012', text: 'Expanded into classical Jyotish publishing and lab-certified gemstone guidance.' },
          { year: '2026', text: 'Launched bilingual digital ShivAstro platform serving seekers worldwide.' }
        ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="text-center max-w-3xl mx-auto">
        <Heading as="h1" locale={locale} className="text-4xl sm:text-5xl font-bold">
          {t('title')}
        </Heading>
        <p className="mt-3 text-lg text-navy/80">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="gold-card p-6">
          <h2 className="text-xl font-semibold text-navy mb-3">{t('storyTitle')}</h2>
          <p className="text-sm text-navy/85 leading-relaxed">{story}</p>
        </div>
        <div className="gold-card p-6">
          <h2 className="text-xl font-semibold text-navy mb-3">{t('missionTitle')}</h2>
          <p className="text-sm text-navy/85 leading-relaxed">{mission}</p>
        </div>
        <div className="gold-card p-6">
          <h2 className="text-xl font-semibold text-navy mb-3">{t('lineageTitle')}</h2>
          <p className="text-sm text-navy/85 leading-relaxed">{lineage}</p>
        </div>
      </div>

      {/* Core Values */}
      <section>
        <Heading as="h2" locale={locale} className="text-3xl font-semibold text-center mb-8">
          {t('valuesTitle')}
        </Heading>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="gold-card p-6 text-center">
            <Award className="w-8 h-8 text-gold mx-auto mb-3" />
            <h3 className="font-semibold text-lg text-navy">{t('value1Title')}</h3>
            <p className="text-sm text-navy/80 mt-2">{t('value1Desc')}</p>
          </div>
          <div className="gold-card p-6 text-center">
            <HeartHandshake className="w-8 h-8 text-gold mx-auto mb-3" />
            <h3 className="font-semibold text-lg text-navy">{t('value2Title')}</h3>
            <p className="text-sm text-navy/80 mt-2">{t('value2Desc')}</p>
          </div>
          <div className="gold-card p-6 text-center">
            <Lock className="w-8 h-8 text-gold mx-auto mb-3" />
            <h3 className="font-semibold text-lg text-navy">{t('value3Title')}</h3>
            <p className="text-sm text-navy/80 mt-2">{t('value3Desc')}</p>
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-sand/50 rounded-card p-6 sm:p-10 border border-gold/30">
        <Heading as="h2" locale={locale} className="text-3xl font-semibold text-center mb-8">
          {t('timelineTitle')}
        </Heading>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {timeline.map((item) => (
            <div key={item.year} className="bg-pearl rounded-2xl p-5 border border-gold/30">
              <p className="text-2xl font-bold text-royal font-serifEn">{item.year}</p>
              <p className="text-sm text-navy/85 mt-2">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Meet Experts */}
      <section>
        <Heading as="h2" locale={locale} className="text-3xl font-semibold text-center mb-8">
          {t('meetExperts')}
        </Heading>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {experts.map((ex) => (
            <div key={ex.id} className="gold-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4">
                  <Image
                    src={assetUrl(ex.photoUrl)}
                    alt={pickLang(locale, ex.nameEn, ex.nameHi)}
                    width={72}
                    height={72}
                    className="w-18 h-18 rounded-full object-cover border border-gold/50"
                  />
                  <div>
                    <h3 className="font-semibold text-navy">{pickLang(locale, ex.nameEn, ex.nameHi)}</h3>
                    <p className="text-xs text-royal">{pickLang(locale, ex.specialityEn, ex.specialityHi)}</p>
                    <p className="text-xs text-navy/70 mt-1 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-gold text-gold" /> {ex.rating} • {ex.experienceYears}{' '}
                      {tHome('yearsExp')}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-navy/80 mt-4">{pickLang(locale, ex.bioEn, ex.bioHi)}</p>
              </div>
              <Link
                href={`/talk-to-expert?expert=${ex.id}`}
                className="gold-btn mt-5 py-2.5 rounded-full text-center text-sm min-h-[44px] flex items-center justify-center"
              >
                {tHome('bookNow')}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
