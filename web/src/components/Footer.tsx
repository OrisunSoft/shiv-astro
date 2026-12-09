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
    <footer className="bg-gradient-to-b from-sky-soft to-pista/50 text-navy mt-0">
      {/* Attached Edge-to-Edge Pre-Footer Banner */}
      <div className="w-full border-y border-gold/45 bg-[#FDF5DC]">
        <Image
          src="/images/pre-footer-banner.jpg"
          alt="आचार्य राजकुमार गौड़ - Shiv Astro Group"
          width={1600}
          height={180}
          className="w-full h-auto block"
        />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6">
        {/* Brand (full width on mobile, 1 col on desktop) */}
        <div className="col-span-2 lg:col-span-1 space-y-2.5">
          <Image
            src={logoSrc}
            alt="ShivAstro"
            width={165}
            height={40}
            className="h-10 w-auto object-contain rounded"
          />
          <p className="text-xs font-bold text-royal">
            {locale === 'hi'
              ? 'शिव एस्ट्रो ग्रुप • द एस्ट्रोलॉजर डिपार्टमेंट ऑफ आर्यावर्त'
              : 'Shiv Astro Group • The Astrologer Department Of Aryavart'}
          </p>
          <p className="text-xs sm:text-sm text-navy/85 leading-relaxed max-w-md">{tFooter('about')}</p>
        </div>

        {/* Quick Links (Col 1 on mobile) */}
        <div className="col-span-1">
          <h3 className="font-bold text-sm sm:text-base mb-2.5 text-navy">{tFooter('quickLinks')}</h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-navy/85">
            <li><Link href="/" className="hover:text-royal py-0.5 inline-block">{tNav('home')}</Link></li>
            <li><Link href="/about" className="hover:text-royal py-0.5 inline-block">{tNav('about')}</Link></li>
            <li><Link href="/kundli" className="hover:text-royal py-0.5 inline-block">{locale === 'hi' ? 'कुंडली निर्माण' : 'Janam Kundli'}</Link></li>
            <li><Link href="/shop" className="hover:text-royal py-0.5 inline-block">{tNav('shop')}</Link></li>
            <li><Link href="/books" className="hover:text-royal py-0.5 inline-block">{tNav('books')}</Link></li>
            <li><Link href="/talk-to-expert" className="hover:text-royal py-0.5 inline-block">{tNav('talk')}</Link></li>
            <li><Link href="/blog" className="hover:text-royal py-0.5 inline-block">{tNav('blog')}</Link></li>
            <li><Link href="/contact" className="hover:text-royal py-0.5 inline-block">{tNav('contact')}</Link></li>
          </ul>
        </div>

        {/* Policies & Admin (Col 2 on mobile) */}
        <div className="col-span-1">
          <h3 className="font-bold text-sm sm:text-base mb-2.5 text-navy">{tFooter('policiesTitle')}</h3>
          <ul className="space-y-1.5 text-xs sm:text-sm text-navy/85">
            <li><Link href="/policies/privacy" className="hover:text-royal py-0.5 inline-block">{tFooter('privacy')}</Link></li>
            <li><Link href="/policies/terms" className="hover:text-royal py-0.5 inline-block">{tFooter('terms')}</Link></li>
            <li><Link href="/policies/refund" className="hover:text-royal py-0.5 inline-block">{tFooter('refund')}</Link></li>
            <li><Link href="/policies/disclaimer" className="hover:text-royal py-0.5 inline-block">{tFooter('disclaimer')}</Link></li>
            <li><Link href="/login" className="hover:text-royal py-0.5 inline-block font-medium text-royal">{locale === 'hi' ? 'ग्राहक लॉगिन' : 'Customer Login'}</Link></li>
            <li><Link href="/expert/login" className="hover:text-royal py-0.5 inline-block font-medium text-royal">{locale === 'hi' ? 'विशेषज्ञ लॉगिन' : 'Expert Login'}</Link></li>
            <li><NextLink href="/admin" className="hover:text-royal py-0.5 inline-block font-semibold text-navy">{tFooter('adminLogin')}</NextLink></li>
          </ul>
        </div>

        {/* Contact & Address (full width compact strip on mobile, 1 col on desktop) */}
        <div className="col-span-2 lg:col-span-1 pt-2 lg:pt-0 border-t lg:border-t-0 border-royal/15">
          <h3 className="font-bold text-sm sm:text-base mb-2.5 text-navy">{tFooter('contactTitle')}</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 text-xs sm:text-sm text-navy/85">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-royal shrink-0 mt-0.5" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-royal shrink-0" />
              <span>
                <a href={`tel:${phone1}`} className="hover:text-royal font-medium">{phone1}</a>
                {' / '}
                <a href={`tel:${phone2}`} className="hover:text-royal font-medium">{phone2}</a>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-royal shrink-0" />
              <a href={`mailto:${email}`} className="hover:text-royal truncate">{email}</a>
            </li>
            <li className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-royal shrink-0" />
              <span>
                <a href={website} target="_blank" rel="noopener noreferrer" className="hover:text-royal">www.myshivastrogruop.in</a>
                {' • '}
                <a href={twitter} target="_blank" rel="noopener noreferrer" className="hover:text-royal font-medium">@AcharyaRajkumarGaur</a>
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-royal/15 bg-ivory/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-navy/80 text-center sm:text-left">
          <p>{tBrand('disclaimer')}</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-4 gap-y-2 shrink-0">
            <p>© {new Date().getFullYear()} {tBrand('name')}. {tFooter('rights')}</p>
            <a
              href="https://orisunsoft.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:opacity-85 transition-opacity"
            >
              <span className="font-medium text-navy/80">
                {locale === 'hi' ? 'निर्मित:' : 'Developed by'}
              </span>
              <Image
                src="/assets/orisunsoft-logo.png"
                alt="OrisunSoft"
                width={120}
                height={32}
                className="h-7 w-auto object-contain"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
