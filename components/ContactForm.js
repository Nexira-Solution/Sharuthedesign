'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '@/lib/api';
import css from './ContactSection.module.css';

const BLANK = { name: '', email: '', phone: '', subject: '', message: '' };

export default function ContactForm() {
  const [form, setForm] = useState(BLANK);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => {
    setErr('');
    setForm((prev) => ({ ...prev, [k]: e.target.value }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await api('/api/contact', 'POST', form);
      setSent(true);
      setForm(BLANK);
    } catch (x) {
      setErr(x.message || 'Unable to send your message right now. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <motion.div
        className={css.formSuccess}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className={css.successIcon}>
          <CheckCircle2 size={30} />
        </div>
        <h3>Enquiry Received</h3>
        <p>
          Thank you for reaching out to Sharu The Design Studio. Our atelier styling team will respond shortly.
        </p>
        <button type="button" className={css.resetBtn} onClick={() => setSent(false)}>
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form className={css.form} onSubmit={onSubmit}>
      <div className={css.formHead}>
        <h3>Private Consultation &amp; Enquiry</h3>
        <p>Share your occasion, timeline, or styling questions.</p>
      </div>

      <div className={css.formGrid}>
        <div className={css.field}>
          <label htmlFor="c-name">Customer Name *</label>
          <input
            id="c-name"
            required
            value={form.name}
            onChange={set('name')}
            placeholder="Your full name"
            autoComplete="name"
          />
        </div>
        <div className={css.field}>
          <label htmlFor="c-email">Email Address *</label>
          <input
            id="c-email"
            type="email"
            required
            value={form.email}
            onChange={set('email')}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </div>
        <div className={css.field}>
          <label htmlFor="c-phone">Phone / WhatsApp</label>
          <input
            id="c-phone"
            type="tel"
            value={form.phone}
            onChange={set('phone')}
            placeholder="+91 98765 43210"
            autoComplete="tel"
          />
        </div>
        <div className={css.field}>
          <label htmlFor="c-subject">Subject</label>
          <input
            id="c-subject"
            value={form.subject}
            onChange={set('subject')}
            placeholder="e.g. Bridal Blouse / Wedding Suit"
          />
        </div>
      </div>

      <div className={css.field}>
        <label htmlFor="c-message">Message *</label>
        <textarea
          id="c-message"
          rows={4}
          required
          value={form.message}
          onChange={set('message')}
          placeholder="Tell us about your event date, preferred fabrics, or appointment timing..."
        />
      </div>

      {err && (
        <div className={css.formError} role="alert">
          <AlertCircle size={16} />
          <span>{err}</span>
        </div>
      )}

      <button type="submit" className={css.submitBtn} disabled={busy}>
        <Send size={15} aria-hidden="true" />
        <span>{busy ? 'Sending Enquiry...' : 'Send Message'}</span>
      </button>
    </form>
  );
}
