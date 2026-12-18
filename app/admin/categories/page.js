'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit2, Loader2, Plus, Trash2 } from 'lucide-react';
import Img from '@/components/Img';
import { ImageUpload } from '@/components/admin/Fields';
import { api } from '@/lib/api';

const blank = { name: '', image: '', description: '', active: true };

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api('/api/categories?limit=500');
      setCategories(Array.isArray(data) ? data.filter((item) => !item.parent) : []);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function open(item = null) {
    setError('');
    setEditing(item || 'new');
    setForm(item ? { name: item.name || '', image: item.image || '', description: item.description || '', active: item.active !== false } : blank);
  }
  function close() { setEditing(null); setError(''); }

  async function save(e) {
    e.preventDefault();
    setError('');
    if (!form.name.trim() || !form.image) { setError('Category name and image are required.'); return; }
    setSaving(true);
    try {
      const payload = { ...form, name: form.name.trim(), parent: null };
      if (editing === 'new') await api('/api/categories', 'POST', payload);
      else await api(`/api/categories/${editing._id}`, 'PUT', payload);
      close();
      await load();
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  }

  async function remove(item) {
    if (!window.confirm(`Delete “${item.name}”? Categories with products, guides, or subcategories cannot be deleted.`)) return;
    try { await api(`/api/categories/${item._id}`, 'DELETE'); await load(); }
    catch (e) { setError(e.message); }
  }

  if (editing !== null) return (
    <div className="full-page-form-wrapper">
      <div className="full-page-form-header"><button type="button" className="full-page-back-btn" onClick={close}>← Back to Categories</button><div className="full-page-title-block"><h1>{editing === 'new' ? 'Add Parent Category' : `Edit ${editing.name}`}</h1><p className="lead">Manage the category name, uploaded image, description, and visibility.</p></div></div>
      <form className="full-page-form-card" onSubmit={save}>
        {error && <div className="alert" role="alert">{error}</div>}
        <div className="full-page-form-fields">
          <div className="field"><label htmlFor="parent-name">Category Name *</label><input id="parent-name" required value={form.name} onChange={(e) => setForm((x) => ({ ...x, name: e.target.value }))} /></div>
          <div className="field"><label>Category Image *</label><ImageUpload value={form.image} onChange={(image) => setForm((x) => ({ ...x, image }))} folder="categories" /></div>
          <div className="field"><label htmlFor="parent-description">Description</label><textarea id="parent-description" value={form.description} onChange={(e) => setForm((x) => ({ ...x, description: e.target.value }))} /></div>
          <label className="check"><input type="checkbox" checked={!!form.active} onChange={(e) => setForm((x) => ({ ...x, active: e.target.checked }))} /> Visible on website</label>
        </div>
        <div className="full-page-form-actions"><button type="button" className="btn ghost" onClick={close}>Cancel</button><button type="submit" className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save Category'}</button></div>
      </form>
    </div>
  );

  return <div className="crud-listing-wrapper">
    <div className="adm-bar"><div><h1>Category Management</h1><p className="lead">Manage parent categories and their storefront visibility.</p></div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><button type="button" className="btn ghost" onClick={() => open()}><Plus size={16} /> Add Parent Category</button><Link className="btn" href="/admin/categories/subcategories"><Plus size={16} /> Add Subcategory</Link></div></div>
    {error && <div className="alert" role="alert">{error}</div>}
    {loading ? <div className="loading-box"><Loader2 className="spin" size={24} /><p>Loading categories…</p></div> : categories.length ? <div className="list">{categories.map((category) => <div className="row" key={category._id}><div className="th"><Img src={category.image} alt={category.name} w={150} /></div><div className="row-content"><div className="row-title-line"><h3>{category.name}</h3>{!category.active && <span className="badge">Hidden</span>}</div><p>{category.description || 'No description'} · {(category.subcategories || []).length} subcategories</p></div><div className="acts"><button className="btn ghost sm" type="button" onClick={() => open(category)}><Edit2 size={13} /> Edit</button><button className="btn danger sm" type="button" onClick={() => remove(category)}><Trash2 size={13} /> Delete</button></div></div>)}</div> : <div className="empty">No parent categories found. Add a category to start building your storefront.</div>}
  </div>;
}
