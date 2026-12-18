'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { optimize } from '@/lib/utils';
import css from '@/app/(site)/about/about.module.css';

const EASE = [0.22, 1, 0.36, 1];

export default function AboutGallery({ items = [] }) {
  const eligible = items.filter((item) => item?.active !== false && item?.isVisible !== false && item?.showInGallery === true);

  return (
    <section className={css.gallerySection} aria-labelledby="about-gallery-heading">
      <div className={css.container}>
        <motion.header
          className={css.galleryHead}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <h2 id="about-gallery-heading">Our Gallery</h2>
        </motion.header>
        {eligible.length > 0 && (
          <div className={css.galleryGrid}>
            {eligible.map((product, index) => {
              const image = product.images?.[0] || '';
              return (
                <motion.div
                  key={product._id || product.slug || index}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.65, delay: Math.min(index * 0.06, 0.25), ease: EASE }}
                >
                  <Link href={`/collections/${product.slug}`} className={css.galleryCard}>
                    {image && <img src={optimize(image, 900)} alt={product.name} loading="lazy" />}
                    <div className={css.galleryOverlay}>
                      <span className={css.overlayCat}>{product.name}</span>
                      {product.description && <span className={css.overlayCap}>{product.description}</span>}
                      <span className={css.overlayAction}>Explore <ArrowRight size={14} /></span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
