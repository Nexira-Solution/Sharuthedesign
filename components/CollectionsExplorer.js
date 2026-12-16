'use client';

import { useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpDown, ChevronDown, Ruler, Search, Sparkles, X } from 'lucide-react';
import { optimize } from '@/lib/utils';
import css from '@/app/(site)/collections/collections.module.css';

const EASE = [0.22, 1, 0.36, 1];
const PAGE_SIZE = 16;

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
];

function CreationCard({ p, index, reduce }) {
  const imgSrc = p.images?.[0] || '';
  const aud = ['men', 'women', 'kids'].includes(p.audience) ? p.audience : 'men';

  return (
    <motion.article
      className={css.card}
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.5, delay: Math.min((index % 4) * 0.06, 0.18), ease: EASE }}
    >
      <div className={css.cardShell}>
        <Link href={`/collections/${p.slug}`} className={css.cardMediaLink} aria-label={p.name}>
          <div className={css.cardMedia}>
            {imgSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={optimize(imgSrc, 900)}
                alt={p.name}
                loading={index < 8 ? 'eager' : 'lazy'}
                decoding="async"
              />
            ) : (
              <div className="img-ph" />
            )}
          </div>
        </Link>

        <div className={css.cardBar}>
          <Link href={`/collections/${p.slug}`} className={css.cardTitleLink}>
            <h3>{p.name}</h3>
          </Link>
          <Link
            href={`/measurements?audience=${aud}&piece=${encodeURIComponent(p.name)}`}
            className={css.measureIconBtn}
            title={`Send measurements for ${p.name}`}
            aria-label={`Send measurements for ${p.name}`}
          >
            <Ruler size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

