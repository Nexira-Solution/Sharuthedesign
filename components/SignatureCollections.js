'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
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

function CollectionCard({ item, color }) {
  return (
    <Link
      href={item.href || '/collections'}
      className={css.categoryCard}
      style={{ '--card-color': color }}
      aria-label={`${item.title} — ${item.cta || 'View Collection'}`}
    >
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
    </Link>
  );
}

function MarqueeRow({ items, rowLabel, initialDirection = 1 }) {
  const viewportRef = useRef(null);
  const dragRef = useRef(null);
  const draggedRef = useRef(false);
  const pausedRef = useRef(false);
  const hoveredRef = useRef(false);
  const resumeTimerRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    let frameId;
    let previousTime = 0;
    let direction = initialDirection;
    const viewport = viewportRef.current;
    if (viewport && direction < 0) {
      viewport.scrollLeft = viewport.scrollWidth - viewport.clientWidth;
    }

    const scroll = (time) => {
      const viewport = viewportRef.current;
      if (viewport && !pausedRef.current) {
        const maxScroll = viewport.scrollWidth - viewport.clientWidth;
        if (maxScroll > 0) {
          const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0;
          const next = viewport.scrollLeft + direction * elapsed * 0.022;
          if (next >= maxScroll) {
            viewport.scrollLeft = maxScroll;
            direction = -1;
          } else if (next <= 0) {
            viewport.scrollLeft = 0;
            direction = 1;
          } else {
            viewport.scrollLeft = next;
          }
        }
      }
      previousTime = time;
      frameId = window.requestAnimationFrame(scroll);
    };

    frameId = window.requestAnimationFrame(scroll);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(resumeTimerRef.current);
    };
  }, [items.length, initialDirection]);

  const startDrag = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pausedRef.current = true;
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, lastX: event.clientX, startScroll: viewportRef.current?.scrollLeft || 0 };
    draggedRef.current = false;
  };

  const moveDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (Math.abs(event.clientX - drag.startX) > 4) {
      draggedRef.current = true;
      if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    }
    drag.lastX = event.clientX;
    if (draggedRef.current && viewportRef.current) {
      viewportRef.current.scrollLeft = drag.startScroll - (event.clientX - drag.startX);
    }
  };

  const endDrag = (event) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    pausedRef.current = hoveredRef.current;
  };

  return (
    <div
      ref={viewportRef}
      className={css.marqueeViewport}
      role="region"
      aria-label={rowLabel}
      onPointerDown={startDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          hoveredRef.current = true;
          pausedRef.current = true;
        }
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') {
          hoveredRef.current = false;
          if (!dragRef.current) pausedRef.current = false;
        }
      }}
      onWheel={(event) => {
        if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          event.preventDefault();
          event.currentTarget.scrollLeft += event.deltaY;
        }
        pausedRef.current = true;
        window.clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = window.setTimeout(() => {
          pausedRef.current = hoveredRef.current || Boolean(dragRef.current);
        }, 1200);
      }}
      onClickCapture={(event) => {
        if (draggedRef.current) {
          event.preventDefault();
          event.stopPropagation();
          draggedRef.current = false;
        }
      }}
    >
      <div className={css.marqueeTrack}>
        {[...items, ...items].map((item, idx) => {
          const itemIndex = idx % items.length;
          return (
            <div key={`${item.id}-${idx}`} className={css.cardSlot}>
              <CollectionCard
                item={item}
                color={item.bgColor || CARD_COLORS[itemIndex % CARD_COLORS.length]}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function SignatureCollections({
  title = 'The Signature Collections',
  subtitle = '',
  items = [],
}) {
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
        <div className={css.rowsStack}>
          <MarqueeRow items={row1} rowLabel="Signature collections, first row" initialDirection={-1} />
          <MarqueeRow items={row2} rowLabel="Signature collections, second row" initialDirection={1} />
        </div>
      </div>
    </section>
  );
}
