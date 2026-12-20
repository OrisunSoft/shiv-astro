import Image from 'next/image';
import NextLink from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Phone, MapPin, Mail, Globe } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { assetUrl, getSettingText, PublicSettingsMap } from '@/lib/api';

export async function Footer({ locale, settings }: { locale: string; settings: PublicSettingsMap }) {
  const tNav = await getTranslations({ locale, namespace: 'nav' });
  const tFooter = await getTranslations({ locale, namespace: 'footer' });
  const tBrand = await getTranslations({ locale, namespace: 'brand' });

  const logoSrc =
    locale === 'hi'
      ? assetUrl(settings?.logo_hi_url?.value || '/assets/logo-hi.png')
      : assetUrl(settings?.logo_en_url?.value || '/assets/logo-en.png');

  const phone1 = settings?.call_number?.value || '+919027120851';
  const phone2 = settings?.secondary_phone?.value || '+919456017613';
  const email = settings?.email?.value || 'rajkumargaurshastri5@gmail.com';
  const website = settings?.website_url?.value || 'https://www.myshivastrogruop.in';
  const twitter = settings?.social_twitter?.value || 'https://x.com/AcharyaRajkumarGaur';
  const address = getSettingText(
    settings,
    'address',
    locale,
    locale === 'hi'
      ? 'नगला ब्राह्मण, अमरौली बरौली रोड़, अलीगढ़ - 202122 (उत्तर प्रदेश)'
      : 'Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122 (Uttar Pradesh)'
  );

  return (
    <footer className="bg-[#F2EDE6] text-[#141413] mt-0 border-t-2 border-[#991B1B]">
      {/* Attached Edge-to-Edge Pre-Footer Banner */}
      <div className="w-full border-b border-[#141413]/15 bg-[#FBF9F6]">
        <Image
          src="/images/pre-footer-banner.jpg"
          alt="आचार्य राजकुमार गौड़ - Shiv Astro Group"
          width={1600}
          height={180}
          className="w-full h-auto block"
        />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-6">
        {/* Brand (1 col) */}
        <div className="space-y-2.5">
          <Image
            src={logoSrc}
            alt="ShivAstro"
            width={480}
            height={205}
            className="h-28 sm:h-32 w-auto object-contain"
          />
          <p className="text-xs font-bold text-[#881337]">
            {locale === 'hi'
              ? 'शिव एस्ट्रो ग्रुप • द एस्ट्रोलॉजर डिपार्टमेंट ऑफ आर्यावर्त'
              : 'Shiv Astro Group • The Astrologer Department Of Aryavart'}
          </p>
          <p className="text-xs sm:text-sm text-[#44403C] leading-relaxed max-w-md">{tFooter('about')}</p>
        </div>

        {/* Quick Links (1 col) */}
        <div>
          <h3 className="font-bold text-sm sm:text-base mb-2.5 text-[#141413]">{tFooter('quickLinks')}</h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-[#44403C]">
            <li><Link href="/" className="hover:text-[#991B1B] py-0.5 inline-block">{tNav('home')}</Link></li>
            <li><Link href="/about" className="hover:text-[#991B1B] py-0.5 inline-block">{tNav('about')}</Link></li>
            <li><Link href="/talk-to-expert" className="hover:text-[#991B1B] py-0.5 inline-block">{tNav('talk')}</Link></li>
            <li><Link href="/blog" className="hover:text-[#991B1B] py-0.5 inline-block">{tNav('blog')}</Link></li>
            <li><Link href="/contact" className="hover:text-[#991B1B] py-0.5 inline-block">{tNav('contact')}</Link></li>
          </ul>
        </div>

        {/* Contact & Address (1 col) */}
        <div className="sm:col-span-2 lg:col-span-1 pt-2 lg:pt-0 border-t lg:border-t-0 border-[#141413]/10">
          <h3 className="font-bold text-sm sm:text-base mb-2.5 text-[#141413]">{tFooter('contactTitle')}</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 text-xs sm:text-sm text-[#44403C]">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#991B1B] shrink-0 mt-0.5" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#991B1B] shrink-0" />
              <span>
                <a href={`tel:${phone1}`} className="hover:text-[#991B1B] font-medium">{phone1}</a>
                {' / '}
                <a href={`tel:${phone2}`} className="hover:text-[#991B1B] font-medium">{phone2}</a>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#991B1B] shrink-0" />
              <a href={`mailto:${email}`} className="hover:text-[#991B1B] truncate">{email}</a>
            </li>
            <li className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#991B1B] shrink-0" />
              <span>
                <a href={website} target="_blank" rel="noopener noreferrer" className="hover:text-[#991B1B]">www.myshivastrogruop.in</a>
                {' • '}
                <a href={twitter} target="_blank" rel="noopener noreferrer" className="hover:text-[#991B1B] font-medium">@AcharyaRajkumarGaur</a>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#141413]/10 bg-[#EBE5DC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-[#44403C] text-center sm:text-left">
          <p>{tBrand('disclaimer')}</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2 shrink-0">
            <p>© {new Date().getFullYear()} {tBrand('name')}. {tFooter('rights')}</p>
            <a
              href="https://orisunsoft.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:opacity-85 transition-opacity"
            >
              <span className="font-medium text-[#141413]">
                {locale === 'hi' ? 'निर्मित:' : 'Developed by'}
              </span>
              <Image
                src="/assets/orisunsoft-logo.png"
                alt="OrisunSoft"
                width={120}
                height={32}
                className="h-7 w-auto object-contain mix-blend-multiply"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
