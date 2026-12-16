// Server-side data helpers (used by public pages for fast, SEO-friendly rendering)
import mongoose from 'mongoose';
import dbConnect from './mongo';
import { Product, Category, Guide, Setting } from './models';
import { isFamilyAudience } from './utils';

const clean = (d) => JSON.parse(JSON.stringify(d));

export const defaultSettings = {
  // Studio details
  storeName: 'Sharu The Design Studio',
  tagline: 'Bespoke Tailoring & Couture Studio for Men, Women & Kids',
  about:
    'Sharu The Design Studio is a bespoke tailoring and couture atelier dedicated to precision pattern-making, hand-embroidered bridal and groom wear, and personalized everyday elegance for men, women, and children.',
  address: 'No. 42, Designer Avenue, Fashion Quarter, Chennai, India',
  phone: '+91 98765 43210',
  whatsapp: '+91 98765 43210',
  email: 'studio@sharudesign.com',
  hours: 'Monday to Saturday, 10:00 AM to 8:30 PM',
  mapUrl: 'https://maps.google.com',
  instagram: 'https://instagram.com',
  facebook: 'https://facebook.com',

  // Theme (brand palette: #2B0B18, #C9A94E, #FFFFFF, #FFF9F3, #8A7A78)
  colorPrimary: '#2B0B18',
  colorAccent: '#C9A94E',
  colorBg: '#FFFFFF',
  colorText: '#2B0B18',
  colorDark: '#2B0B18',
  fontDisplay: 'DM Serif Display',
  fontBody: 'Manrope',
  fontScript: 'DM Serif Display',
  heroOverlay: '0.15',

  // Images (managed in backend / Cloudinary)
  heroImage: '',
  aboutImage: '',
  aboutHeroImage: '',
  brideImage: '',
  groomImage: '',
  measureBg: '',
  coupleBg: '',
  contactImage: '',

  // Hero
  heroTitle: 'Bespoke Wedding Couture',
  heroSubtitle:
    'Every Wedding Has a Story. Every Outfit Should Be Unique. Personalised outfits thoughtfully designed around you.',
  heroBtn1: 'Explore Our Creations',
  heroBtn1Href: '/collections',
  heroBtn2: 'Give Your Measurement',
  heroBtn2Href: '/measurements',
  tape: 'Bridal blouses, Lehengas, Sherwanis, Suits, Reception wear, Engagement outfits, Silk kurtas, Kids couture',

  // Signature Collections
  signatureTitle: 'The Signature Collections',
  signatureSubtitle: 'Crafted with Precision. Designed Around You.',

  // Our Creations Banner
  creationsBannerImage: '',
  creationsEyebrow: 'BESPOKE ATELIER ARCHIVE',
  creationsTitle: 'Our Creations',
  creationsDescription: 'Explore our exclusive collections for men, women and kids.',

  // About Us
  aboutActive: true,
  aboutEyebrow: 'The Atelier',
  aboutTitle: 'Sharu The Design Studio',
  aboutImageAlt: 'Sharu The Design Studio - About Banner',
  aboutHeroTitle: 'Crafted Around Your Story',
  aboutStory:
    'At Sharu The Design Studio, every garment begins with an intimate conversation and an exact pattern drafted solely for your posture, proportion, and occasion. From intricate hand-worked bridal blouses and reception lehengas to architectural menswear suits and gentle heritage silks for children, our master cutters and artisans craft pieces meant to be treasured for generations.',
  aboutCraftsmanshipTitle: 'Bespoke Tailoring & Personalized Craftsmanship',
  aboutCraftsmanshipText:
    'Each silhouette is hand-cut, basted with interior canvas structure, and finished with couture-grade seams and hand embroidery. Whether you visit our Chennai studio in person or submit your measurements from anywhere in the world, your garment receives dedicated master-tailor attention.',
  aboutScript: 'Designed Exclusively. Crafted Personally. Made for Your Moments.',
  aboutBtnText: 'Discover Our Story',
  aboutBtnHref: '/about',
  aboutGallery: [],

  // Contact
  contactEyebrow: 'Visit & Enquire',
  contactTitle: 'The Design Studio',
  contactText:
    'Schedule a private styling consultation, discuss custom wedding ensembles, or share your tailoring requirements with our atelier team.',
  mapEmbed: '',
  directionsText: 'Get Directions',
  whatsappBtnText: 'Chat on WhatsApp',

  // CTA Band
  ctaTitle: 'Give Your Measurement',
  ctaSub:
    'Design Consultation: Colour selection, design planning, styling and personalized consultation. Bespoke Tailoring: Custom stitching, embroidery coordination and perfect fitting.',
  bookText: 'Give Your Measurement',
  bookHref: '/measurements',

  // Sections & Legacy
  coupleTitle: 'Dressing The Couple',
  coupleSub: 'Start with the bride or the groom.',
  coupleTiles: [],
  brideTitle: 'For the bride',
  brideSub: 'Handcrafted and made to order.',
  brideTile: 'Bridal blouses, lehengas, sarees and reception wear.',
  groomTitle: 'For the groom',
  groomSub: 'Tailored to your build, finished for the day.',
  groomTile: 'Sherwanis, suits, jodhpuris and wedding kurtas.',
  measureTitle: 'Getting married from abroad? You still get a master tailor fit.',
  measureText:
    'Follow our illustrated guides, measure yourself at home, and send us your exact specifications for custom stitching.',
  measureBtn: 'Send my measurements',
  visitTitle: 'Book a design consultation',
  waText: 'Hello Sharu Studio, I would like to book a bespoke tailoring consultation.',
  steps: [
    { title: 'Choose who', text: 'Select Men, Women, or Kids.' },
    { title: 'Pick the garment', text: 'Shirt, kurta, blouse, lehenga, suit and more.' },
    { title: 'Follow the pictures', text: 'Every measurement point has a diagram and a tailor tip.' },
    { title: 'Review and send', text: 'Review your measurements and send them to our master cutter.' },
  ],
  navLinks: [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Our Creations', href: '/collections' },
    { label: 'Contact', href: '/#contact' },
  ],
  footerAbout:
    'Bespoke tailoring and couture studio for men, women, and kids. Designed exclusively, crafted personally.',
  footerExploreTitle: 'Explore',
  footerContactTitle: 'Studio Contact',
  footerCredit: 'Designed and developed by Nexira Solution',
  footerLinks: [
    { label: 'Home', href: '/' },
    { label: 'About Us', href: '/about' },
    { label: 'Our Creations', href: '/collections' },
    { label: 'Give Your Measurement', href: '/measurements' },
    { label: 'Track Order', href: '/track' },
  ],
};

