'use client';
import { motion } from 'framer-motion';
import { optimize } from '@/lib/utils';

export default function HeroBanner({ src, alt = 'Sharu The Design Studio' }) {
  if (!src) return null;

  return (
    <section className="hero-banner-wrap" aria-label={alt}>
      <motion.div
        className="hero-banner-frame"
        initial={{ opacity: 0, scale: 1.012 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={optimize(src, 1920)}
          alt={alt}
          className="hero-banner-img"
          loading="eager"
          fetchPriority="high"
          decoding="sync"
        />
      </motion.div>
    </section>
  );
}
