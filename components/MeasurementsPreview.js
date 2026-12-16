'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Ruler } from 'lucide-react';
import { optimize } from '@/lib/utils';
import css from './MeasurementsPreview.module.css';

const EASE = [0.22, 1, 0.36, 1];

export default function MeasurementsPreview({ categories = [] }) {
  const audienceItems = categories.slice(0, 3);

  return (
    <section className={css.section} aria-labelledby="measurements-preview-heading">
      <div className={css.container}>
        <div className={css.layout}>
          <motion.div
            className={css.copy}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <span className={css.eyebrow}>Personal Tailoring</span>
            <h2 id="measurements-preview-heading">Perfect Fit. Made for You.</h2>
            <p>
              Follow illustrated atelier guides from anywhere in the world and send exact measurements directly to our master cutters.
            </p>
            <Link href="/measurements" className={css.ctaBtn}>
              <Ruler size={16} aria-hidden="true" />
              <span>Start Your Measurement</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </motion.div>

          <div className={css.cards}>
            {audienceItems.map((cat, idx) => (
              <motion.div
                key={cat._id || cat.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: EASE }}
              >
                <Link
                  href={`/measurements?audience=${encodeURIComponent(cat.audience || cat.slug)}`}
                  className={css.card}
                >
                  <div className={css.cardMedia}>
                    {cat.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={optimize(cat.image, 700)} alt={cat.name} loading="lazy" decoding="async" />
                    ) : (
                      <div className="img-ph" />
                    )}
                    <div className={css.cardScrim} aria-hidden="true" />
                    <div className={css.cardOverlay}>
                      <h3>{cat.name}</h3>
                      <span className={css.cardAction}>
                        Measure <ArrowRight size={13} aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
