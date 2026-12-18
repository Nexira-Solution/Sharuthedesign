'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Edit2, Loader2, Plus, Trash2 } from 'lucide-react';
import Img from '@/components/Img';
import { ImageUpload } from '@/components/admin/Fields';
import { api } from '@/lib/api';

const emptyForm = { parent: '', name: '', image: '', description: '', active: true };

export default function SubcategoriesPage() {
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const parents = useMemo(() => all.filter((x) => !x.parent), [all]);
  const children = useMemo(() => all.filter((x) => !!x.parent), [all]);

  const load = useCallback(async () => {
    try { setLoading(true); const data = await api('/api/categories?limit=500'); setAll(Array.isArray(data) ? data : []); }
    catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function open(item = null) {
    setError(''); setEditing(item || 'new');
    const parentId = item ? (typeof item.parent === 'object' ? item.parent?._id : item.parent) : '';
    setForm(item ? { parent: parentId || '', name: item.name || '', image: item.image || '', description: item.description || '', active: item.active !== false } : { ...emptyForm, parent: parents[0]?._id || '' });
  }
  function close() { setEditing(null); setError(''); }
  async function save(e) {
    e.preventDefault(); setError('');
    if (!form.parent || !form.name.trim() || !form.image) { setError('Parent category, subcategory name, and image are required.'); return; }
    setSaving(true);
    try {
      const parentDoc = parents.find((x) => x._id === form.parent);
      await api(editing === 'new' ? '/api/categories' : `/api/categories/${editing._id}`, editing === 'new' ? 'POST' : 'PUT', {
        ...form, name: form.name.trim(), audience: parentDoc?.audience || 'all',
      });
      close(); await load();
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  }
  async function remove(item) {
    if (!window.confirm(`Delete “${item.name}”? Products or guides using it must be reassigned first.`)) return;
    try { await api(`/api/categories/${item._id}`, 'DELETE'); await load(); } catch (e) { setError(e.message); }
  }

  if (editing !== null) return <div className="full-page-form-wrapper"><div className="full-page-form-header"><button type="button" className="full-page-back-btn" onClick={close}><ArrowLeft size={18} /> Back to Subcategories</button><div className="full-page-title-block"><h1>{editing === 'new' ? 'Add Subcategory' : `Edit ${editing.name}`}</h1><p className="lead">Choose a backend parent category and manage its subcategory.</p></div></div><form className="full-page-form-card" onSubmit={save}>{error && <div className="alert" role="alert">{error}</div>}<div className="full-page-form-fields"><div className="field"><label htmlFor="sub-parent">Select Parent Category *</label><select id="sub-parent" required value={form.parent} onChange={(e) => setForm((x) => ({ ...x, parent: e.target.value }))}><option value="">Select a parent category</option>{parents.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}</select></div><div className="field"><label htmlFor="sub-name">Subcategory Name *</label><input id="sub-name" required value={form.name} onChange={(e) => setForm((x) => ({ ...x, name: e.target.value }))} /></div><div className="field"><label>Subcategory Image *</label><ImageUpload value={form.image} onChange={(image) => setForm((x) => ({ ...x, image }))} folder="categories" /></div><div className="field"><label htmlFor="sub-description">Description</label><textarea id="sub-description" value={form.description} onChange={(e) => setForm((x) => ({ ...x, description: e.target.value }))} /></div><label className="check"><input type="checkbox" checked={!!form.active} onChange={(e) => setForm((x) => ({ ...x, active: e.target.checked }))} /> Visible on website</label></div><div className="full-page-form-actions"><button type="button" className="btn ghost" onClick={close}>Cancel</button><button type="submit" className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save Subcategory'}</button></div></form></div>;

  return <div className="crud-listing-wrapper"><div className="adm-bar"><div><Link href="/admin/categories" className="full-page-back-btn"><ArrowLeft size={16} /> Categories</Link><h1>Subcategories</h1><p className="lead">Subcategories are grouped under their selected parent category.</p></div><button type="button" className="btn" onClick={() => open()} disabled={!parents.length}><Plus size={16} /> Add Subcategory</button></div>{error && <div className="alert" role="alert">{error}</div>}{loading ? <div className="loading-box"><Loader2 className="spin" size={24} /><p>Loading subcategories…</p></div> : parents.map((parent) => {const rows = children.filter((item) => (typeof item.parent === 'object' ? item.parent?._id : item.parent) === parent._id); return <section key={parent._id} style={{ marginBottom: 24 }}><h2>{parent.name}</h2>{rows.length ? <div className="list">{rows.map((item) => <div className="row" key={item._id}><div className="th"><Img src={item.image} alt={item.name} w={150} /></div><div className="row-content"><div className="row-title-line"><h3>{item.name}</h3>{!item.active && <span className="badge">Hidden</span>}</div><p>{item.description || 'No description'}</p></div><div className="acts"><button type="button" className="btn ghost sm" onClick={() => open(item)}><Edit2 size={13} /> Edit</button><button type="button" className="btn danger sm" onClick={() => remove(item)}><Trash2 size={13} /> Delete</button></div></div>)}</div> : <div className="empty">No subcategories under {parent.name}.</div>}</section>;})}</div>;
}
