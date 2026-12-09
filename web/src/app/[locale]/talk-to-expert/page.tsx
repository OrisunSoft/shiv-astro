import { getTranslations, setRequestLocale } from 'next-intl/server';
import { fetchApi } from '@/lib/api';
import { Expert } from '@/lib/types';
import { FALLBACK_EXPERTS } from '@/lib/fallbackData';
import { Heading } from '@/components/Heading';
import { TalkToExpertClient } from '@/components/TalkToExpertClient';

export default async function TalkToExpertPage({
  params: { locale },
  searchParams
}: {
  params: { locale: string };
  searchParams: { expert?: string };
}) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'talk' });
  const res = await fetchApi<{ experts: Expert[] }>('/api/experts');
  const experts = res?.experts?.length ? res.experts : FALLBACK_EXPERTS;
  const initialExpertId = searchParams.expert ? Number(searchParams.expert) : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Heading as="h1" locale={locale} className="text-4xl font-bold">
          {t('title')}
        </Heading>
        <p className="mt-2 text-navy/80">{t('subtitle')}</p>
      </div>

      <TalkToExpertClient experts={experts} initialExpertId={initialExpertId} locale={locale} />
    </div>
  );
}
