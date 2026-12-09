import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { fetchApi, getSettingText, PublicSettingsMap } from '@/lib/api';
import { Heading } from '@/components/Heading';

const KEY_MAP: Record<string, { settingKey: string; labelKey: 'privacy' | 'terms' | 'refund' | 'disclaimer' }> = {
  privacy: { settingKey: 'policy_privacy', labelKey: 'privacy' },
  terms: { settingKey: 'policy_terms', labelKey: 'terms' },
  refund: { settingKey: 'policy_refund', labelKey: 'refund' },
  disclaimer: { settingKey: 'policy_disclaimer', labelKey: 'disclaimer' }
};

export default async function PolicyPage({
  params: { locale, slug }
}: {
  params: { locale: string; slug: string };
}) {
  setRequestLocale(locale);
  const meta = KEY_MAP[slug];
  if (!meta) notFound();

  const tFooter = await getTranslations({ locale, namespace: 'footer' });
  const tBrand = await getTranslations({ locale, namespace: 'brand' });
  const res = await fetchApi<{ settings: PublicSettingsMap }>('/api/settings/public');
  const settings = res?.settings ?? {};

  const content = getSettingText(settings, meta.settingKey, locale, tBrand('disclaimer'));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="gold-card p-6 sm:p-10 space-y-5">
        <Heading as="h1" locale={locale} className="text-3xl sm:text-4xl font-bold">
          {tFooter(meta.labelKey)}
        </Heading>
        <div className="text-sm sm:text-base text-navy/85 leading-relaxed whitespace-pre-line">{content}</div>
      </div>
    </div>
  );
}
