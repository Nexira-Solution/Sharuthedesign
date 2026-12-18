'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Ruler, Menu, X } from 'lucide-react';
import { TRACKING_ENABLED } from '@/lib/features';
import css from './Navbar.module.css';

const FALLBACK = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Our Creations', href: '/collections' },
  { label: 'Contact', href: '/contact' },
];

export default function Navbar({ name = 'Sharu The Design Studio', s = {} }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  const normalizeHref = (href) => (href === '/#contact' ? '/contact' : href || '/');
  const rawLinks = s.navLinks?.length ? s.navLinks : FALLBACK;
  const links = rawLinks
    .map((l) => ({ ...l, href: normalizeHref(l.href) }))
    .filter((l) => l.href !== '/gallery' && (TRACKING_ENABLED || l.href !== '/track'));
  const bookHref = s.bookHref || '/measurements';
  const bookText = s.bookText || 'Give Your Measurement';

  useEffect(() => {
    const onScroll = () => setScrolled((window.scrollY || 0) > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [path]);

  const style = {
    ...(s.colorDark && { '--nav-solid': s.colorDark }),
    ...(s.colorAccent && { '--nav-gold': s.colorAccent }),
  };

  const isActive = (href) => {
    if (href === '/') return path === '/';
    if (href.startsWith('/#')) return false;
    return path.startsWith(href);
  };

  return (
    <header className={`${css.nav} ${scrolled ? css.scrolled : ''}`} style={style}>
      <div className={css.in}>
        <Link href="/" className={css.logo} aria-label={name}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-light.png" alt={name} />
        </Link>

        <nav className={css.links} aria-label="Main navigation">
          {links.map((l, i) => {
            const active = isActive(l.href || '/');
            return (
              <Link key={i} href={l.href || '/'} className={active ? css.active : ''}>
                <span>{l.label}</span>
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className={css.underline}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className={css.right}>
          <Link href={bookHref} className={css.cta}>
            <Ruler size={14} aria-hidden="true" />
            <span>{bookText}</span>
          </Link>

          <button
            type="button"
            className={css.burger}
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className={css.mobile}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={css.mobileIn}>
              {links.map((l, i) => (
                <Link
                  key={i}
                  href={l.href || '/'}
                  className={isActive(l.href || '/') ? css.mobileActive : ''}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </Link>
              ))}
              <Link href={bookHref} className={css.mobileCta} onClick={() => setOpen(false)}>
                <Ruler size={15} aria-hidden="true" /> {bookText}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
