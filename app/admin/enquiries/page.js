'use client';
import { useCallback, useEffect, useState } from 'react';
import { Mail, Phone, Trash2, CheckCircle2, Archive, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';

export default function EnquiriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setItems(await api('/api/contact'));
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (id, status) => {
    try {
      await api(`/api/contact/${id}`, 'PUT', { status });
      await load();
    } catch (e) {
      setErr(e.message);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this enquiry?')) return;
    try {
      await api(`/api/contact/${id}`, 'DELETE');
      await load();
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <>
      <div className="adm-bar">
        <div>
          <h1>Studio Contact Enquiries</h1>
          <p className="lead">Messages submitted through the studio contact form.</p>
        </div>
        <button type="button" className="btn ghost sm" onClick={load}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {err && <div className="alert" role="alert">{err}</div>}

      {loading ? (
        <p>Loading enquiries...</p>
      ) : items.length === 0 ? (
        <div className="empty">No studio enquiries yet.</div>
      ) : (
        <div className="list">
          {items.map((item) => (
            <div key={item._id} className="row" style={{ alignItems: 'flex-start', padding: '18px 20px' }}>
              <div className="row-content" style={{ gap: 6 }}>
                <div className="row-title-line">
                  <h3>{item.name}</h3>
                  <span className={`badge ${item.status === 'new' ? 'new' : 'ok'}`}>{item.status}</span>
                  {item.subject && <span className="badge">{item.subject}</span>}
                </div>
                <p style={{ display: 'flex', gap: 14, flexWrap: 'wrap', fontSize: '0.88rem' }}>
                  <span><Mail size={13} style={{ display: 'inline', verticalAlign: -2 }} /> {item.email}</span>
                  {item.phone && <span><Phone size={13} style={{ display: 'inline', verticalAlign: -2 }} /> {item.phone}</span>}
                  <span>{new Date(item.createdAt).toLocaleString()}</span>
                </p>
                <p style={{ marginTop: 6, color: 'var(--ink)' }}>{item.message}</p>
              </div>
              <div className="acts">
                {item.status !== 'replied' && (
                  <button type="button" className="btn ghost sm" onClick={() => setStatus(item._id, 'replied')}>
                    <CheckCircle2 size={13} /> Mark Replied
                  </button>
                )}
                {item.status !== 'archived' && (
                  <button type="button" className="btn ghost sm" onClick={() => setStatus(item._id, 'archived')}>
                    <Archive size={13} /> Archive
                  </button>
                )}
                <button type="button" className="btn danger sm" onClick={() => remove(item._id)}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