export default function CollectionsExplorer({
  categoryTree = [],
  products = [],
  settings = {},
  activeCategorySlug = 'all',
  activeSubcategorySlug = '',
  initialQuery = '',
  initialSort = 'featured',
}) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [isPending, startTransition] = useTransition();
  const [searchValue, setSearchValue] = useState(initialQuery);
  const [searchOpen, setSearchOpen] = useState(Boolean(initialQuery));
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  const mainCategories = useMemo(() => categoryTree.slice(0, 3), [categoryTree]);

  const activeCategory = useMemo(() => {
    if (!activeCategorySlug || activeCategorySlug === 'all') return null;
    return (
      mainCategories.find(
        (c) => c.slug === activeCategorySlug || c.audience === activeCategorySlug
      ) || null
    );
  }, [mainCategories, activeCategorySlug]);

  const subcategories = useMemo(
    () => (activeCategory ? activeCategory.subcategories || [] : []),
    [activeCategory]
  );

  const navigateWith = (patch) => {
    const next = {
      category: activeCategorySlug || 'all',
      subcategory: activeSubcategorySlug,
      q: searchValue.trim(),
      sort: initialSort,
      ...patch,
    };
    const params = new URLSearchParams();
    if (next.category && next.category !== 'all') params.set('category', next.category);
    if (next.category && next.category !== 'all' && next.subcategory) {
      params.set('subcategory', next.subcategory);
    }
    if (next.q) params.set('q', next.q);
    if (next.sort && next.sort !== 'featured') params.set('sort', next.sort);
    const qs = params.toString();
    setVisibleLimit(PAGE_SIZE);
    startTransition(() => {
      router.push(`/collections${qs ? `?${qs}` : ''}`);
    });
  };

  const handleMainSelect = (slug) => {
    navigateWith({ category: slug, subcategory: '' });
  };

  const handleSubSelect = (subSlug) => {
    navigateWith({ subcategory: subSlug });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigateWith({ q: searchValue.trim() });
  };

  const resetFilters = () => {
    setSearchValue('');
    setSearchOpen(false);
    navigateWith({
      category: activeCategory ? activeCategory.slug : 'all',
      subcategory: '',
      q: '',
      sort: 'featured',
    });
  };

  const visibleProducts = useMemo(
    () => products.slice(0, visibleLimit),
    [products, visibleLimit]
  );

  const bannerImage = settings?.creationsBannerImage || '';
  const bannerEyebrow = settings?.creationsEyebrow || 'BESPOKE ATELIER ARCHIVE';
  const bannerTitle = activeCategory
    ? `${activeCategory.name} Creations`
    : settings?.creationsTitle || 'Our Creations';
  const bannerDescription =
    activeCategory?.description ||
    settings?.creationsDescription ||
    'Explore our exclusive collections for men, women and kids.';

  const activeSubObj = subcategories.find((s) => s.slug === activeSubcategorySlug) || null;
  const scopeLabel = activeSubObj
    ? `${activeCategory.name} · ${activeSubObj.name}`
    : activeCategory
      ? activeCategory.name
      : 'All Collections';

  const hasFilters = Boolean(activeSubcategorySlug || initialQuery);

  return (
    <div className={css.explorer}>
      {/* SECTION 1: CREATIONS BANNER (330px desktop, deep burgundy, right-positioned couture banner) */}
      <header className={css.banner}>
        {bannerImage && (
          <div className={css.bannerMedia} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={optimize(bannerImage, 2200)}
              alt=""
              className={css.bannerImg}
              loading="eager"
              fetchPriority="high"
            />
          </div>
        )}

        <div className={css.wrap}>
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory ? activeCategory.slug : 'all'}
              className={css.bannerCopy}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              <span className={css.bannerEyebrow}>{bannerEyebrow}</span>
              <h1 className={css.bannerTitle}>{bannerTitle}</h1>
              <p className={css.bannerDesc}>{bannerDescription}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </header>

      {/* SECTIONS 2, 3, 4: WARM IVORY (#FFF9F1) NAVIGATION & TOOLBAR */}
      <div className={css.ivoryBand}>
        <div className={css.wrap}>
          {/* MAIN CATEGORY NAVIGATION (All, Men, Women, Kids) */}
          <nav className={css.mainTabs} aria-label="Main category navigation">
            {[
              { slug: 'all', name: 'All' },
              ...mainCategories.map((cat) => ({ slug: cat.slug, name: cat.name })),
            ].map((tab) => {
              const isOn = tab.slug === 'all'
                ? !activeCategory
                : activeCategory?.slug === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  className={`${css.mainTab} ${isOn ? css.mainTabActive : ''}`}
                  onClick={() => handleMainSelect(tab.slug)}
                  aria-current={isOn ? 'page' : undefined}
                >
                  <span>{tab.name}</span>
                  {isOn && (
                    <motion.span
                      layoutId={reduce ? undefined : 'main-cat-indicator'}
                      className={css.mainTabLine}
                      transition={{ duration: 0.28, ease: EASE }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* DYNAMIC SUBCATEGORY PILLS (shown for Men, Women, Kids) */}
          <AnimatePresence initial={false} mode="wait">
            {activeCategory && subcategories.length > 0 && (
              <motion.nav
                key={activeCategory.slug}
                className={css.subNav}
                aria-label={`${activeCategory.name} subcategories`}
                initial={reduce ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: EASE }}
              >
                <button
                  type="button"
                  className={`${css.subTab} ${!activeSubcategorySlug ? css.subTabActive : ''}`}
                  onClick={() => handleSubSelect('')}
                >
                  <span>All {activeCategory.name}</span>
                </button>

                {subcategories.map((sub) => {
                  const subOn = activeSubcategorySlug === sub.slug;
                  return (
                    <button
                      key={sub._id || sub.slug}
                      type="button"
                      className={`${css.subTab} ${subOn ? css.subTabActive : ''}`}
                      onClick={() => handleSubSelect(sub.slug)}
                    >
                      {sub.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={optimize(sub.image, 120)}
                          alt=""
                          className={css.subThumb}
                          loading="lazy"
                        />
                      )}
                      <span>{sub.name}</span>
                    </button>
                  );
                })}
              </motion.nav>
            )}
          </AnimatePresence>

          {/* COLLECTION TOOLBAR */}
          <div className={css.toolbar}>
            <div className={css.countInfo}>
              <span>
                <b>{products.length}</b>{' '}
                {products.length === 1 ? 'Creation' : 'Creations'} in {scopeLabel}
              </span>
              {hasFilters && (
                <button type="button" className={css.clearBtn} onClick={resetFilters}>
                  <X size={13} aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            <div className={css.controls}>
              {searchOpen ? (
                <form className={css.searchForm} onSubmit={handleSearchSubmit} role="search">
                  <Search size={15} className={css.searchIcon} aria-hidden="true" />
                  <input
                    type="search"
                    autoFocus
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    placeholder="Search creations..."
                    aria-label="Search creations"
                  />
                  <button
                    type="button"
                    className={css.searchClear}
                    onClick={() => {
                      setSearchValue('');
                      setSearchOpen(false);
                      if (initialQuery) navigateWith({ q: '' });
                    }}
                    aria-label="Close search"
                  >
                    <X size={14} />
                  </button>
                  <button type="submit" className={css.searchSubmit}>
                    Go
                  </button>
                </form>
              ) : (
                <button
                  type="button"
                  className={css.searchToggle}
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search"
                >
                  <Search size={15} aria-hidden="true" />
                  <span>Search</span>
                </button>
              )}

              <div className={css.sortWrap}>
                <ArrowUpDown size={14} className={css.sortIcon} aria-hidden="true" />
                <select
                  aria-label="Sort creations"
                  value={initialSort}
                  onChange={(e) => navigateWith({ sort: e.target.value })}
                  className={css.sortSelect}
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className={css.sortChevron} aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 5: PRODUCT COLLECTION GRID (#FFFFFF, 4 columns desktop, 2 columns tablet/mobile) */}
      <section className={css.gridSection} aria-label="Product collections">
        <div className={`${css.wrap} ${isPending ? css.pendingGrid : ''}`}>
          {products.length === 0 ? (
            <motion.div
              className={css.empty}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
            >
              <div className={css.emptyIcon}>
                <Sparkles size={26} aria-hidden="true" />
              </div>
              <h3>No Creations Found</h3>
              <p>
                No bespoke pieces matched your current filter in {scopeLabel}. View all available atelier creations instead.
              </p>
              <button type="button" className={css.emptyBtn} onClick={resetFilters}>
                View All {activeCategory ? activeCategory.name : 'Creations'}
              </button>
            </motion.div>
          ) : (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeCategorySlug}-${activeSubcategorySlug}-${initialSort}-${initialQuery}`}
                  className={css.grid}
                  initial={reduce ? false : { opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  {visibleProducts.map((p, idx) => (
                    <CreationCard key={p._id} p={p} index={idx} reduce={reduce} />
                  ))}
                </motion.div>
              </AnimatePresence>

              {products.length > visibleLimit && (
                <div className={css.loadMoreWrap}>
                  <button
                    type="button"
                    className={css.loadMoreBtn}
                    onClick={() => setVisibleLimit((v) => v + PAGE_SIZE)}
                  >
                    Load More Creations ({products.length - visibleLimit} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
