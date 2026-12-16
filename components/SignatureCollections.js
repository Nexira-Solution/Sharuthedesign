'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { optimize } from '@/lib/utils';
import css from './SignatureCollections.module.css';

const EASE = [0.22, 1, 0.36, 1];
const CARD_COLORS = ['#481525', '#26372A', '#A66B45', '#754457', '#292A29', '#8D4258'];

function SignatureOrnament() {
  return (
    <svg width="34" height="16" viewBox="0 0 42 18" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9C9 4 14 4 19 9C24 14 29 14 34 9C36.5 6.5 38.5 7 39.5 9C38.5 11 36.5 11.5 34 9" />
      <path d="M38 9C33 4 28 4 23 9C18 14 13 14 8 9C5.5 6.5 3.5 7 2.5 9C3.5 11 5.5 11.5 8 9" />
      <circle cx="21" cy="9" r="1.5" fill="currentColor" />
    </svg>
  );
}

function SlantedCard({ item, color }) {
  return (
    <Link
      href={item.href || '/collections'}
      className={css.slantedCard}
      style={{ '--card-color': color }}
      aria-label={`${item.title} — ${item.cta || 'View Collection'}`}
    >
      <div className={css.unskew}>
        <div className={css.cardImageWrap}>
          {item.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={optimize(item.image, 900)} alt={item.title} loading="lazy" decoding="async" />
          ) : null}
        </div>
        <div className={css.cardShade} aria-hidden="true" />
        <div className={css.cardContent}>
          <h3>{item.title}</h3>
          <div className={css.cardMeta}>
            <span className={css.viewLabel}>{item.cta || 'View Collection'}</span>
            <span className={css.circleArrow} aria-hidden="true">
              <ArrowRight size={14} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

function MarqueeRow({ items, direction = -1, speed = 42, nudgeSignal }) {
  const trackRef = useRef(null);
  const pausedRef = useRef(false);
  const halfWidthRef = useRef(0);
  const x = useMotionValue(0);
  const prefersReduced = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  const duplicated = useMemo(() => [...items, ...items], [items]);

  const measure = useCallback(() => {
    if (!trackRef.current) return;
    const half = trackRef.current.scrollWidth / 2;
    halfWidthRef.current = half;
    // Start rightward row cleanly offset so both edges have visible partial cards
    if (direction > 0 && x.get() === 0 && half > 0) {
      x.set(-half / 2);
    }
  }, [direction, x]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    measure();
    window.addEventListener('resize', check);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('resize', measure);
    };
  }, [measure, duplicated.length]);

  useEffect(() => {
    if (!nudgeSignal || !halfWidthRef.current) return;
    const half = halfWidthRef.current;
    let next = x.get() + nudgeSignal;
    if (next <= -half) next += half;
    if (next >= 0) next -= half;
    x.set(next);
  }, [nudgeSignal, x]);

  useAnimationFrame((_, delta) => {
    if (prefersReduced || pausedRef.current) return;
    const half = halfWidthRef.current || (trackRef.current ? trackRef.current.scrollWidth / 2 : 0);
    if (!half) return;
    halfWidthRef.current = half;

    const pxPerSec = isMobile ? speed * 0.72 : speed;
    const step = direction * pxPerSec * (Math.min(delta, 50) / 1000);
    let next = x.get() + step;
    if (next <= -half) next += half;
    if (next > 0) next -= half;
    x.set(next);
  });

  return (
    <div
      className={css.marqueeViewport}
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; }}
      onFocusCapture={() => { pausedRef.current = true; }}
      onBlurCapture={() => { pausedRef.current = false; }}
    >
      <motion.div ref={trackRef} className={css.marqueeTrack} style={{ x }}>
        {duplicated.map((item, idx) => (
          <div key={`${item.id}-${idx}`} className={css.cardSlot}>
            <SlantedCard
              item={item}
              color={item.bgColor || CARD_COLORS[idx % CARD_COLORS.length]}
            />
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export default function SignatureCollections({
  eyebrow = 'SIGNATURE CAMPAIGN',
  title = 'The Signature Collections',
  subtitle = '',
  items = [],
}) {
  const [nudgeLeft, setNudgeLeft] = useState(0);
  const [nudgeRight, setNudgeRight] = useState(0);

  if (!items.length) return null;

  // Split dynamic backend collections cleanly into two distinct horizontal rows
  const row1Raw = items.filter((_, i) => i % 2 === 0);
  const row2Raw = items.filter((_, i) => i % 2 === 1);

  const ensureLength = (arr, fallbackPool) => {
    const base = arr.length ? [...arr] : [...fallbackPool];
    while (base.length < 4 && fallbackPool.length > 0) {
      base.push(fallbackPool[base.length % fallbackPool.length]);
    }
    return base;
  };

  const row1 = ensureLength(row1Raw, items);
  const row2 = ensureLength(row2Raw, items);

  return (
    <section className={css.section} aria-labelledby="signature-collections-heading">
      {/* Subtle burgundy fabric-inspired decorative glows */}
      <span className={css.fabricAccentLeft} aria-hidden="true" />
      <span className={css.fabricAccentRight} aria-hidden="true" />

      <div className={css.headerWrap}>
        <motion.header
          className={css.header}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.72, ease: EASE }}
        >
          <div className={css.eyebrowRow}>
            <span className={css.eyebrowLine} aria-hidden="true" />
            <span className={css.eyebrow}>{eyebrow}</span>
            <span className={css.eyebrowLine} aria-hidden="true" />
          </div>
          <h2 id="signature-collections-heading">{title}</h2>
          <div className={css.dividerRow} aria-hidden="true">
            <span className={css.dividerLine} />
            <SignatureOrnament />
            <span className={css.dividerLine} />
          </div>
          {subtitle && <p className={css.tagline}>{subtitle}</p>}
        </motion.header>
      </div>

      <div className={css.marqueeStage}>
        <button
          type="button"
          className={`${css.edgeControl} ${css.edgeLeft}`}
          onClick={() => {
            setNudgeLeft((n) => (n ? n + 260 : 260));
            setNudgeRight((n) => (n ? n - 260 : -260));
          }}
          aria-label="Previous signature collections"
        >
          <ChevronsLeft size={18} aria-hidden="true" />
        </button>

        <div className={css.rowsStack}>
          {/* Row 1: Right to Left */}
          <MarqueeRow items={row1} direction={-1} speed={44} nudgeSignal={nudgeLeft} />
          {/* Row 2: Left to Right */}
          <MarqueeRow items={row2} direction={1} speed={40} nudgeSignal={nudgeRight} />
        </div>

        <button
          type="button"
          className={`${css.edgeControl} ${css.edgeRight}`}
          onClick={() => {
            setNudgeLeft((n) => (n ? n - 260 : -260));
            setNudgeRight((n) => (n ? n + 260 : 260));
          }}
          aria-label="Next signature collections"
        >
          <ChevronsRight size={18} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
