'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { optimize } from '@/lib/utils';

export default function HeroBanner({
  src,
  alt = 'Sharu The Design Studio',
  title = '',
  subtitle = '',
  button1 = '',
  button1Href = '',
  button2 = '',
  button2Href = '',
}) {
  if (!src && !title && !subtitle) return null;

  return (
    <section className="hero-banner-wrap" aria-label={alt}>
      <motion.div
        className="hero-banner-frame"
        initial={{ opacity: 0, scale: 1.012 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        {src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={optimize(src, 1920)}
            alt={alt}
            className="hero-banner-img"
            loading="eager"
            fetchPriority="high"
            decoding="sync"
          />
        )}
        {(title || subtitle) && (
          <div className="hero-banner-copy">
            {title && <h1>{title}</h1>}
            {subtitle && <p>{subtitle}</p>}
            {(button1 || button2) && (
              <div className="hero-banner-actions">
                {button1 && <Link className="hero-banner-primary" href={button1Href || '/collections'}>{button1}</Link>}
                {button2 && <Link className="hero-banner-secondary" href={button2Href || '/measurements'}>{button2}</Link>}
              </div>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
}