// Saved values win, but blank fields fall back to the defaults above.
export function mergeSettings(doc) {
  const out = { ...defaultSettings };
  for (const [k, v] of Object.entries(doc || {})) {
    if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
    out[k] = v;
  }
  return out;
}

async function safe(fn, fallback) {
  try {
    await dbConnect();
    return clean(await fn());
  } catch (e) {
    console.error('[data error]', e.message);
    return fallback;
  }
}

export const getSettings = () =>
  safe(async () => mergeSettings(await Setting.findOne({ key: 'main' }).lean()), defaultSettings);

export const getCategories = ({ audience, parent, onlyMain = false, excludeFamily = false } = {}) =>
  safe(async () => {
    const f = { active: true };
    if (onlyMain) {
      f.parent = null;
    } else if (parent !== undefined) {
      f.parent = parent || null;
    }
    if (excludeFamily) {
      f.audience = { $nin: ['family', 'family-group'] };
    }
    if (audience) {
      if (isFamilyAudience(audience)) {
        f.$or = [{ audience: 'all' }, { audience: 'family' }, { audience: 'family-group' }];
      } else {
        f.$or = [{ audience: 'all' }, { audience }, { audience: { $exists: false } }];
      }
    }
    return Category.find(f).populate('parent').sort({ order: 1, name: 1 }).lean();
  }, []);

