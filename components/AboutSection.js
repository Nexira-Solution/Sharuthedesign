'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { optimize } from '@/lib/utils';
import css from './AboutSection.module.css';

const EASE = [0.22, 1, 0.36, 1];

export default function AboutSection({ settings }) {
  const reduce = useReducedMotion();

  if (!settings || settings.aboutActive === false) return null;

  const {
    aboutImage,
    aboutImageAlt,
    aboutEyebrow,
    aboutTitle,
    about,
    aboutScript,
  } = settings;

  const eyebrow = String(aboutEyebrow || '').trim().toLowerCase() === 'the atelier' ? '' : aboutEyebrow;
  const hasContent = Boolean(aboutImage || eyebrow || aboutTitle || about || aboutScript);
  if (!hasContent) return null;

  const paragraphs = String(about || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  return (
    <section
      className={css.section}
      id="about-preview"
      aria-labelledby={aboutTitle ? 'about-preview-heading' : undefined}
    >
      {aboutImage && (
        <motion.div
          className={css.bannerWrap}
          initial={reduce ? false : { opacity: 0, scale: 1.025 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.9, ease: EASE }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={optimize(aboutImage, 2000)}
            alt={aboutImageAlt || aboutTitle || ''}
            className={css.bannerImg}
            loading="lazy"
          />
        </motion.div>
      )}

      {(eyebrow || aboutTitle || paragraphs.length > 0 || aboutScript) && (
        <div className={css.content}>
          {eyebrow && (
            <motion.span
              className={css.eyebrow}
              initial={reduce ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              {eyebrow}
            </motion.span>
          )}

          {aboutTitle && (
            <motion.h2
              id="about-preview-heading"
              className={css.title}
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE }}
            >
              {aboutTitle}
            </motion.h2>
          )}

          {paragraphs.length > 0 && (
            <div className={css.descriptionWrap}>
              {paragraphs.map((p, idx) => (
                <motion.p
                  key={idx}
                  className={css.description}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.65, delay: 0.16 + idx * 0.08, ease: EASE }}
                >
                  {p}
                </motion.p>
              ))}
            </div>
          )}

          {aboutScript && (
            <motion.p
              className={css.tagline}
              initial={reduce ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.75, delay: 0.24 + paragraphs.length * 0.05, ease: EASE }}
            >
              {aboutScript}
            </motion.p>
          )}

        </div>
      )}
    </section>
  );
}
