export default function AboutLoading() {
  return (
    <div style={{ display: 'grid', gap: 40, paddingBottom: 80 }}>
      <div className="skeleton-shimmer" style={{ height: '52vh', width: '100%' }} />
      <div style={{ width: 'min(1320px, 100% - 32px)', marginInline: 'auto', display: 'grid', gap: 20 }}>
        <div className="skeleton-shimmer" style={{ height: 48, width: '38%', borderRadius: 12 }} />
        <div className="skeleton-shimmer" style={{ height: 180, width: '100%', borderRadius: 18 }} />
      </div>
    </div>
  );
}