export const getCategoryTree = ({ excludeFamily = true } = {}) =>
  safe(async () => {
    const filter = { active: true };
    if (excludeFamily) filter.audience = { $nin: ['family', 'family-group'] };
    const all = await Category.find(filter).sort({ order: 1, name: 1 }).lean();

    const mains = all.filter((c) => !c.parent && ['men', 'women', 'kids'].includes(c.audience));
    // Fallback if main categories aren't strictly tagged with parent:null yet
    const byId = new Map(all.map((c) => [String(c._id), c]));

    const tree = mains.map((main) => {
      const children = all.filter((c) => {
        if (!c.parent) return false;
        const pid = typeof c.parent === 'object' ? String(c.parent._id || c.parent) : String(c.parent);
        return pid === String(main._id);
      });
      return { ...main, subcategories: children };
    });

    // Also collect any orphan subcategories with matching audience if not assigned to a parent
    tree.forEach((main) => {
      const assignedIds = new Set(main.subcategories.map((s) => String(s._id)));
      all.forEach((c) => {
        if (String(c._id) === String(main._id)) return;
        if (!c.parent && c.audience === main.audience && !['men', 'women', 'kids'].includes(c.slug)) {
          if (!assignedIds.has(String(c._id))) {
            main.subcategories.push(c);
          }
        }
      });
    });

    // Sort Men, Women, Kids cleanly by order
    const ordered = tree.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    // Attach first matching product thumbnail for any subcategory lacking an uploaded image
    const missingImgSubs = ordered.flatMap((m) => (m.subcategories || []).filter((s) => !s.image));
    if (missingImgSubs.length) {
      const subIds = missingImgSubs.map((s) => s._id);
      const sampleProds = await Product.find({
        active: true,
        images: { $exists: true, $ne: [] },
        $or: [{ subcategory: { $in: subIds } }, { category: { $in: subIds } }],
      })
        .select('subcategory category images')
        .sort({ featured: -1, createdAt: -1 })
        .lean();
      missingImgSubs.forEach((s) => {
        const sid = String(s._id);
        const match = sampleProds.find(
          (p) => String(p.subcategory || '') === sid || String(p.category || '') === sid
        );
        if (match?.images?.[0]) s.image = match.images[0];
      });
    }

    return ordered;
  }, []);

export const getGuides = ({ audience, excludeFamily = true } = {}) =>
  safe(async () => {
    const f = { active: true };
    if (audience) {
      if (isFamilyAudience(audience)) {
        f.$or = [{ audience: 'family' }, { audience: 'family-group' }];
      } else {
        f.audience = audience;
      }
    } else if (excludeFamily) {
      f.audience = { $in: ['men', 'women', 'kids'] };
    }
    return Guide.find(f).sort({ audience: 1, title: 1 }).lean();
  }, []);

const resolveCategoryDoc = async (identifier) => {
  if (!identifier) return null;
  if (mongoose.isValidObjectId(identifier)) {
    return Category.findById(identifier).lean();
  }
  return Category.findOne({ slug: identifier }).lean();
};

const parsePriceNum = (priceStr = '') => {
  const num = parseFloat(String(priceStr).replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) ? num : Number.MAX_SAFE_INTEGER;
};

export const getProducts = ({
  audience,
  category,
  subcategory,
  featured,
  q,
  sort = 'featured',
  excludeFamily = true,
  limit = 120,
} = {}) =>
  safe(async () => {
    const f = { active: true };
    const andClauses = [];

    if (excludeFamily && !isFamilyAudience(audience)) {
      andClauses.push({ audience: { $in: ['men', 'women', 'kids'] } });
    }

    if (audience) {
      if (isFamilyAudience(audience)) {
        andClauses.push({ $or: [{ audience: 'family' }, { audience: 'family-group' }, { groupMatching: true }] });
      } else {
        andClauses.push({ audience });
      }
    }

    if (category) {
      const catDoc = await resolveCategoryDoc(category);
      if (catDoc) {
        const childDocs = await Category.find({ parent: catDoc._id, active: true }).select('_id').lean();
        const catIds = [catDoc._id, ...childDocs.map((c) => c._id)];
        const catOr = [{ category: { $in: catIds } }, { subcategory: { $in: catIds } }];
        // If it's a top-level main category (Men/Women/Kids), also include products matching its audience
        if (!catDoc.parent && ['men', 'women', 'kids'].includes(catDoc.audience)) {
          catOr.push({ audience: catDoc.audience });
        }
        andClauses.push({ $or: catOr });
      } else if (['men', 'women', 'kids'].includes(String(category).toLowerCase())) {
        andClauses.push({ audience: String(category).toLowerCase() });
      }
    }

    if (subcategory) {
      const subDoc = await resolveCategoryDoc(subcategory);
      if (subDoc) {
        andClauses.push({ $or: [{ subcategory: subDoc._id }, { category: subDoc._id }] });
      } else {
        return [];
      }
    }

    if (featured) f.featured = true;
    if (q) {
      const regex = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      andClauses.push({ $or: [{ name: regex }, { description: regex }, { fabric: regex }] });
    }

    if (andClauses.length) {
      f.$and = andClauses;
    }

    let sortObj = { featured: -1, order: 1, createdAt: -1 };
    if (sort === 'newest') sortObj = { createdAt: -1, order: 1 };
    else if (sort === 'oldest') sortObj = { createdAt: 1, order: 1 };
    else if (sort === 'az') sortObj = { name: 1 };
    else if (sort === 'za') sortObj = { name: -1 };

    const docs = await Product.find(f)
      .populate('category')
      .populate('subcategory')
      .sort(sortObj)
      .limit(limit)
      .lean();

    if (sort === 'price-asc') {
      docs.sort((a, b) => parsePriceNum(a.price) - parsePriceNum(b.price));
    } else if (sort === 'price-desc') {
      const valDesc = (p) => {
        const num = parseFloat(String(p.price || '').replace(/[^0-9.]/g, ''));
        return Number.isFinite(num) ? num : -1;
      };
      docs.sort((a, b) => valDesc(b) - valDesc(a));
    }

    return docs;
  }, []);

