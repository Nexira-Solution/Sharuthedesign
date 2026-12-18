import { getProducts } from '@/lib/data';
import { TRACKING_ENABLED } from '@/lib/features';
export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const products = await getProducts({ excludeFamily: true, limit: 500 });
  return [
    { url: base, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/about`, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${base}/collections`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/measurements`, changeFrequency: 'monthly', priority: 0.9 },
    ...(TRACKING_ENABLED ? [{ url: `${base}/track`, changeFrequency: 'monthly', priority: 0.6 }] : []),
    ...products.map((p) => ({ url: `${base}/collections/${p.slug}`, lastModified: p.updatedAt, priority: 0.7 })),
  ];
}
