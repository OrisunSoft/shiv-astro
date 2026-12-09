import { getTranslations, setRequestLocale } from 'next-intl/server';
import { fetchApi } from '@/lib/api';
import { BlogPost } from '@/lib/types';
import { FALLBACK_BLOG } from '@/lib/fallbackData';
import { Heading } from '@/components/Heading';
import { BlogClient } from '@/components/BlogClient';

export default async function BlogPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'blog' });
  const res = await fetchApi<{ posts: BlogPost[] }>('/api/blog');
  const posts = res?.posts?.length ? res.posts : FALLBACK_BLOG;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <Heading as="h1" locale={locale} className="text-4xl font-bold">
          {t('title')}
        </Heading>
        <p className="mt-2 text-navy/80">{t('subtitle')}</p>
      </div>

      <BlogClient posts={posts} locale={locale} />
    </div>
  );
}
