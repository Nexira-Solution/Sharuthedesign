// Put once in app/layout.jsx, inside <body>:   <ThemeVars s={settings} />
// Feeds the admin colors into every page that uses the --t-* variables
// (home, collections, product detail, measurements, ...).
const HEX = /^#[0-9a-f]{3,8}$/i;

const MAP = {
  colorDark: '--t-dark',           // deep maroon (#2B0B18)
  colorBg: '--t-bg',               // page background (#FFFFFF)
  colorAccent: '--t-accent',       // gold (#C9A94E)
  colorPrimary: '--t-accent-text', // accent / primary
};

export default function ThemeVars({ s = {} }) {
  const decls = Object.entries(MAP)
    .filter(([k]) => HEX.test(String(s[k] || '').trim()))
    .map(([k, v]) => `${v}:${String(s[k]).trim()}`);

  const textVal = HEX.test(String(s.colorText || '').trim()) ? String(s.colorText).trim() : '#2B0B18';
  const accentVal = HEX.test(String(s.colorAccent || '').trim()) ? String(s.colorAccent).trim() : '#C9A94E';
  // Guard against low-contrast accent-on-white body text
  const safeText = textVal.toLowerCase() === accentVal.toLowerCase() ? '#2B0B18' : textVal;
  decls.push(`--t-text:${safeText}`);
  decls.push('--t-surface:#FFF9F3');
  decls.push('--t-card:#FFF9F3');
  decls.push('--t-muted:#8A7A78');

  if (!decls.length) return null;
  return <style dangerouslySetInnerHTML={{ __html: `:root{${decls.join(';')}}` }} />;
}