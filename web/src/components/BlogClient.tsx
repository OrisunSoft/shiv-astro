'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Search, ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/routing';
import { assetUrl, pickLang } from '@/lib/api';
import { BlogPost } from '@/lib/types';

export function BlogClient({ posts, locale }: { posts: BlogPost[]; locale: string }) {
  const t = useTranslations('blog');
  const tHome = useTranslations('home');
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) {
      if (!p.tags) continue;
      p.tags.split(',').forEach((tg) => {
        const clean = tg.trim();
        if (clean) set.add(clean);
      });
    }
    return Array.from(set);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (selectedTag && !(p.tags || '').toLowerCase().includes(selectedTag.toLowerCase())) return false;
      if (!q) return true;
      const title = pickLang(locale, p.titleEn, p.titleHi).toLowerCase();
      const excerpt = pickLang(locale, p.excerptEn, p.excerptHi).toLowerCase();
      return title.includes(q) || excerpt.includes(q);
    });
  }, [posts, query, selectedTag, locale]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-navy/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-gold/40 bg-pearl text-sm min-h-[44px]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedTag('')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border min-h-[36px] ${
              selectedTag === '' ? 'bg-navy text-pearl border-navy' : 'bg-pearl text-navy border-gold/40'
            }`}
          >
            {t('allTags')}
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border min-h-[36px] ${
                selectedTag === tag ? 'bg-navy text-pearl border-navy' : 'bg-pearl text-navy border-gold/40'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map((post) => (
          <Link key={post.id} href={`/blog/${post.slug}`} className="gold-card overflow-hidden hover:shadow-soft-lg transition-shadow">
            <div className="relative h-48 bg-sand/30">
              <Image src={assetUrl(post.coverUrl)} alt={pickLang(locale, post.titleEn, post.titleHi)} fill className="object-cover" />
            </div>
            <div className="p-5">
              {post.tags && <p className="text-xs text-royal font-medium mb-1">{post.tags}</p>}
              <h2 className="font-bold text-navy text-lg line-clamp-2">{pickLang(locale, post.titleEn, post.titleHi)}</h2>
              <p className="mt-2 text-sm text-navy/75 line-clamp-2">{pickLang(locale, post.excerptEn, post.excerptHi)}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-royal">
                {tHome('readMore')} <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
