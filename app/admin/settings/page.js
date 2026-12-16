'use client';
import { useEffect, useState } from 'react';
import { Field } from '@/components/admin/Fields';
import { api } from '@/lib/api';
import { FONTS } from '@/lib/theme';

const GROUPS = [
  {
    title: 'Colors',
    hint: 'Applied across the whole website.',
    fields: [
      { k: 'colorPrimary', label: 'Primary color (deep maroon #2B0B18)', type: 'color' },
      { k: 'colorAccent', label: 'Secondary gold accent (#C9A94E)', type: 'color' },
      { k: 'colorBg', label: 'Page background (#FFFFFF)', type: 'color' },
      { k: 'colorText', label: 'Body text color (#2B0B18)', type: 'color' },
      { k: 'colorDark', label: 'Dark surfaces / footer / sidebar (#2B0B18)', type: 'color' },
    ],
  },
  {
    title: 'Fonts',
    hint: 'Luxury editorial heading and body typography.',
    fields: [
      { k: 'fontDisplay', label: 'Heading font (Cormorant Garamond recommended)', type: 'font' },
      { k: 'fontBody', label: 'Body font (DM Sans recommended)', type: 'font' },
      { k: 'fontScript', label: 'Accent serif font (Cormorant Garamond)', type: 'font' },
    ],
  },
  {
    title: 'Homepage & Collections Banners',
    hint: 'Manage the main homepage banner and the banner shown at the top of the Collections page.',
    fields: [
      { k: 'heroImage', label: 'Homepage Banner image (16:9)', type: 'image', folder: 'site' },
      { k: 'heroTitle', label: 'Homepage Banner title', type: 'textarea' },
      { k: 'heroSubtitle', label: 'Homepage Banner subtitle', type: 'textarea' },
      { k: 'creationsBannerImage', label: 'Collections Page Banner image', type: 'image', folder: 'site' },
      { k: 'creationsEyebrow', label: 'Collections Page Banner eyebrow' },
      { k: 'creationsTitle', label: 'Collections Page default heading' },
      { k: 'creationsDescription', label: 'Collections Page description', type: 'textarea' },
    ],
  },
  {
    title: 'Signature Collections (Homepage)',
    hint: 'Editorial showcase for Men, Women, and Kids immediately below the banner section.',
    fields: [
      { k: 'signatureTitle', label: 'Section Title (e.g. The Signature Collections)' },
      { k: 'signatureSubtitle', label: 'Section Subtitle (e.g. Crafted with Precision. Designed Around You.)' },
    ],
  },
  {
    title: 'About Us Page Content',
    hint: 'Manage the image, heading, and story displayed on the About Us page.',
    fields: [
      { k: 'aboutActive', label: 'Show About Us content on the About Us page', type: 'checkbox' },
      { k: 'aboutImage', label: 'About Us page image (full image, no crop)', type: 'image', folder: 'site' },
      { k: 'aboutImageAlt', label: 'About Us image alt text' },
      { k: 'aboutEyebrow', label: 'About Us eyebrow text' },
      { k: 'aboutTitle', label: 'About Us page heading' },
      { k: 'about', label: 'About Us page description', type: 'textarea' },
      { k: 'aboutScript', label: 'About Us page tagline' },
      { k: 'aboutStory', label: 'About Us SEO description', type: 'textarea' },
    ],
  },
  {
    title: 'Bottom Call-to-Action Band',
    fields: [
      { k: 'ctaTitle', label: 'Heading' },
      { k: 'ctaSub', label: 'Sub text', type: 'textarea' },
      { k: 'bookText', label: 'Button text (also used in the navbar)' },
      { k: 'bookHref', label: 'Button link, e.g. /measurements' },
    ],
  },
  {
    title: 'Contact Section',
    hint: 'Address, hours, phone and email come from Studio details below.',
    fields: [
      { k: 'contactEyebrow', label: 'Small label above heading' },
      { k: 'contactTitle', label: 'Heading' },
      { k: 'contactText', label: 'Intro text', type: 'textarea' },
      { k: 'mapEmbed', label: 'Map embed (Google Maps iframe src URL)', type: 'textarea' },
      { k: 'contactImage', label: 'Photo instead of map (used if no map embed is set)', type: 'image', folder: 'site' },
      { k: 'directionsText', label: 'Directions button text' },
      { k: 'whatsappBtnText', label: 'WhatsApp button text' },
    ],
  },
  {
    title: 'Studio Details',
    fields: [
      { k: 'storeName', label: 'Studio name' },
      { k: 'tagline', label: 'Tagline (browser title)' },
      { k: 'address', label: 'Studio address', type: 'textarea' },
      { k: 'hours', label: 'Opening hours' },
      { k: 'phone', label: 'Phone number' },
      { k: 'whatsapp', label: 'WhatsApp number (with country code)' },
      { k: 'email', label: 'Email' },
      { k: 'mapUrl', label: 'Google Maps link' },
      { k: 'instagram', label: 'Instagram link' },
      { k: 'facebook', label: 'Facebook link' },
      { k: 'waText', label: 'WhatsApp pre-filled message', type: 'textarea' },
    ],
  },
  {
    title: 'Footer',
    fields: [
      { k: 'footerAbout', label: 'Text under the logo', type: 'textarea' },
      { k: 'footerExploreTitle', label: 'Links column heading' },
      { k: 'footerContactTitle', label: 'Contact column heading' },
      { k: 'footerCredit', label: 'Credit line (bottom right)' },
    ],
  },
];

