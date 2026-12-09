import type { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ['', '/about', '/shop', '/books', '/talk-to-expert', '/blog', '/contact'];
  const entries: MetadataRoute.Sitemap = [];

  for (const route of routes) {
    entries.push({
      url: `${SITE_URL}/hi${route}`,
      lastModified: new Date(),
      alternates: {
        languages: {
          hi: `${SITE_URL}/hi${route}`,
          en: `${SITE_URL}/en${route}`
        }
      }
    });
    entries.push({
      url: `${SITE_URL}/en${route}`,
      lastModified: new Date(),
      alternates: {
        languages: {
          hi: `${SITE_URL}/hi${route}`,
          en: `${SITE_URL}/en${route}`
        }
      }
    });
  }

  return entries;
}
