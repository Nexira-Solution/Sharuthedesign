'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { optimize } from '@/lib/utils';
import css from './MainCategorySection.module.css';

const EASE = [0.22, 1, 0.36, 1];

const CARD_THEMES = [
  { bg: '#123C2B', pos: 'center 16%' },
  { bg: '#57192A', pos: 'center 16%' },
  { bg: '#102E50', pos: 'center 28%' },
];

export default function MainCategorySection({ categories = [] }) {
  const cardsRef = useRef(null);

  if (!categories.length) return null;

  const roots = categories.filter((category) => !category.parent);
  const ordered = ['men', 'women', 'kids']
    .map((audience) => roots.find((category) =>
      String(category.audience || '').toLowerCase() === audience ||
      String(category.slug || '').toLowerCase() === audience ||
      String(category.name || '').toLowerCase() === audience
    ))
    .filter(Boolean);

  const scrollCards = (direction) => {
    const track = cardsRef.current;
    if (!track) return;
    const card = track.querySelector(`.${css.cardWrap}`);
    const distance = card ? card.getBoundingClientRect().width + 14 : track.clientWidth * 0.48;
    track.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  if (!ordered.length) return null;

  return (
    <section className={css.section} aria-labelledby="main-categories-heading">
      {/* Subtle burgundy corner fabric drapes */}
      <span className={css.cornerTopLeft} aria-hidden="true" />
      <span className={css.cornerBottomRight} aria-hidden="true" />

      <div className={css.container}>
        <motion.header
          className={css.header}
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <h2 id="main-categories-heading">Curated Categories</h2>
        </motion.header>

        <div className={css.cardsGrid} ref={cardsRef}>
          {ordered.map((cat, idx) => {
            const theme = CARD_THEMES[idx % CARD_THEMES.length];
            return (
              <motion.div
                key={cat._id || cat.slug}
                className={css.cardWrap}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.7, delay: idx * 0.1, ease: EASE }}
              >
                <Link
                  href={`/collections?category=${encodeURIComponent(cat.slug)}`}
                  className={css.card}
                  style={{ '--card-bg': theme.bg }}
                  aria-label={`${cat.name} collection`}
                >
                  {/* Curved gold arc accent */}
                  <svg className={css.arcSvg} viewBox="0 0 220 340" fill="none" aria-hidden="true">
                    <path
                      d="M -10 300 C 18 190, 95 110, 210 75"
                      stroke="rgba(201, 169, 78, 0.42)"
                      strokeWidth="1.2"
                    />
                  </svg>

                  <div className={css.imageLayer}>
                    {cat.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={optimize(cat.image, 900)}
                        alt={cat.name}
                        style={{ objectPosition: theme.pos }}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                  </div>

                  {/* Smooth bottom gradient melting photo into solid card color */}
                  <div className={css.bottomFade} aria-hidden="true" />

                  <div className={css.cardContent}>
                    <h3>{cat.name}</h3>
                    <div className={css.ctaRow}>
                      <span className={css.ctaRule} aria-hidden="true" />
                      <span className={css.arrowCircle} aria-hidden="true">
                        <ArrowRight size={15} />
                      </span>
                      <span className={css.ctaRule} aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile horizontal carousel arrows */}
        <div className={css.carouselArrows}>
          <button
            className={css.arrowButton}
            onClick={() => scrollCards(-1)}
            aria-label="Scroll left"
          >
            <ChevronLeft />
          </button>
          <button
            className={css.arrowButton}
            onClick={() => scrollCards(1)}
            aria-label="Scroll right"
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
