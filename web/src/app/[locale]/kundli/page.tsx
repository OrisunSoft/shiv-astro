import { setRequestLocale } from 'next-intl/server';
import { KundliWorkspace } from '@/components/KundliWorkspace';

export const dynamic = 'force-dynamic';

export default function KundliPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  return <KundliWorkspace locale={locale} />;
}