export const getProduct = (slug) =>
  safe(() => Product.findOne({ slug, active: true }).populate('category').populate('subcategory').lean(), null);

const SIGNATURE_PALETTE = ['#481525', '#26372A', '#A66B45', '#754457', '#292A29', '#8D4258'];

export const getSignatureCollections = () =>
  safe(async () => {
    const [settingsDoc, cats, prods] = await Promise.all([
      Setting.findOne({ key: 'main' }).lean(),
      Category.find({ active: true, audience: { $in: ['men', 'women', 'kids'] } })
        .populate('parent')
        .sort({ order: 1, name: 1 })
        .lean(),
      Product.find({ active: true, audience: { $in: ['men', 'women', 'kids'] } })
        .populate('category')
        .populate('subcategory')
        .sort({ featured: -1, order: 1, createdAt: -1 })
        .limit(24)
        .lean(),
    ]);

    const items = [];
    const seenKeys = new Set();

    const pushItem = (raw) => {
      if (!raw || !raw.image || !raw.title) return;
      const key = `${raw.title.trim().toLowerCase()}`;
      if (seenKeys.has(key)) return;
      seenKeys.add(key);
      const idx = items.length;
      items.push({
        id: raw.id || `sig-${idx}`,
        title: raw.title.trim(),
        image: raw.image,
        href: raw.href || '/collections',
        cta: raw.cta || 'View Collection',
        bgColor: raw.bgColor || SIGNATURE_PALETTE[idx % SIGNATURE_PALETTE.length],
      });
    };

    // 1. Admin-configured Signature Tiles (Settings > Signature Collections)
    (settingsDoc?.coupleTiles || []).forEach((t, i) => {
      // Fix legacy hrefs cleanly if needed while honoring admin route
      let href = t.href || '/collections';
      if (href === '/collections?audience=women') href = '/collections?category=women';
      if (href === '/collections?audience=men') href = '/collections?category=men';
      pushItem({
        id: `tile-${i}`,
        title: String(t.title || '').replace(/\n+/g, ' '),
        image: t.image,
        href,
        cta: 'View Collection',
        bgColor: t.bgColor,
      });
    });

    // 2. Dynamic backend Subcategories & Main Categories (Men, Women, Kids)
    const prioritizedCats = [
      ...cats.filter((c) => !c.parent),
      ...cats.filter((c) => Boolean(c.parent)),
    ];
    prioritizedCats.forEach((c) => {
      if (!c.image) return;
      const parentSlug = c.parent?.slug || (['men', 'women', 'kids'].includes(c.audience) ? c.audience : '');
      const href = c.parent && parentSlug
        ? `/collections?category=${encodeURIComponent(parentSlug)}&subcategory=${encodeURIComponent(c.slug)}`
        : `/collections?category=${encodeURIComponent(c.slug)}`;
      const label = c.parent ? `${c.name} Collection` : c.name.endsWith('s') ? `${c.name} Collection` : `${c.name}'s Collection`;
      pushItem({
        id: `cat-${c._id}`,
        title: label,
        image: c.image,
        href,
        cta: 'View Collection',
      });
    });

    // 3. Dynamic backend Products (featured & recent)
    prods.forEach((p) => {
      if (!p.images?.[0]) return;
      pushItem({
        id: `prod-${p._id}`,
        title: p.name,
        image: p.images[0],
        href: `/collections/${p.slug}`,
        cta: 'View Collection',
      });
    });

    return items;
  }, []);
