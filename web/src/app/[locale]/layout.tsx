import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { fetchApi, PublicSettingsMap } from '@/lib/api';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { FloatingActions } from '@/components/FloatingActions';

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!routing.locales.includes(locale as 'hi' | 'en')) {
    notFound();
  }
  setRequestLocale(locale);

  const [messages, settingsRes] = await Promise.all([
    getMessages(),
    fetchApi<{ settings: PublicSettingsMap }>('/api/settings/public')
  ]);
  const settings = settingsRes?.settings ?? {};

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <div className={locale === 'hi' ? 'lang-hi flex flex-col min-h-screen' : 'lang-en flex flex-col min-h-screen'}>
        <Navbar locale={locale} settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer locale={locale} settings={settings} />
        <FloatingActions locale={locale} settings={settings} />
      </div>
    </NextIntlClientProvider>
  );
}
