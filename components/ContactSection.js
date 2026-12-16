import { Clock, Mail, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import Reveal from './Reveal';
import ContactForm from './ContactForm';
import { digits, optimize } from '@/lib/utils';
import css from './ContactSection.module.css';

const Instagram = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
  </svg>
);

const Facebook = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />
  </svg>
);

export default function ContactSection({ s = {} }) {
  const mapSrc = String(s.mapEmbed || '').match(/src="([^"]+)"/)?.[1] || String(s.mapEmbed || '').trim();
  const mapOk = /^https:\/\/(www\.)?(maps\.)?google\.[a-z.]+\/maps/i.test(mapSrc);

  return (
    <section className={css.section} id="contact" aria-labelledby="contact-heading">
      <div className={css.container}>
        <div className={css.grid}>
          <Reveal className={css.infoCol}>
            {s.contactEyebrow && <span className={css.eyebrow}>{s.contactEyebrow}</span>}
            <h2 id="contact-heading">{s.contactTitle || 'Visit the Studio'}</h2>
            {s.contactText && <p className={css.lead}>{s.contactText}</p>}

            <dl className={css.details}>
              {s.address && (
                <div className={css.detailItem}>
                  <dt><MapPin size={17} aria-hidden="true" /> Studio Address</dt>
                  <dd>{s.address}</dd>
                </div>
              )}
              {s.hours && (
                <div className={css.detailItem}>
                  <dt><Clock size={17} aria-hidden="true" /> Business Hours</dt>
                  <dd>{s.hours}</dd>
                </div>
              )}
              {s.phone && (
                <div className={css.detailItem}>
                  <dt><Phone size={17} aria-hidden="true" /> Telephone</dt>
                  <dd><a href={`tel:${s.phone}`}>{s.phone}</a></dd>
                </div>
              )}
              {s.email && (
                <div className={css.detailItem}>
                  <dt><Mail size={17} aria-hidden="true" /> Email</dt>
                  <dd><a href={`mailto:${s.email}`}>{s.email}</a></dd>
                </div>
              )}
            </dl>

            <div className={css.actions}>
              {s.whatsapp && (
                <a
                  className={css.primaryBtn}
                  target="_blank"
                  rel="noopener noreferrer"
                  href={`https://wa.me/${digits(s.whatsapp)}?text=${encodeURIComponent(s.waText || '')}`}
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>{s.whatsappBtnText || 'Chat on WhatsApp'}</span>
                </a>
              )}
              {s.mapUrl && (
                <a
                  className={css.outlineBtn}
                  href={s.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Navigation size={15} aria-hidden="true" />
                  <span>{s.directionsText || 'Get Directions'}</span>
                </a>
              )}
              {s.instagram && (
                <a className={css.socialIcon} href={s.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                  <Instagram size={17} />
                </a>
              )}
              {s.facebook && (
                <a className={css.socialIcon} href={s.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                  <Facebook size={17} />
                </a>
              )}
            </div>

            {(mapOk || s.contactImage) && (
              <div className={css.mediaBox}>
                {mapOk ? (
                  <iframe
                    src={mapSrc}
                    title="Sharu The Design Studio Location"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={optimize(s.contactImage, 900)} alt={s.storeName || 'Studio'} loading="lazy" />
                )}
              </div>
            )}
          </Reveal>

          <Reveal delay={0.12} className={css.formCol}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
