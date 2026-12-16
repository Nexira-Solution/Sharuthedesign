import HeroBanner from '@/components/HeroBanner';
import MainCategorySection from '@/components/MainCategorySection';
import SignatureCollections from '@/components/SignatureCollections';
import MeasurementsPreview from '@/components/MeasurementsPreview';
import AboutGallery from '@/components/AboutGallery';
import ThemeStyle from '@/components/ThemeStyle';
import { getSettings, getCategoryTree, getSignatureCollections } from '@/lib/data';
import css from './home.module.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const s = await getSettings();
  return {
    title: `${s.storeName || 'Sharu The Design Studio'} | ${s.tagline || 'Bespoke Tailoring & Couture Studio'}`,
    description: s.about || s.heroSubtitle,
    alternates: { canonical: '/' },
  };
}

export default async function Home() {
  const [s, categoryTree, signatureItems] = await Promise.all([
    getSettings(),
    getCategoryTree({ excludeFamily: true }),
    getSignatureCollections(),
  ]);

  let galleryItems = (s.aboutGallery || []).filter((item) => item?.image);
  if (!galleryItems.length) {
    galleryItems = categoryTree
      .flatMap((main) => [
        ...(main.image ? [{ image: main.image, categorySlug: main.slug, categoryName: main.name, caption: main.subtitle }] : []),
        ...(main.subcategories || [])
          .filter((sub) => sub.image)
          .slice(0, 2)
          .map((sub) => ({
            image: sub.image,
            categorySlug: sub.slug,
            categoryName: `${main.name} — ${sub.name}`,
            caption: sub.description,
          })),
      ])
      .slice(0, 5);
  }

  return (
    <main className={`theme ${css.page}`}>
      <ThemeStyle s={s} />

      {/* 1. HERO BANNER (Full 16:9 composition, uncropped) */}
      <HeroBanner src={s.heroImage} alt={s.storeName || 'Sharu The Design Studio'} />

      {/* 2. CURATED CATEGORIES (Matte black, 3 equal-sized Men / Women / Kids cards) */}
      <MainCategorySection categories={categoryTree} />

      {/* 3. THE SIGNATURE COLLECTIONS (Luxury gradient, 2-row opposite marquee with slanted cards) */}
      <SignatureCollections
        eyebrow="SIGNATURE CAMPAIGN"
        title={s.signatureTitle || 'The Signature Collections'}
        subtitle={s.signatureSubtitle || ''}
        items={signatureItems}
      />

      {/* 4. MEASUREMENTS PREVIEW */}
      <MeasurementsPreview categories={categoryTree} />

      {/* 5. CURATED CRAFTSMANSHIP CATEGORY GALLERY */}
      <AboutGallery items={galleryItems} />

    </main>
  );
}
