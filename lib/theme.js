// Fonts the admin can choose from. All support weights on Google Fonts.
export const FONTS = [
  'DM Serif Display',
  'Manrope',
  'Plus Jakarta Sans',
  'Cormorant Garamond',
  'DM Sans',
  'Playfair Display',
  'Cinzel',
  'Lora',
  'Inter',
  'Poppins',
  'Montserrat',
  'Raleway',
  'Jost',
  'Josefin Sans',
];
const HEX = /^#[0-9a-f]{3,8}$/i;
const safeColor = (v, fb) => (HEX.test(v || '') ? v : fb);
const safeFont = (v, fb) => (FONTS.includes(v) ? v : fb);

export function themeVars(s) {
  return {
    primary: safeColor(s.colorPrimary, '#2B0B18'),
    accent: safeColor(s.colorAccent, '#C9A94E'),
    bg: safeColor(s.colorBg, '#FFFFFF'),
    text: safeColor(s.colorText, '#2B0B18'),
    dark: safeColor(s.colorDark, '#2B0B18'),
    display: safeFont(s.fontDisplay, 'DM Serif Display'),
    body: safeFont(s.fontBody, 'Manrope'),
    overlay: Math.min(0.9, Math.max(0, parseFloat(s.heroOverlay) || 0.45)),
  };
}

export const fontsHref = (t) => {
  const specs = [...new Set([t.display, t.body])].map((f) => {
    const w = f === 'DM Serif Display' || f === 'Cinzel' ? '400' : '400;500;600;700';
    return `family=${encodeURIComponent(f).replace(/%20/g, '+')}:wght@${w}`;
  });
  return `https://fonts.googleapis.com/css2?${specs.join('&')}&display=swap`;
};
