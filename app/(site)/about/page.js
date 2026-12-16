import AboutSection from '@/components/AboutSection';
import { getSettings } from '@/lib/data';
import css from './about.module.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const s = await getSettings();
  return {
    title: `About Us | ${s.storeName || 'Sharu The Design Studio'}`,
    description: s.aboutStory || s.about,
    alternates: { canonical: '/about' },
  };
}

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <main className={css.page}>
      {/* ABOUT CONTENT WITHOUT THE SEPARATE BANNER OR CTA */}
      <AboutSection settings={s} />
    </main>
  );
}
