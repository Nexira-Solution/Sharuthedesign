'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
  Ruler,
  MessageCircle,
  Sparkles,
  Palette,
} from 'lucide-react';
import { audienceLabel, optimize } from '@/lib/utils';
import css from '@/app/(site)/collections/[slug]/product.module.css';
import collectionCss from '@/app/(site)/collections/collections.module.css';

const EASE = [0.22, 1, 0.36, 1];

const COLOR_MAP = {
  obsidian: '#18181B',
  black: '#161618',
  charcoal: '#2E2F34',
  navy: '#102E50',
  midnight: '#122240',
  blue: '#1E467A',
  royal: '#1F3A73',
  maroon: '#4E1426',
  burgundy: '#3B101F',
  wine: '#5A162B',
  crimson: '#8B182C',
  red: '#9A1D2F',
  ruby: '#7B112B',
  emerald: '#123C2B',
  green: '#2A4D36',
  olive: '#5A6641',
  sage: '#6E7D5E',
  ivory: '#EDE2CE',
  cream: '#F3E9D8',
  offwhite: '#F5EFE4',
  white: '#F7F4EE',
  champagne: '#DFC99B',
  beige: '#D8C5A8',
  gold: '#D6B34A',
  mustard: '#C49A34',
  rose: '#C68A8B',
  pink: '#D89AA4',
  blush: '#E4B7BC',
  lavender: '#9B89B3',
  purple: '#4E2A5C',
  plum: '#4A1D3D',
  peach: '#E4A88B',
  rust: '#944329',
  bronze: '#8B5A3C',
  brown: '#563928',
  teal: '#155052',
  silver: '#BFC2C6',
  grey: '#7C7F84',
  gray: '#7C7F84',
};

function resolveSwatchColor(label = '') {
  const s = String(label).trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) return s;
  const low = s.toLowerCase().replace(/[^a-z]/g, '');
  if (COLOR_MAP[low]) return COLOR_MAP[low];
  const words = s.toLowerCase().split(/\s+/);
  for (let i = words.length - 1; i >= 0; i -= 1) {
    const clean = words[i].replace(/[^a-z]/g, '');
    if (COLOR_MAP[clean]) return COLOR_MAP[clean];
  }
  // Deterministic couture fallback hue for unrecognized custom color names
  const hash = [...s].reduce((acc, ch) => acc + ch.charCodeAt(0) * 17, 0);
  const palette = ['#350817', '#102E50', '#123C2B', '#8B5A3C', '#D6B34A', '#5A162B'];
  return palette[hash % palette.length];
}

