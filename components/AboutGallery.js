'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { optimize } from '@/lib/utils';
import css from '@/app/(site)/about/about.module.css';

const EASE = [0.22, 1, 0.36, 1];

export default function AboutGallery({ items = [] }) {
  const router = useRouter();
  const [activeTouchIdx, setActiveTouchIdx] = useState(null);

  if (!items.length) return null;

  const targetHref = (item) => {
    const slug = item.categorySlug || item.slug || '';
    if (!slug) return '/collections';
    return `/collections?category=${encodeURIComponent(slug)}`;
  };

  const handleCardClick = (e, item, idx) => {
    const isTouch = typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;
    if (isTouch && activeTouchIdx !== idx) {
      e.preventDefault();
      setActiveTouchIdx(idx);
      return;
    }
    router.push(targetHref(item));
  };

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
          <span className={css.eyebrow}>Curated Craftsmanship</span>
          <h2 id="about-gallery-heading">Explore by Atelier Category</h2>
          <p>Hover or tap any silhouette to reveal its collection and explore bespoke designs.</p>
        </motion.header>

        <div className={css.galleryGrid}>
          {items.slice(0, 5).map((item, idx) => {
            const title = item.categoryName || item.name || 'Bespoke Collection';
            const href = targetHref(item);
            const isRevealed = activeTouchIdx === idx;

            return (
              <motion.a
                key={`${item.image}-${idx}`}
                href={href}
                onClick={(e) => handleCardClick(e, item, idx)}
                className={`${css.galleryCard} ${isRevealed ? css.galleryRevealed : ''}`}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.65, delay: Math.min(idx * 0.06, 0.25), ease: EASE }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={optimize(item.image, 900)}
                  alt={title}
                  loading="lazy"
                  decoding="async"
                />
                <div className={css.galleryOverlay}>
                  <span className={css.overlayCat}>{title}</span>
                  {item.caption && <span className={css.overlayCap}>{item.caption}</span>}
                  <span className={css.overlayAction}>
                    Explore <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </div>
              </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
