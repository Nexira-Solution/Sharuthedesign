import HeroBanner from '@/components/HeroBanner';
import MainCategorySection from '@/components/MainCategorySection';
import SignatureCollections from '@/components/SignatureCollections';
import MeasurementsPreview from '@/components/MeasurementsPreview';
import AboutGallery from '@/components/AboutGallery';
import ThemeStyle from '@/components/ThemeStyle';
import { getSettings, getCategoryTree, getSignatureCollections, getGalleryProducts } from '@/lib/data';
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
  const [s, categoryTree, signatureItems, galleryItems] = await Promise.all([
    getSettings(),
    getCategoryTree({ excludeFamily: true }),
    getSignatureCollections(),
    getGalleryProducts(),
  ]);

  return (
    <main className={`theme ${css.page}`}>
      <ThemeStyle s={s} />

      {/* 1. HERO BANNER (Full 16:9 composition, uncropped) */}
      <HeroBanner
        src={s.heroImage}
        alt={s.storeName || 'Sharu The Design Studio'}
        title={s.heroTitle}
        subtitle={s.heroSubtitle}
        button1={s.heroBtn1}
        button1Href={s.heroBtn1Href}
        button2={s.heroBtn2}
        button2Href={s.heroBtn2Href}
      />

      {/* 2. CURATED CATEGORIES (Matte black, 3 equal-sized Men / Women / Kids cards) */}
      <MainCategorySection categories={categoryTree} />

      {/* 3. THE SIGNATURE COLLECTIONS (Luxury gradient, 2-row opposite marquee with slanted cards) */}
      <SignatureCollections
        title={s.signatureTitle || 'The Signature Collections'}
        subtitle={s.signatureSubtitle || ''}
        items={signatureItems}
      />

      {/* 4. MEASUREMENTS PREVIEW */}
      <MeasurementsPreview categories={categoryTree} />

      {/* 5. Minimal gallery section */}
      <AboutGallery items={galleryItems} />

    </main>
  );
}
