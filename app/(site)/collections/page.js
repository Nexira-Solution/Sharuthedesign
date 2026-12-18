import CollectionsExplorer from '@/components/CollectionsExplorer';
import { getCategoryTree, getProducts, getSettings } from '@/lib/data';
import css from './collections.module.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Our Creations | Bespoke Men, Women & Kids Collections',
  description:
    'Explore bespoke tailoring collections across Men, Women, and Kids: wedding suits, shirts, kurtas, bridal blouses, sarees, lehengas, gowns, and kids pattu pavadai.',
  alternates: { canonical: '/collections' },
};

const VALID_SORTS = ['featured', 'price-asc', 'price-desc', 'newest'];

export default async function Collections({ searchParams }) {
  const [categoryTree, settings] = await Promise.all([
    getCategoryTree({ excludeFamily: true }),
    getSettings(),
  ]);

  const rawCat = String(searchParams.category || searchParams.audience || '').trim();
  const rawSub = String(searchParams.subcategory || '').trim();
  const q = String(searchParams.q || '').trim();
  const sort = VALID_SORTS.includes(searchParams.sort) ? searchParams.sort : 'featured';

  // Default to "all" when no category/audience is specified
  let activeCategorySlug = 'all';
  let activeSubcategorySlug = rawSub;

  if (rawCat && rawCat.toLowerCase() !== 'all') {
    const asMain = categoryTree.find(
      (c) => c.slug === rawCat || c.audience === rawCat.toLowerCase()
    );
    if (asMain) {
      activeCategorySlug = asMain.slug;
    } else {
      for (const main of categoryTree) {
        const sub = (main.subcategories || []).find((s) => s.slug === rawCat);
        if (sub) {
          activeCategorySlug = main.slug;
          if (!activeSubcategorySlug) activeSubcategorySlug = sub.slug;
          break;
        }
      }
    }
  } else if (rawSub) {
    for (const main of categoryTree) {
      const sub = (main.subcategories || []).find((s) =>
        s.slug === rawSub || String(s._id) === rawSub
      );
      if (sub) {
        activeCategorySlug = main.slug;
        activeSubcategorySlug = sub.slug || rawSub;
        break;
      }
    }
  }

  const products = await getProducts({
    category: activeCategorySlug !== 'all' ? activeCategorySlug : undefined,
    subcategory: activeCategorySlug !== 'all' && activeSubcategorySlug ? activeSubcategorySlug : undefined,
    q: q || undefined,
    sort,
    excludeFamily: true,
    limit: 200,
  });

  return (
    <main className={css.page}>
      <CollectionsExplorer
        categoryTree={categoryTree}
        products={products}
        settings={settings}
        activeCategorySlug={activeCategorySlug}
        activeSubcategorySlug={activeCategorySlug !== 'all' ? activeSubcategorySlug : ''}
        initialQuery={q}
        initialSort={sort}
      />
    </main>
  );
}
