'use client';

import { useParams } from 'next/navigation';
import { useRouter } from '@/i18n/routing';
import { SalesPortalContent } from '@/components/SalesPortalContent';

export default function SalesProfilePage() {
  const { locale } = useParams<{ locale: string }>();
  const router = useRouter();
  return (
    <SalesPortalContent
      lang={locale === 'hi' ? 'hi' : 'en'}
      section="profile"
      onUnauthorized={() => router.push('/login')}
    />
  );
}
