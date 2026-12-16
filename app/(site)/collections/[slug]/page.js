import { notFound } from 'next/navigation';
import ProductDetailClient from '@/components/ProductDetailClient';
import { getProduct, getProducts, getSettings } from '@/lib/data';
import css from './product.module.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const p = await getProduct(params.slug);
  if (!p) return { title: 'Creation Not Found | Sharu The Design Studio' };
  const desc = (p.description || `${p.name} from Sharu The Design Studio`).slice(0, 155);
  return {
    title: `${p.name} | Sharu The Design Studio`,
    description: desc,
    alternates: { canonical: `/collections/${p.slug}` },
    openGraph: {
      title: `${p.name} | Sharu The Design Studio`,
      description: desc,
      images: p.images?.[0] ? [{ url: p.images[0], width: 1200, height: 1500, alt: p.name }] : undefined,
    },
  };
}

export default async function ProductPage({ params }) {
  const p = await getProduct(params.slug);
  if (!p) notFound();

  const [s, sameAudience, allRecent] = await Promise.all([
    getSettings(),
    getProducts({ audience: p.audience, excludeFamily: true, limit: 12 }),
    getProducts({ excludeFamily: true, sort: 'featured', limit: 12 }),
  ]);

  const primaryRelated = sameAudience.filter((r) => String(r._id) !== String(p._id));
  const seenIds = new Set([String(p._id), ...primaryRelated.map((r) => String(r._id))]);
  const fallbackRelated = allRecent.filter((r) => !seenIds.has(String(r._id)));
  const related = [...primaryRelated, ...fallbackRelated].slice(0, 8);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: p.name,
    description: p.description,
    image: p.images,
    genre: p.category?.name,
  };

  return (
    <main className={css.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ProductDetailClient
        product={p}
        related={related}
        whatsappNumber={s.whatsapp || s.phone || ''}
      />
    </main>
  );
}
