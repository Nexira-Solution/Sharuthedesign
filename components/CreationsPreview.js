'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Ruler } from 'lucide-react';
import { optimize } from '@/lib/utils';
import css from './CreationsPreview.module.css';

const EASE = [0.22, 1, 0.36, 1];

export default function CreationsPreview({ products = [] }) {
  if (!products.length) return null;

  const showcased = products.slice(0, 5);

  return (
    <section className={css.section} aria-labelledby="creations-preview-heading">
      <div className={css.container}>
        <motion.header
          className={css.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <div>
            <span className={css.eyebrow}>Atelier Archive</span>
            <h2 id="creations-preview-heading">Our Creations</h2>
          </div>
          <Link href="/collections" className={css.exploreAllBtn}>
            <span>Explore All Creations</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </motion.header>

        <div className={css.editorialGrid}>
          {showcased.map((p, idx) => {
            const aud = ['men', 'women', 'kids'].includes(p.audience) ? p.audience : 'women';
            const isHero = idx === 0;
            const isWide = idx === 3;

            return (
              <motion.article
                key={p._id}
                className={`${css.card} ${isHero ? css.cardFeature : ''} ${isWide ? css.cardWide : ''}`}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.65, delay: Math.min(idx * 0.06, 0.24), ease: EASE }}
              >
                <Link href={`/collections/${p.slug}`} className={css.mediaLink} aria-label={p.name}>
                  <div className={css.media}>
                    {p.images?.[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={optimize(p.images[0], isHero || isWide ? 1100 : 800)}
                        alt={p.name}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="img-ph" />
                    )}
                  </div>
                </Link>

                <div className={css.cardBar}>
                  <Link href={`/collections/${p.slug}`} className={css.cardTitle}>
                    <h3>{p.name}</h3>
                  </Link>
                  <Link
                    href={`/measurements?audience=${aud}&piece=${encodeURIComponent(p.name)}`}
                    className={css.measureBtn}
                    title={`Measure for ${p.name}`}
                    aria-label={`Send measurements for ${p.name}`}
                  >
                    <Ruler size={16} aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
