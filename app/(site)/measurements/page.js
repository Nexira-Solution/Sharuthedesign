import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import MeasureWizard from '@/components/MeasureWizard';
import { getCategories, getCategoryTree, getGuides, getSettings } from '@/lib/data';
import css from './measurements.module.css';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Custom Measurement Studio | Step-by-Step Fitting Guides | Sharu Studio',
  description:
    'Step-by-step interactive bespoke tailoring measurement guides for Men, Women, and Kids. Measure at home with illustrated diagrams and send specifications directly to our master cutters.',
  alternates: { canonical: '/measurements' },
  openGraph: {
    title: 'Custom Measurement Studio | Sharu The Design Studio',
    description:
      'Step-by-step interactive tailor measurement guide with visual diagrams for shirts, kurtas, blouses, lehengas, suits, and kids wear.',
  },
};

const STEPS = [
  ['Choose who', 'Select Men, Women, or Kids.'],
  ['Pick the garment', 'Shirt, kurta, blouse, lehenga, suit and more.'],
  ['Follow the pictures', 'Every point has a diagram and a tip.'],
  ['Review and send', 'Our master cutter starts stitching.'],
];

export default async function Measurements({ searchParams }) {
  const [guides, categories, categoryTree, settings] = await Promise.all([
    getGuides({ excludeFamily: true }),
    getCategories({ excludeFamily: true }),
    getCategoryTree({ excludeFamily: true }),
    getSettings(),
  ]);

  return (
    <main className={css.page}>
      <div className={`${css.wrap} ${css.layout}`}>
        <aside className={css.intro}>
          <Link href="/" className={css.back} aria-label="Back to home">
            <ArrowLeft size={16} /> Back
          </Link>
          <h1>Send your measurements</h1>
          <p className={css.lead}>Measure at home and our master tailors will cut and stitch to your fit.</p>
          <ol className={css.steps}>
            {STEPS.map(([t, d], i) => (
              <li key={t} className={css.step}>
                <b>{i + 1}</b>
                <div>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>

        <section className={css.stage}>
          <div className={css.inner}>
            <MeasureWizard
              guides={guides}
              categories={categories}
              categoryTree={categoryTree}
              initialAudience={searchParams.audience}
              initialPiece={searchParams.piece}
              whatsapp={settings.whatsapp}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
