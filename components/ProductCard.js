import Link from 'next/link';
import { Ruler } from 'lucide-react';
import Img from './Img';

export default function ProductCard({ p }) {
  const aud = ['men', 'women', 'kids'].includes(p.audience) ? p.audience : 'men';

  return (
    <div className="prod-card">
      <Link href={`/collections/${p.slug}`} className="pic" aria-label={p.name}>
        <Img src={p.images?.[0]} alt={p.name} w={700} />
      </Link>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 10 }}>
        <Link href={`/collections/${p.slug}`} style={{ minWidth: 0 }}>
          <h3 style={{ margin: 0, fontFamily: 'var(--sans)', fontSize: '0.98rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {p.name}
          </h3>
        </Link>
        <Link
          href={`/measurements?audience=${aud}&piece=${encodeURIComponent(p.name)}`}
          aria-label={`Send measurements for ${p.name}`}
          title={`Send measurements for ${p.name}`}
          style={{
            flexShrink: 0,
            width: 34,
            height: 34,
            borderRadius: '50%',
            border: '1px solid rgba(43, 11, 24, 0.16)',
            display: 'grid',
            placeItems: 'center',
            color: '#2B0B18',
          }}
        >
          <Ruler size={15} />
        </Link>
      </div>
    </div>
  );
}
