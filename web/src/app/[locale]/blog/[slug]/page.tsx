import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { assetUrl, fetchApi, pickLang } from '@/lib/api';
import { BlogPost } from '@/lib/types';
import { FALLBACK_BLOG } from '@/lib/fallbackData';
import { Heading } from '@/components/Heading';

export async function generateMetadata({
  params: { locale, slug }
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const res = await fetchApi<{ post: BlogPost }>(`/api/blog/${slug}`);
  const post = res?.post ?? FALLBACK_BLOG.find((p) => p.slug === slug);
  if (!post) return {};
  const title = pickLang(locale, post.seoTitleEn || post.titleEn, post.seoTitleHi || post.titleHi);
  const description = pickLang(locale, post.seoDescEn || post.excerptEn, post.seoDescHi || post.excerptHi);
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: post.coverUrl ? [assetUrl(post.coverUrl)] : []
    }
  };
}

export default async function BlogPostPage({
  params: { locale, slug }
}: {
  params: { locale: string; slug: string };
}) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'blog' });
  const res = await fetchApi<{ post: BlogPost; related: BlogPost[] }>(`/api/blog/${slug}`);
  const fallbackPost = FALLBACK_BLOG.find((p) => p.slug === slug);
  const post = res?.post ?? fallbackPost;
  if (!post) notFound();
  const related = res?.related ?? FALLBACK_BLOG.filter((p) => p.slug !== slug);
  const title = pickLang(locale, post.titleEn, post.titleHi);
  const body = pickLang(locale, post.bodyEn, post.bodyHi);
  const plainText = body.replace(/<[^>]+>/g, ' ');
  const readingMinutes = Math.max(1, Math.ceil(plainText.split(/\s+/).filter(Boolean).length / 180));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    datePublished: post.createdAt,
    publisher: { '@type': 'Organization', name: 'ShivAstro' }
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="space-y-4">
        {post.tags && <p className="text-xs font-semibold uppercase tracking-wider text-royal">{post.tags}</p>}
        <Heading as="h1" locale={locale} className="text-3xl sm:text-5xl font-bold leading-tight">
          {title}
        </Heading>
        <p className="text-xs text-navy/65">
          {new Date(post.createdAt).toLocaleDateString(locale === 'hi' ? 'hi-IN' : 'en-IN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}{' '}
          • {readingMinutes} {t('minRead')}
        </p>
      </div>

      {post.coverUrl && (
        <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden border border-gold/40">
          <Image src={assetUrl(post.coverUrl)} alt={title} fill className="object-cover" />
        </div>
      )}

      <div
        className="gold-card p-6 sm:p-10 prose prose-slate max-w-none prose-headings:text-navy prose-a:text-royal"
        dangerouslySetInnerHTML={{ __html: body }}
      />

      {related.length > 0 && (
        <section className="pt-6 border-t border-gold/30">
          <h2 className="text-2xl font-bold text-navy mb-5">{t('related')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {related.map((r) => (
              <Link key={r.id} href={`/blog/${r.slug}`} className="gold-card p-4 hover:shadow-soft-lg transition-shadow">
                <h3 className="font-semibold text-navy line-clamp-2">{pickLang(locale, r.titleEn, r.titleHi)}</h3>
                <p className="text-xs text-navy/70 mt-2 line-clamp-2">{pickLang(locale, r.excerptEn, r.excerptHi)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
