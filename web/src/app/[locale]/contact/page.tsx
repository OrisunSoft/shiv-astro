import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MapPin, Phone, Clock, MessageCircle, Mail, Globe } from 'lucide-react';
import { fetchApi, getSettingText, PublicSettingsMap } from '@/lib/api';
import { Heading } from '@/components/Heading';
import { ContactClient } from '@/components/ContactClient';

export default async function ContactPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'contact' });
  const tFloat = await getTranslations({ locale, namespace: 'floating' });

  const settingsRes = await fetchApi<{ settings: PublicSettingsMap }>('/api/settings/public');
  const settings = settingsRes?.settings ?? {};

  const address = getSettingText(
    settings,
    'address',
    locale,
    locale === 'hi'
      ? 'नगला ब्राह्मण, अमरौली बरौली रोड़, अलीगढ़ - 202122 (उत्तर प्रदेश)'
      : 'Nagla Brahman, Amrauli Barauli Road, Aligarh - 202122 (Uttar Pradesh)'
  );
  const hours = getSettingText(settings, 'hours', locale, 'Mon – Sat: 9:30 AM – 7:30 PM IST');
  const phone1 = settings?.call_number?.value || '+919027120851';
  const phone2 = settings?.secondary_phone?.value || '+919456017613';
  const email = settings?.email?.value || 'rajkumargaurshastri5@gmail.com';
  const twitter = settings?.social_twitter?.value || 'https://x.com/AcharyaRajkumarGaur';
  const waNum = (settings?.whatsapp_number?.value || '919027120851').replace(/\D/g, '');
  const waHref = `https://wa.me/${waNum.length === 10 ? `91${waNum}` : waNum}`;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto">
        <Heading as="h1" locale={locale} className="text-4xl font-bold">
          {t('title')}
        </Heading>
        <p className="mt-2 text-navy/80">{t('subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6">
          <ContactClient locale={locale} />
        </div>

        <div className="lg:col-span-6 space-y-6">
          <div className="gold-card p-6 sm:p-8 space-y-4">
            <h2 className="text-2xl font-bold text-navy">
              {locale === 'hi' ? 'शिव एस्ट्रो ग्रुप — अलीगढ़ कार्यालय' : 'Shiv Astro Group — Aligarh Office'}
            </h2>
            <p className="text-xs font-semibold text-royal">
              {locale === 'hi'
                ? 'निदेशक: आचार्य राजकुमार गौड़ • द एस्ट्रोलॉजर डिपार्टमेंट ऑफ आर्यावर्त'
                : 'Director: Acharya Rajkumar Gaur • The Astrologer Department Of Aryavart'}
            </p>
            <p className="flex items-start gap-3 text-sm text-navy/85">
              <MapPin className="w-5 h-5 text-gold shrink-0 mt-0.5" />
              <span>{address}</span>
            </p>
            <p className="flex items-center gap-3 text-sm text-navy/85">
              <Phone className="w-5 h-5 text-gold shrink-0" />
              <span>
                <a href={`tel:${phone1}`} className="text-royal font-medium hover:underline">{phone1}</a>
                {' / '}
                <a href={`tel:${phone2}`} className="text-royal font-medium hover:underline">{phone2}</a>
              </span>
            </p>
            <p className="flex items-center gap-3 text-sm text-navy/85">
              <Mail className="w-5 h-5 text-gold shrink-0" />
              <a href={`mailto:${email}`} className="text-royal font-medium hover:underline">{email}</a>
            </p>
            <p className="flex items-center gap-3 text-sm text-navy/85">
              <Globe className="w-5 h-5 text-gold shrink-0" />
              <span>
                <a href="https://www.myshivastrogruop.in" target="_blank" rel="noopener noreferrer" className="text-royal hover:underline">www.myshivastrogruop.in</a>
                {' • X: '}
                <a href={twitter} target="_blank" rel="noopener noreferrer" className="text-royal font-medium hover:underline">@AcharyaRajkumarGaur</a>
              </span>
            </p>
            <p className="flex items-center gap-3 text-sm text-navy/85">
              <Clock className="w-5 h-5 text-gold shrink-0" />
              <span>{hours}</span>
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald text-pearl text-sm font-semibold min-h-[44px]"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{tFloat('whatsapp')}</span>
            </a>
          </div>

          <div className="gold-card overflow-hidden h-64">
            <iframe
              title="ShivAstro Aligarh Location"
              src="https://www.openstreetmap.org/export/embed.html?bbox=78.04%2C27.86%2C78.12%2C27.93&layer=mapnik"
              className="w-full h-full border-0"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
