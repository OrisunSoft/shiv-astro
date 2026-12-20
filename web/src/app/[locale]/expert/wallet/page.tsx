'use client';

import { useParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { ExpertPortalContent } from '@/components/ExpertPortalContent';

export default function ExpertWalletPage() {
  const { locale } = useParams<{ locale: string }>();
  const router = useRouter();
  return (
    <ExpertPortalContent
      lang={locale === 'hi' ? 'hi' : 'en'}
      section="wallet"
      onUnauthorized={() => router.push('/expert/login')}
    />
  );
}
