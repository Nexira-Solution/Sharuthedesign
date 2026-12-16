export default function CollectionsLoading() {
  return (
    <div style={{ width: 'min(1320px, 100% - 32px)', marginInline: 'auto', padding: '48px 0 96px', display: 'grid', gap: 28 }}>
      <div className="skeleton-shimmer" style={{ height: 56, width: '42%', borderRadius: 14 }} />
      <div style={{ display: 'flex', gap: 12 }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton-shimmer" style={{ height: 40, width: 110, borderRadius: 999 }} />
        ))}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 24 }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="skeleton-shimmer" style={{ aspectRatio: '3 / 4', borderRadius: 18 }} />
        ))}
      </div>
    </div>
  );
}
