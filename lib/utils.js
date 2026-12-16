export const slugify = (s = '') =>
  s.toString().toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export const AUDIENCES = [
  { key: 'men', label: 'Men', desc: 'Shirts, Pants, Kurtas, Suits, Wedding Suits, Blazers, Traditional Wear' },
  { key: 'women', label: 'Women', desc: 'Sarees, Blouses, Kurtis, Lehengas, Gowns, Salwars, Reception Wear, Wedding Blouses' },
  { key: 'kids', label: 'Kids', desc: 'Boys Wear, Girls Wear, Pattu Pavadai, Kids Kurtas, Kids Suits, Frocks' },
];

export const ALL_AUDIENCES = [
  ...AUDIENCES,
  { key: 'family', label: 'Family & Groups', desc: 'Matching Couple, Dad & Son, Mom & Daughter, Full Family Sets' },
];

export const isFamilyAudience = (k = '') => k === 'family' || k === 'family-group' || k === 'group';

export const normalizeAudience = (k = '') => (isFamilyAudience(k) ? 'family' : k);

export const audienceLabel = (k = '') => {
  if (isFamilyAudience(k)) return 'Family & Groups';
  return ALL_AUDIENCES.find((a) => a.key === k)?.label || k;
};

// Cloudinary on-the-fly optimisation (auto format + quality + width)
export const optimize = (url, w = 800) =>
  url && url.includes('/upload/') ? url.replace('/upload/', `/upload/f_auto,q_auto,w_${w}/`) : url;

export const digits = (s = '') => s.replace(/\D/g, '');
