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
          { year: '2014', text: 'शिव शंकर ज्योतिष संस्थान के पश्चात शिव राज ग्रुप की स्थापना।' },
          { year: '2015', text: 'संस्थान का संशोधित नाम SHIV ASTRO GROUP – The Astrologer Department of Aryavart रखा गया।' },
          { year: '2026', text: 'ऑनलाइन प्लेटफॉर्म, वेबसाइट एवं एप्लीकेशन के माध्यम से डिजिटल विस्तार।' }
        ]
      : [
          { year: '2014', text: 'Following Shiv Shankar Jyotish Sansthan, established Shiv Raj Group.' },
          { year: '2015', text: 'Renamed and expanded the institution as SHIV ASTRO GROUP – The Astrologer Department of Aryavart.' },
          { year: '2026', text: 'Launched online platform, website, and digital services connecting traditional Sanatan wisdom with modern technology.' }
        ];

  const isHi = locale === 'hi';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="text-center max-w-3xl mx-auto">
        <Heading as="h1" locale={locale} className="text-4xl sm:text-5xl font-bold">
          {t('title')}
        </Heading>
        <p className="mt-3 text-lg text-navy/80">{t('subtitle')}</p>
      </div>

      {/* Founder & Director Biography (Hindi & English) */}
      <section className="bg-pearl border border-gold/45 rounded-2xl p-6 sm:p-10 shadow-soft space-y-5">
        <div className="border-b border-gold/30 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#991B1B]">
              {isHi ? 'संस्थापक एवं निदेशक परिचय' : 'Founder & Director Biography'}
            </p>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mt-1">
              {isHi ? 'आचार्य राजकुमार गौड़ जी की जीवन परिचय एवं जीवनी' : 'Life & Biography of Acharya Rajkumar Gaur Ji'}
            </h2>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-sand text-navy self-start sm:self-center">
            {isHi ? 'जन्म: 10 सितंबर 1998' : 'Born: 10 September 1998'}
          </span>
        </div>

        {isHi ? (
          <div className="space-y-4 text-sm sm:text-base text-navy/90 leading-relaxed">
            <p>
              आचार्य राजकुमार गौड़ जी का जन्म 10 सितंबर 1998 को उत्तर प्रदेश के जनपद अलीगढ़ की बरौली विधानसभा क्षेत्र के ग्राम नगला ब्राह्मण, अमरौली में हुआ। बचपन से ही उनका झुकाव भारतीय संस्कृति, सनातन धर्म, संस्कृत शिक्षा, ज्योतिष एवं प्राचीन भारतीय ज्ञान परंपराओं की ओर रहा।
            </p>
            <p>
              उन्होंने अपनी प्रारंभिक संस्कृत शिक्षा श्री भागीरथी संस्कृत विद्यालय, रामघाट, जनपद बुलंदशहर से प्राप्त की। यहां उन्होंने पूर्व मध्यमा एवं उत्तर मध्यमा की शिक्षा पूर्ण की। उनकी शिक्षा का संबंध उत्तर प्रदेश माध्यमिक शिक्षा परिषद, लखनऊ से रहा। रामघाट स्थित संस्कृत विद्यालय में उन्हें श्री श्यामलाल शास्त्री जी के सानिध्य में गुरु-दीक्षा एवं गुरु-मंत्र प्राप्त हुआ। गुरुजनों के मार्गदर्शन ने उनके जीवन और विचारों को नई दिशा प्रदान की।
            </p>
            <p>
              आचार्य राजकुमार गौड़ जी ने ज्योतिष एवं पंचांग के क्षेत्र में अपना ज्ञान अपने क्षेत्र के निकटवर्ती ग्राम मदनपुर छबीला के विद्वान श्री नारायण प्रसाद वेद्याचार्य जी से प्राप्त किया। उनके सानिध्य में ज्योतिष शास्त्र, पंचांग एवं भारतीय ज्ञान परंपरा के अध्ययन की दिशा में आगे बढ़ने का अवसर मिला। गुरुजनों से प्राप्त शिक्षा और संस्कारों को उन्होंने अपने जीवन का महत्वपूर्ण आधार बनाया।
            </p>
            <p>
              उनकी संस्थागत यात्रा का प्रारंभ सर्वप्रथम शिव शंकर ज्योतिष संस्थान के नाम से हुआ। इसके पश्चात आचार्य राजकुमार गौड़ जी ने वर्ष 2014 में इस कार्य को आगे बढ़ाते हुए शिव राज ग्रुप की स्थापना की। समय के साथ संस्थान के विचार, उद्देश्य एवं कार्यक्षेत्र का विस्तार हुआ।
            </p>
            <p>
              वर्ष 2015 में आचार्य राजकुमार गौड़ जी द्वारा संस्थान का संशोधित नाम <strong>SHIV ASTRO GROUP – The Astrologer Department of Aryavart</strong> रखा गया। इस नाम के माध्यम से उन्होंने ज्योतिष, पंचांग, संस्कृत, सनातन धर्म, प्राचीन भारतीय ज्ञान एवं आर्यावर्त की सांस्कृतिक विरासत को एक व्यापक पहचान देने की परिकल्पना की।
            </p>
            <p>
              SHIV ASTRO GROUP के माध्यम से उनका उद्देश्य प्राचीन सनातन ज्ञान, भारतीय ज्योतिष परंपरा, धार्मिक संस्कारों एवं शास्त्रीय अध्ययन को जन-जन तक पहुंचाना तथा नई पीढ़ी को अपनी सांस्कृतिक विरासत से जोड़ना रहा है।
            </p>
            <p>
              वर्ष 2026 में आचार्य राजकुमार गौड़ जी ने संस्थान को आधुनिक तकनीकी युग से जोड़ने की दिशा में एक नया कदम उठाया। इसके अंतर्गत ऑनलाइन प्लेटफॉर्म, वेबसाइट एवं एप्लीकेशन के माध्यम से संस्थान के कार्यों का विस्तार प्रारंभ किया गया। उनका प्रयास रहा कि पारंपरिक ज्ञान और आधुनिक डिजिटल तकनीक के समन्वय से भारतीय ज्ञान परंपरा को अधिक व्यापक स्तर पर पहुंचाया जा सके।
            </p>
            <p>
              आचार्य राजकुमार गौड़ जी की जीवन यात्रा शिक्षा, गुरु-परंपरा, ज्योतिषीय अध्ययन, संस्थागत निर्माण और डिजिटल विस्तार की एक निरंतर यात्रा है। उन्होंने शिव शंकर ज्योतिष संस्थान से प्रारंभ होकर शिव राज ग्रुप और फिर SHIV ASTRO GROUP तक अपने विचारों एवं कार्यों को विकसित किया। उनकी प्रमुख पहचान SHIV ASTRO GROUP के संस्थापक एवं निदेशक आचार्य राजकुमार गौड़ के रूप में है।
            </p>
            <p>
              उनका संकल्प है कि प्राचीन सनातन धर्म, संस्कृत, ज्योतिष, पंचांग एवं आर्यावर्त की गौरवशाली ज्ञान परंपरा का संरक्षण, संवर्धन और प्रचार-प्रसार आधुनिक माध्यमों के सहयोग से किया जाए।
            </p>
            <div className="pt-3 border-t border-gold/25 font-bold text-navy">
              <p>SHIV ASTRO GROUP — The Astrologer Department of Aryavart</p>
              <p className="text-[#991B1B] mt-0.5">संस्थापक एवं निदेशक: आचार्य राजकुमार गौड़</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-sm sm:text-base text-navy/90 leading-relaxed">
            <p>
              Acharya Rajkumar Gaur Ji was born on 10 September 1998 in Village Nagla Brahman, Amrauli, in the Barauli Assembly constituency of Aligarh district, Uttar Pradesh. From early childhood, he had a deep inclination toward Indian culture, Sanatan Dharma, Sanskrit education, Vedic Astrology (Jyotish), and ancient Indian knowledge traditions.
            </p>
            <p>
              He completed his foundational Sanskrit education at Shri Bhagirathi Sanskrit Vidyalaya, Ramghat, District Bulandshahr, completing Purva Madhyama and Uttar Madhyama under the Uttar Pradesh Madhyamik Shiksha Parishad, Lucknow. At the Ramghat Sanskrit Vidyalaya, he received Guru-Diksha and Guru-Mantra under the guidance of Shri Shyamlal Shastri Ji, whose mentorship gave a new direction to his life and vision.
            </p>
            <p>
              Acharya Rajkumar Gaur Ji acquired his expertise in Jyotish and Panchang from the learned scholar Shri Narayan Prasad Vedyacharya Ji of the nearby village Madanpur Chhabila. Under his tutelage, he deepened his study of astrology, Panchang, and the Indian knowledge tradition, making the teachings and values of his gurus the foundation of his life.
            </p>
            <p>
              His institutional journey began with Shiv Shankar Jyotish Sansthan. Carrying this mission forward, Acharya Rajkumar Gaur Ji founded Shiv Raj Group in 2014, gradually expanding the institution’s vision, purpose, and reach.
            </p>
            <p>
              In 2015, Acharya Rajkumar Gaur Ji renamed and established the organization as <strong>SHIV ASTRO GROUP – The Astrologer Department of Aryavart</strong>, envisioning a unified identity for Vedic astrology, Panchang, Sanskrit, Sanatan Dharma, and the cultural heritage of Aryavart.
            </p>
            <p>
              Through SHIV ASTRO GROUP, his mission has been to bring ancient Sanatan wisdom, Indian astrological traditions, sacred Samskaras, and scriptural study to the masses while connecting the new generation with its cultural heritage.
            </p>
            <p>
              In 2026, Acharya Rajkumar Gaur Ji took a major step toward integrating the institution with the modern digital era by expanding its services through an online platform, website, and mobile application—harmonizing traditional wisdom with modern technology.
            </p>
            <p>
              His life journey is a continuous path of education, Guru-Parampara, astrological research, institution building, and digital expansion—evolving from Shiv Shankar Jyotish Sansthan to Shiv Raj Group and SHIV ASTRO GROUP, where he is widely recognized as Founder &amp; Director.
            </p>
            <p>
              His firm resolve is to preserve, enrich, and propagate Sanatan Dharma, Sanskrit, Jyotish, Panchang, and the glorious knowledge heritage of Aryavart through modern mediums.
            </p>
            <div className="pt-3 border-t border-gold/25 font-bold text-navy">
              <p>SHIV ASTRO GROUP — The Astrologer Department of Aryavart</p>
              <p className="text-[#991B1B] mt-0.5">Founder &amp; Director: Acharya Rajkumar Gaur</p>
            </div>
          </div>
        )}
      </section>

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
