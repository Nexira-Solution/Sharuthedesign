import { themeVars, fontsHref } from '@/lib/theme';

export default function ThemeStyle({ s }) {
  const t = themeVars(s);
  const css = `
.theme{
  --c-primary:${t.primary};
  --c-accent:${t.accent};
  --c-bg:${t.bg};
  --c-text:${t.text === t.accent ? '#2B0B18' : t.text};
  --c-dark:${t.dark};
  --font-display:'${t.display}',var(--font-serif),Georgia,serif;
  --font-body:'${t.body}',var(--font-sans),system-ui,sans-serif;
  --hero-overlay:${t.overlay};
  background:var(--c-bg);
  color:var(--c-text);
  font-family:var(--font-body);
}
.theme h1,.theme h2,.theme h3{font-family:var(--font-display)}
:where(.theme a){color:inherit}`;
  return (
    <>
      <link rel="stylesheet" href={fontsHref(t)} />
      <style dangerouslySetInnerHTML={{ __html: css }} />
    </>
  );
}
