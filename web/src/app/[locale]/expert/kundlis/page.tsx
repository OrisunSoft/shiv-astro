'use client';

import { useParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { ExpertPortalContent } from '@/components/ExpertPortalContent';

export default function ExpertKundlisPage() {
  const { locale } = useParams<{ locale: string }>();
  const router = useRouter();
  return (
    <ExpertPortalContent
      lang={locale === 'hi' ? 'hi' : 'en'}
      section="kundlis"
      onUnauthorized={() => router.push('/expert/login')}
    />
  );
}