const row = { display: 'grid', gap: 6, marginBottom: 14 };
const divider = { ...row, paddingBottom: 14, borderBottom: '1px solid rgba(0,0,0,.1)' };

function Input({ f, value, onChange }) {
  if (f.type === 'color') {
    return (
      <div style={row}>
        <label>{f.label}</label>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input type="color" value={/^#[0-9a-f]{6}$/i.test(value || '') ? value : '#2B0B18'} onChange={(e) => onChange(e.target.value)} aria-label={f.label} />
          <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder="#2B0B18" style={{ maxWidth: 140 }} />
        </div>
      </div>
    );
  }
  if (f.type === 'font') {
    return (
      <div style={row}>
        <label>{f.label}</label>
        <select value={value || ''} onChange={(e) => onChange(e.target.value)} style={{ fontFamily: `'${value}', serif` }}>
          {FONTS.map((x) => (<option key={x} value={x}>{x}</option>))}
        </select>
      </div>
    );
  }
  return <Field f={f} value={value} onChange={onChange} />;
}

export default function Settings() {
  const [form, setForm] = useState(null);
  const [categories, setCategories] = useState([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api('/api/settings'), api('/api/categories?limit=200')])
      .then(([s, cats]) => {
        setForm(s);
        setCategories(cats || []);
      })
      .catch((e) => setErr(e.message));
  }, []);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const setItem = (list, i, k, v) => set(list, (form[list] || []).map((t, j) => (j === i ? { ...t, [k]: v } : t)));
  const remove = (list, i) => set(list, (form[list] || []).filter((_, j) => j !== i));
  const add = (list, item) => set(list, [...(form[list] || []), item]);

  const setAboutGalleryCat = (i, catId) => {
    const cat = categories.find((c) => c._id === catId);
    set(
      'aboutGallery',
      (form.aboutGallery || []).map((item, j) =>
        j === i
          ? {
              ...item,
              categoryId: cat?._id || '',
              categorySlug: cat?.slug || '',
              categoryName: cat?.name || '',
            }
          : item
      )
    );
  };

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      await api('/api/settings', 'PUT', form);
      setMsg('Settings saved. The website is updated.');
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  }
  if (!form) return err ? <div className="alert">{err}</div> : <p>Loading...</p>;

  const aboutGallery = form.aboutGallery || [];
  const coupleTiles = form.coupleTiles || [];
  const navLinks = form.navLinks || [];
  const footerLinks = form.footerLinks || [];

  return (
    <>
      <h1>Site settings</h1>
      <p className="lead" style={{ marginBottom: 20 }}>Manage site-wide appearance and content by page section, including homepage banners, About Us content, and the homepage category gallery.</p>
      <form onSubmit={save} style={{ maxWidth: 780, display: 'grid', gap: 20 }}>

        <div className="card">
          <h2 style={{ marginBottom: 4 }}>Menu links</h2>
          <p style={{ marginBottom: 14, opacity: 0.7 }}>Up to 8 links shown in the top navigation bar.</p>
          {navLinks.map((n, i) => (
            <div key={i} style={{ ...divider, gridTemplateColumns: '1fr 1fr auto', alignItems: 'center' }}>
              <input value={n.label || ''} onChange={(e) => setItem('navLinks', i, 'label', e.target.value)} placeholder="Label, e.g. About Us" aria-label={`Menu link ${i + 1} label`} />
              <input value={n.href || ''} onChange={(e) => setItem('navLinks', i, 'href', e.target.value)} placeholder="Link, e.g. /about" aria-label={`Menu link ${i + 1} link`} />
              <button type="button" className="btn ghost sm" onClick={() => remove('navLinks', i)}>Remove</button>
            </div>
          ))}
          {navLinks.length < 8 && <button type="button" className="btn ghost sm" onClick={() => add('navLinks', { label: '', href: '/' })}>Add link</button>}
        </div>

        {GROUPS.slice(0, 5).map((g) => (
          <div className="card" key={g.title}>
            <h2 style={{ marginBottom: 4 }}>{g.title}</h2>
            {g.hint && <p style={{ marginBottom: 14, opacity: 0.7 }}>{g.hint}</p>}
            {g.fields.map((f) => (<Input key={f.k} f={f} value={form[f.k]} onChange={(v) => set(f.k, v)} />))}
          </div>
        ))}

        <div className="card">
          <h2 style={{ marginBottom: 4 }}>Signature Collections Cards</h2>
          <p style={{ marginBottom: 14, opacity: 0.7 }}>
            Featured cards displayed in The Signature Collections marquee alongside dynamic categories and creations.
          </p>
          {coupleTiles.map((t, i) => (
            <div key={i} style={divider}>
              <Field f={{ k: `tile${i}`, label: `Collection ${i + 1} image`, type: 'image', folder: 'site' }} value={t.image} onChange={(v) => setItem('coupleTiles', i, 'image', v)} />
              <input value={t.title || ''} onChange={(e) => setItem('coupleTiles', i, 'title', e.target.value)} placeholder="Collection title (e.g. Bridal Couture)" />
              <input value={t.href || ''} onChange={(e) => setItem('coupleTiles', i, 'href', e.target.value)} placeholder="Link (e.g. /collections?category=women)" />
              <input value={t.bgColor || ''} onChange={(e) => setItem('coupleTiles', i, 'bgColor', e.target.value)} placeholder="Card background hex (optional, e.g. #481525)" />
              <div><button type="button" className="btn danger sm" onClick={() => remove('coupleTiles', i)}>Remove card</button></div>
            </div>
          ))}
          {coupleTiles.length < 12 && (
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => add('coupleTiles', { image: '', title: '', text: '', linkText: 'View Collection', href: '/collections', bgColor: '' })}
            >
              + Add Signature Collection Card
            </button>
          )}
        </div>

        <div className="card">
          <h2 style={{ marginBottom: 4 }}>Homepage Category Gallery</h2>
          <p style={{ marginBottom: 14, opacity: 0.7 }}>
            Up to five photos appear in the “Explore by Atelier Category” section on the homepage. Each photo links to a category and reveals its name on hover/tap.
          </p>
          {aboutGallery.map((g, i) => (
            <div key={i} style={divider}>
              <Field f={{ k: `aboutGal${i}`, label: `Homepage category photo ${i + 1}`, type: 'image', folder: 'about' }} value={g.image} onChange={(v) => setItem('aboutGallery', i, 'image', v)} />
              <div className="field">
                <label>Linked Category / Subcategory</label>
                <select value={g.categoryId || ''} onChange={(e) => setAboutGalleryCat(i, e.target.value)}>
                  <option value="">Select category...</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.parent?.name ? `${c.parent.name} → ${c.name}` : c.name} ({c.audience})
                    </option>
                  ))}
                </select>
              </div>
              <input value={g.caption || ''} onChange={(e) => setItem('aboutGallery', i, 'caption', e.target.value)} placeholder="Optional hover caption" />
              <div><button type="button" className="btn danger sm" onClick={() => remove('aboutGallery', i)}>Remove photo</button></div>
            </div>
          ))}
          {aboutGallery.length < 5 && (
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => add('aboutGallery', { image: '', categoryId: '', categorySlug: '', categoryName: '', caption: '' })}
            >
              + Add Homepage Category Photo
            </button>
          )}
        </div>

        {GROUPS.slice(5).map((g) => (
          <div className="card" key={g.title}>
            <h2 style={{ marginBottom: 4 }}>{g.title}</h2>
            {g.hint && <p style={{ marginBottom: 14, opacity: 0.7 }}>{g.hint}</p>}
            {g.fields.map((f) => (<Input key={f.k} f={f} value={form[f.k]} onChange={(v) => set(f.k, v)} />))}
          </div>
        ))}

        <div className="card">
          <h2 style={{ marginBottom: 4 }}>Footer links</h2>
          <p style={{ marginBottom: 14, opacity: 0.7 }}>Up to 8 links in the footer.</p>
          {footerLinks.map((n, i) => (
            <div key={i} style={{ ...divider, gridTemplateColumns: '1fr 1fr auto', alignItems: 'center' }}>
              <input value={n.label || ''} onChange={(e) => setItem('footerLinks', i, 'label', e.target.value)} placeholder="Label" aria-label={`Footer link ${i + 1} label`} />
              <input value={n.href || ''} onChange={(e) => setItem('footerLinks', i, 'href', e.target.value)} placeholder="Link, e.g. /collections" aria-label={`Footer link ${i + 1} link`} />
              <button type="button" className="btn ghost sm" onClick={() => remove('footerLinks', i)}>Remove</button>
            </div>
          ))}
          {footerLinks.length < 8 && <button type="button" className="btn ghost sm" onClick={() => add('footerLinks', { label: '', href: '/' })}>Add link</button>}
        </div>

        {err && <div className="alert" role="alert">{err}</div>}
        {msg && <div className="alert ok">{msg}</div>}
        <div><button className="btn" disabled={busy}>{busy ? 'Saving...' : 'Save changes'}</button></div>
      </form>
    </>
  );
}
