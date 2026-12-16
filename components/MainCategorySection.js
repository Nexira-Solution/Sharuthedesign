'use client';
import { useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { optimize } from '@/lib/utils';
import css from './MainCategorySection.module.css';

const EASE = [0.22, 1, 0.36, 1];

const CARD_THEME = {
  men: { bg: '#123C2B', pos: 'center 16%' },
  women: { bg: '#57192A', pos: 'center 16%' },
  kids: { bg: '#102E50', pos: 'center 28%' },
};

function CategoryIcon({ type }) {
  if (type === 'women') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8.5 3.5L10 8l-4 11.5h12L14 8l1.5-4.5" />
        <path d="M9.5 8h5" />
        <path d="M10 3.5c.6 1 1.3 1.5 2 1.5s1.4-.5 2-1.5" />
      </svg>
    );
  }
  if (type === 'kids') {
    return (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 4l3-1 2 3 2-3 3 1 1 5.5V20H6V9.5L7 4z" />
        <path d="M12 6v14" />
        <circle cx="9.5" cy="13.5" r="0.7" fill="currentColor" />
        <circle cx="14.5" cy="13.5" r="0.7" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 3.5L4 6.5l-1 8 3 1V20h12v-4.5l3-1-1-8-4-3" />
      <path d="M8 3.5L12 10l4-6.5" />
      <path d="M12 10v10" />
    </svg>
  );
}

function LotusOrnament() {
  return (
    <svg width="26" height="18" viewBox="0 0 32 22" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M16 3C13.8 7 13.8 12.5 16 16.5C18.2 12.5 18.2 7 16 3Z" />
      <path d="M16 16.5C11.5 14.5 9 10.5 9.5 6C12.5 7.5 14.8 11.5 16 16.5Z" />
      <path d="M16 16.5C20.5 14.5 23 10.5 22.5 6C19.5 7.5 17.2 11.5 16 16.5Z" />
      <path d="M16 16.5C10 17 5.5 14.5 4 10.5C7.8 10.8 12 12.8 16 16.5Z" />
      <path d="M16 16.5C22 17 26.5 14.5 28 10.5C24.2 10.8 20 12.8 16 16.5Z" />
      <path d="M11 19.5H21" />
    </svg>
  );
}

export default function MainCategorySection({ categories = [] }) {
  const cardsRef = useRef(null);

  if (!categories.length) return null;

  const findCat = (key) =>
    categories.find(
      (c) => (c.slug || '').toLowerCase() === key || (c.audience || '').toLowerCase() === key
    );

  const ordered = [
    { key: 'men', cat: findCat('men') || categories[0] },
    { key: 'women', cat: findCat('women') || categories[1] },
    { key: 'kids', cat: findCat('kids') || categories[2] },
  ].filter((x) => Boolean(x.cat));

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
          <div className={css.eyebrowRow}>
            <span className={css.hairline} aria-hidden="true" />
            <span className={css.eyebrow}>EXPLORE OUR RANGE</span>
            <span className={css.hairline} aria-hidden="true" />
          </div>
          <h2 id="main-categories-heading">Curated Categories</h2>
          <div className={css.ornamentRow} aria-hidden="true">
            <span className={css.ornamentLine} />
            <LotusOrnament />
            <span className={css.ornamentLine} />
          </div>
        </motion.header>

        <div className={css.cardsGrid} ref={cardsRef}>
          {ordered.map(({ key, cat }, idx) => {
            const theme = CARD_THEME[key] || CARD_THEME.men;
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
                    <span className={css.iconWrap}>
                      <CategoryIcon type={key} />
                    </span>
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
