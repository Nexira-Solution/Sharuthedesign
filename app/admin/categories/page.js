'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  AlertTriangle,
  Check,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import Img from '@/components/Img';
import { ImageUpload } from '@/components/admin/Fields';
import { api } from '@/lib/api';

const PRIMARY_OPTIONS = [
  { key: 'men', label: 'Men' },
  { key: 'women', label: 'Women' },
  { key: 'kids', label: 'Kids' },
];

export default function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | 'new' | item
  const [form, setForm] = useState({
    primaryKey: 'men',
    name: '',
    image: '',
    description: '',
    active: true,
  });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const all = await api('/api/categories?limit=500');
      setItems(Array.isArray(all) ? all : []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Resolve actual backend parent category documents for Men, Women, and Kids
  const parentByKey = useMemo(() => {
    const map = {};
    PRIMARY_OPTIONS.forEach(({ key }) => {
      const found =
        items.find((c) => !c.parent && (c.slug === key || c.audience === key)) ||
        items.find((c) => !c.parent && c.name?.toLowerCase() === key);
      if (found) map[key] = found;
    });
    return map;
  }, [items]);

  // Subcategories grouped under their parent categories
  const grouped = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PRIMARY_OPTIONS.filter((p) => activeTab === 'all' || activeTab === p.key).map((p) => {
      const parentDoc = parentByKey[p.key];
      const subs = items.filter((c) => {
        if (!c.parent) return false;
        const pid = typeof c.parent === 'object' ? c.parent._id : c.parent;
        const belongsToParent = parentDoc
          ? pid === parentDoc._id
          : c.audience === p.key;
        if (!belongsToParent) return false;
        if (q) {
          return (
            (c.name || '').toLowerCase().includes(q) ||
            (c.description || '').toLowerCase().includes(q)
          );
        }
        return true;
      });
      return {
        key: p.key,
        label: p.label,
        parentDoc,
        subcategories: subs,
      };
    });
  }, [items, parentByKey, activeTab, search]);

  const totalSubcategories = useMemo(
    () =>
      items.filter((c) => c.parent && ['men', 'women', 'kids'].includes(c.audience)).length,
    [items]
  );

  const visibleCount = useMemo(
    () => grouped.reduce((sum, g) => sum + g.subcategories.length, 0),
    [grouped]
  );

  const openForm = (item) => {
    setErr('');
    if (item === 'new') {
      setForm({
        primaryKey: activeTab !== 'all' ? activeTab : 'men',
        name: '',
        image: '',
        description: '',
        active: true,
      });
    } else {
      const pid = typeof item.parent === 'object' ? item.parent?._id : item.parent;
      const matchedParent = PRIMARY_OPTIONS.find((p) => parentByKey[p.key]?._id === pid);
      setForm({
        primaryKey: matchedParent?.key || (['men', 'women', 'kids'].includes(item.audience) ? item.audience : 'men'),
        name: item.name || '',
        image: item.image || '',
        description: item.description || '',
        active: item.active !== false,
      });
    }
    setEditing(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setEditing(null);
    setErr('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  async function save(e) {
    e.preventDefault();
    setErr('');

    const primaryKey = form.primaryKey;
    const trimmedName = (form.name || '').trim();

    if (!primaryKey || !['men', 'women', 'kids'].includes(primaryKey)) {
      setErr('Please select a Primary Category (Men, Women, or Kids).');
      return;
    }
    if (!trimmedName) {
      setErr('Please enter a Subcategory name.');
      return;
    }

    const parentDoc = parentByKey[primaryKey];
    if (!parentDoc) {
      setErr(`Primary category "${primaryKey}" was not found in the database.`);
      return;
    }

    // Prevent duplicate subcategory names under the same parent category
    const duplicate = items.find((c) => {
      if (editing !== 'new' && c._id === editing._id) return false;
      const pid = typeof c.parent === 'object' ? c.parent?._id : c.parent;
      return pid === parentDoc._id && (c.name || '').trim().toLowerCase() === trimmedName.toLowerCase();
    });

    if (duplicate) {
      setErr(`"${trimmedName}" already exists under ${parentDoc.name}.`);
      return;
    }

    setSaving(true);
    try {
      const body = {
        name: trimmedName,
        parent: parentDoc._id,
        audience: primaryKey,
        image: form.image || '',
        description: form.description || '',
        active: form.active !== false,
      };
      if (editing === 'new') {
        await api('/api/categories', 'POST', body);
      } else {
        await api(`/api/categories/${editing._id}`, 'PUT', body);
      }
      closeForm();
      await load();
    } catch (x) {
      setErr(x.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api(`/api/categories/${deleteTarget._id}`, 'DELETE');
      setDeleteTarget(null);
      if (editing && editing._id === deleteTarget._id) {
        setEditing(null);
      }
      await load();
    } catch (x) {
      setErr(x.message);
    } finally {
      setDeleting(false);
    }
  }

  if (editing !== null) {
    return (
      <div className="full-page-form-wrapper">
        <div className="full-page-form-header">
          <button type="button" className="full-page-back-btn" onClick={closeForm}>
            <ArrowLeft size={18} /> Back to Categories
          </button>

          <div className="full-page-title-block">
            <h1>{editing === 'new' ? 'Add Subcategory' : `Edit ${editing.name}`}</h1>
            <p className="lead">
              {editing === 'new'
                ? 'Select a primary category and enter a subcategory name.'
                : `Update subcategory details for "${editing.name}".`}
            </p>
          </div>
        </div>

        <form className="full-page-form-card" onSubmit={save}>
          {err && <div className="alert" role="alert">{err}</div>}

          <div className="full-page-form-fields">
            <div className="field">
              <label htmlFor="cat-primary">Primary Category *</label>
              <select
                id="cat-primary"
                required
                value={form.primaryKey}
                onChange={(e) => setForm((s) => ({ ...s, primaryKey: e.target.value }))}
              >
                {PRIMARY_OPTIONS.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="cat-sub">Subcategory *</label>
              <input
                id="cat-sub"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
                placeholder="Enter subcategory name"
              />
            </div>

            <div className="field">
              <label>Subcategory image</label>
              <ImageUpload
                value={form.image}
                onChange={(image) => setForm((s) => ({ ...s, image }))}
                folder="categories"
              />
            </div>

            <div className="field">
              <label htmlFor="cat-desc">Short description</label>
              <textarea
                id="cat-desc"
                value={form.description}
                onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
              />
            </div>

            <label className="check">
              <input
                type="checkbox"
                checked={!!form.active}
                onChange={(e) => setForm((s) => ({ ...s, active: e.target.checked }))}
              />
              Visible on website
            </label>
          </div>

          <div className="full-page-form-actions">
            <button type="button" className="btn ghost" onClick={closeForm}>
              Cancel
            </button>
            <button type="submit" className="btn" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="spin" size={16} /> Saving...
                </>
              ) : (
                <>
                  <Check size={16} /> Save
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="crud-listing-wrapper">
      <div className="adm-bar">
        <div>
          <h1>Categories</h1>
          <p className="lead">Manage Men, Women, and Kids subcategories.</p>
        </div>
        <button type="button" className="btn" onClick={() => openForm('new')}>
          <Plus size={16} /> Add subcategory
        </button>
      </div>

      {err && <div className="alert" role="alert">{err}</div>}

      <div className="adm-filter-bar">
        <div className="filters" style={{ margin: '0 0 10px' }}>
          {[
            { id: 'all', label: 'All Categories' },
            { id: 'men', label: 'Men' },
            { id: 'women', label: 'Women' },
            { id: 'kids', label: 'Kids' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              className={`chip sm ${activeTab === t.id ? 'on' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="adm-search-row">
          <div className="search-input-wrapper">
            <Search size={15} className="search-icon-inline" />
            <input
              type="text"
              placeholder="Search subcategories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="adm-search-input"
            />
            {search && (
              <button type="button" className="adm-clear-search" onClick={() => setSearch('')}>
                ✕
              </button>
            )}
          </div>
          <span className="adm-count-badge">
            <strong>{visibleCount}</strong> of {totalSubcategories}
          </span>
        </div>
      </div>

      {loading ? (
        <div className="loading-box">
          <Loader2 className="spin" size={24} />
          <p>Loading categories...</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 24 }}>
          {grouped.map((group) => (
            <div key={group.key}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{group.label}</h2>
                <span className="adm-count-badge">
                  <strong>{group.subcategories.length}</strong> subcategories
                </span>
              </div>

              {group.subcategories.length === 0 ? (
                <div className="empty">No subcategories under {group.label}.</div>
              ) : (
                <div className="list">
                  {group.subcategories.map((c) => (
                    <div className="row" key={c._id}>
                      <div className="th">
                        <Img src={c.image} alt={c.name} w={150} />
                      </div>
                      <div className="row-content">
                        <div className="row-title-line">
                          <h3>{c.name}</h3>
                          {!c.active && <span className="badge">Hidden</span>}
                        </div>
                        <p>{group.label}{c.description ? ` • ${c.description}` : ''}</p>
                      </div>
                      <div className="acts">
                        <button
                          type="button"
                          className="btn ghost sm"
                          onClick={() => openForm(c)}
                          title="Edit subcategory"
                        >
                          <Edit2 size={13} style={{ display: 'inline', marginRight: 4 }} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn danger sm"
                          onClick={() => setDeleteTarget(c)}
                          title="Delete subcategory"
                        >
                          <Trash2 size={13} style={{ display: 'inline', marginRight: 4 }} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {deleteTarget && (
        <div className="delete-modal-overlay" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="delete-confirm-card" onClick={(e) => e.stopPropagation()}>
            <div className="delete-card-icon-wrap">
              <AlertTriangle size={32} className="delete-warning-icon" />
            </div>

            <div className="delete-card-content">
              <h3>Delete subcategory?</h3>
              <p className="delete-card-name">
                &ldquo;<strong>{deleteTarget.name}</strong>&rdquo;
              </p>
              <p className="delete-card-warning">
                Are you sure you want to permanently delete this subcategory? This action cannot be undone.
              </p>
            </div>

            <div className="delete-card-actions">
              <button
                type="button"
                className="btn ghost"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn danger"
                onClick={confirmDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <Loader2 className="spin" size={15} /> Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 size={15} /> Yes, Delete
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