export default function ProductDetailClient({
  product,
  related = [],
  whatsappNumber = '',
}) {
  const reduce = useReducedMotion();
  const images = (product.images || []).filter(Boolean);
  const colors = (product.colors || []).filter(Boolean);
  const aud = ['men', 'women', 'kids'].includes(product.audience) ? product.audience : 'women';

  const [activeIdx, setActiveIdx] = useState(0);
  const [imgErrors, setImgErrors] = useState({});
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const [selectedColor, setSelectedColor] = useState(colors[0] || '');

  const thumbRailRef = useRef(null);
  const relatedTrackRef = useRef(null);

  const curImg = images[activeIdx] || images[0] || '';
  const hasCurError = Boolean(imgErrors[activeIdx]);

  const stepImage = useCallback(
    (delta) => {
      if (images.length <= 1) return;
      setActiveIdx((prev) => (prev + delta + images.length) % images.length);
    },
    [images.length]
  );

  useEffect(() => {
    setActiveIdx(0);
    setSelectedColor((product.colors || [])[0] || '');
    setImgErrors({});
    setLightboxOpen(false);
    setLightboxZoomed(false);
  }, [product._id, product.colors]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setLightboxZoomed(false);
      } else if (e.key === 'ArrowRight') {
        stepImage(1);
      } else if (e.key === 'ArrowLeft') {
        stepImage(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, stepImage]);

  const scrollRelated = (dir) => {
    const el = relatedTrackRef.current;
    if (!el) return;
    const step = Math.max(el.clientWidth * 0.72, 280);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const handleThumbArrow = (dir) => {
    if (images.length > 1) {
      stepImage(dir);
    }
    if (thumbRailRef.current) {
      thumbRailRef.current.scrollBy({ top: dir * 96, behavior: 'smooth' });
    }
  };

  const waDigits = String(whatsappNumber || '').replace(/[^0-9]/g, '');
  const waParts = [
    `Hello Sharu The Design Studio, I would like to consult on bespoke tailoring for "${product.name}".`,
    product.category?.name ? `Category: ${product.category.name}` : `Collection: ${audienceLabel(aud)}`,
    product.subcategory?.name && product.subcategory.name !== product.category?.name
      ? `Style: ${product.subcategory.name}`
      : '',
    product.fabric ? `Craft & Fabric: ${product.fabric}` : '',
    selectedColor ? `Selected Palette: ${selectedColor}` : '',
  ].filter(Boolean);
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waParts.join('\n'))}`
    : null;

  const measureHref = `/measurements?audience=${aud}&piece=${encodeURIComponent(product.name)}`;

  const showCategory = product.category?.name || audienceLabel(aud);
  const showSubcategory =
    product.subcategory &&
    String(product.subcategory._id) !== String(product.category?._id) &&
    product.subcategory.name !== showCategory;

  return (
    <div className={css.wrapper}>
      {/* BREADCRUMB */}
      <nav className={`${css.wrap} ${css.breadcrumb}`} aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span className={css.bcSep} aria-hidden="true">&gt;</span>
        <Link href="/collections">Creations</Link>
        <span className={css.bcSep} aria-hidden="true">&gt;</span>
        <Link href={`/collections?category=${aud}`}>{showCategory}</Link>
        {showSubcategory && (
          <>
            <span className={css.bcSep} aria-hidden="true">&gt;</span>
            <Link href={`/collections?category=${aud}&subcategory=${product.subcategory.slug}`}>
              {product.subcategory.name}
            </Link>
          </>
        )}
        <span className={css.bcSep} aria-hidden="true">&gt;</span>
        <span className={css.bcCurrent}>{product.name}</span>
      </nav>

      {/* MAIN TWO-COLUMN PRODUCT SECTION */}
      <section className={`${css.wrap} ${css.productSection}`}>
        {/* LEFT COLUMN (50%): VERTICAL THUMBNAIL RAIL + MAIN PORTRAIT STAGE */}
        <motion.div
          className={css.leftCol}
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE }}
        >
          {images.length > 0 && (
            <div className={css.thumbColumn}>
              <button
                type="button"
                className={css.thumbArrow}
                onClick={() => handleThumbArrow(-1)}
                disabled={images.length <= 1}
                aria-label="Previous image thumbnail"
              >
                <ChevronUp size={16} />
              </button>

              <div
                ref={thumbRailRef}
                className={css.thumbRail}
                role="tablist"
                aria-label="Product gallery thumbnails"
              >
                {images.map((src, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View image ${idx + 1}`}
                      className={`${css.thumbBtn} ${isActive ? css.thumbBtnActive : ''}`}
                      onClick={() => setActiveIdx(idx)}
                    >
                      {imgErrors[idx] ? (
                        <div className={css.thumbFallback} />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={optimize(src, 240)}
                          alt=""
                          loading="lazy"
                          onError={() => setImgErrors((prev) => ({ ...prev, [idx]: true }))}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className={css.thumbArrow}
                onClick={() => handleThumbArrow(1)}
                disabled={images.length <= 1}
                aria-label="Next image thumbnail"
              >
                <ChevronDown size={16} />
              </button>
            </div>
          )}

          {/* LARGE PORTRAIT IMAGE STAGE */}
          <div className={css.stageCol}>
            <div
              className={css.mainStage}
              onClick={() => curImg && !hasCurError && setLightboxOpen(true)}
              role={curImg && !hasCurError ? 'button' : undefined}
              tabIndex={curImg && !hasCurError ? 0 : undefined}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && curImg && !hasCurError) {
                  e.preventDefault();
                  setLightboxOpen(true);
                }
              }}
              aria-label={curImg && !hasCurError ? `View fullscreen preview of ${product.name}` : product.name}
            >
              {curImg && !hasCurError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={optimize(curImg, 1400)}
                  alt={product.name}
                  className={css.mainImage}
                  loading="eager"
                  fetchPriority="high"
                  onError={() => setImgErrors((prev) => ({ ...prev, [activeIdx]: true }))}
                />
              ) : (
                <div className={css.stageFallback}>
                  <Sparkles size={28} aria-hidden="true" />
                  <span>{product.name}</span>
                </div>
              )}

              {curImg && !hasCurError && (
                <button
                  type="button"
                  className={css.expandBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxOpen(true);
                  }}
                  aria-label="Open fullscreen image preview"
                >
                  <Maximize2 size={16} />
                </button>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className={`${css.stageNav} ${css.stageNavPrev}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      stepImage(-1);
                    }}
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    className={`${css.stageNav} ${css.stageNavNext}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      stepImage(1);
                    }}
                    aria-label="Next image"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* RIGHT COLUMN (50%): LUXURY CREAM & GOLD DASHED DETAILS PANEL */}
        <motion.div
          className={css.rightCol}
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08, ease: EASE }}
        >
          <div className={css.detailCard}>
            {/* Category Breadcrumb Tags */}
            <div className={css.tagsRow}>
              <Link href={`/collections?category=${aud}`} className={css.tagPill}>
                {showCategory}
              </Link>
              {showSubcategory && (
                <Link
                  href={`/collections?category=${aud}&subcategory=${product.subcategory.slug}`}
                  className={css.tagPill}
                >
                  {product.subcategory.name}
                </Link>
              )}
              {product.featured && (
                <span className={`${css.tagPill} ${css.tagGold}`}>Signature Piece</span>
              )}
            </div>

            <h1 className={css.productTitle}>{product.name}</h1>

            {product.description && (
              <p className={css.productDesc}>{product.description}</p>
            )}

            {/* Craft & Fabric + Palette Options */}
            {(product.fabric || colors.length > 0) && (
              <div
                className={`${css.specGrid} ${
                  product.fabric && colors.length > 0 ? css.specGridTwo : ''
                }`}
              >
                {product.fabric && (
                  <div className={css.specBox}>
                    <div className={css.specLabel}>
                      <Sparkles size={14} aria-hidden="true" />
                      <span>CRAFT &amp; FABRIC</span>
                    </div>
                    <p className={css.specValue}>{product.fabric}</p>
                  </div>
                )}

                {colors.length > 0 && (
                  <div className={css.specBox}>
                    <div className={css.specLabel}>
                      <Palette size={14} aria-hidden="true" />
                      <span>PALETTE OPTIONS</span>
                    </div>
                    <div className={css.swatchRow} role="radiogroup" aria-label="Select palette option">
                      {colors.map((colorName) => {
                        const isSelected = selectedColor === colorName;
                        const swatchHex = resolveSwatchColor(colorName);
                        return (
                          <button
                            key={colorName}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            aria-label={colorName}
                            title={colorName}
                            className={`${css.swatchBtn} ${isSelected ? css.swatchBtnActive : ''}`}
                            style={{ backgroundColor: swatchHex }}
                            onClick={() => setSelectedColor(colorName)}
                          />
                        );
                      })}
                    </div>
                    {selectedColor && (
                      <span className={css.swatchName}>{selectedColor}</span>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* CTA Buttons Row */}
            <div className={css.actionsRow}>
              <Link href={measureHref} className={css.primaryBtn}>
                <Ruler size={17} aria-hidden="true" />
                <span>Give Your Measurement</span>
              </Link>

              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={css.secondaryBtn}
                  aria-label="Consult on WhatsApp"
                >
                  <MessageCircle size={17} aria-hidden="true" />
                  <span>Consult on WhatsApp</span>
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </section>

      {/* RELATED CREATIONS HORIZONTAL CAROUSEL */}
      {related.length > 0 && (
        <section className={css.relatedSection} aria-labelledby="related-creations-heading">
          <div className={css.wrap}>
            <div className={css.relatedHeader}>
              <span className={css.relatedLine} aria-hidden="true" />
              <h2 id="related-creations-heading">Related Creations</h2>
              <span className={css.relatedLine} aria-hidden="true" />
            </div>

            <div className={css.carouselShell}>
              <button
                type="button"
                className={`${css.carouselArrow} ${css.carouselPrev}`}
                onClick={() => scrollRelated(-1)}
                aria-label="Previous related creations"
              >
                <ChevronLeft size={18} />
              </button>

              <div ref={relatedTrackRef} className={css.carouselTrack}>
                {related.map((item) => {
                  const thumb = item.images?.[0] || '';
                  const aud = ['men', 'women', 'kids'].includes(item.audience) ? item.audience : 'men';
                  return (
                    <article key={item._id || item.slug} className={collectionCss.card}>
                      <div className={`${collectionCss.cardShell} ${css.relatedCard}`}>
                        <Link href={`/collections/${item.slug}`} className={collectionCss.cardMediaLink} aria-label={item.name}>
                          <div className={`${collectionCss.cardMedia} ${css.relatedMedia}`}>
                            {thumb ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={optimize(thumb, 720)}
                                alt={item.name}
                                loading="lazy"
                              />
                            ) : (
                              <div className={css.relatedFallback}>
                                <Sparkles size={20} aria-hidden="true" />
                              </div>
                            )}
                          </div>
                        </Link>

                        <div className={collectionCss.cardBar}>
                          <Link href={`/collections/${item.slug}`} className={collectionCss.cardTitleLink}>
                            <h3>{item.name}</h3>
                          </Link>
                          <Link
                            href={`/measurements?audience=${aud}&piece=${encodeURIComponent(item.name)}`}
                            className={collectionCss.measureIconBtn}
                            title={`Send measurements for ${item.name}`}
                            aria-label={`Send measurements for ${item.name}`}
                          >
                            <Ruler size={16} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              <button
                type="button"
                className={`${css.carouselArrow} ${css.carouselNext}`}
                onClick={() => scrollRelated(1)}
                aria-label="Next related creations"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* FULLSCREEN LIGHTBOX PREVIEW */}
      {lightboxOpen && curImg && !hasCurError && (
        <div
          className={css.lightboxOverlay}
          onClick={() => {
            setLightboxOpen(false);
            setLightboxZoomed(false);
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image preview`}
        >
          <div className={css.lightboxInner} onClick={(e) => e.stopPropagation()}>
            <div className={css.lightboxTopBar}>
              <span className={css.lightboxTitle}>{product.name}</span>
              <div className={css.lightboxBtns}>
                <button
                  type="button"
                  className={css.lightboxIconBtn}
                  onClick={() => setLightboxZoomed((z) => !z)}
                  aria-label={lightboxZoomed ? 'Zoom out' : 'Zoom in'}
                >
                  {lightboxZoomed ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
                </button>
                <button
                  type="button"
                  className={css.lightboxIconBtn}
                  onClick={() => {
                    setLightboxOpen(false);
                    setLightboxZoomed(false);
                  }}
                  aria-label="Close fullscreen preview"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className={css.lightboxStage}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={optimize(curImg, 2000)}
                alt={product.name}
                className={`${css.lightboxImg} ${lightboxZoomed ? css.lightboxImgZoomed : ''}`}
                onClick={() => setLightboxZoomed((z) => !z)}
              />
            </div>

            {images.length > 1 && (
              <div className={css.lightboxFooter}>
                <button
                  type="button"
                  className={css.lightboxNavBtn}
                  onClick={() => stepImage(-1)}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className={css.lightboxCount}>
                  {activeIdx + 1} / {images.length}
                </span>
                <button
                  type="button"
                  className={css.lightboxNavBtn}
                  onClick={() => stepImage(1)}
                  aria-label="Next image"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
