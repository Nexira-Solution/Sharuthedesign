export default function MeasurementsLoading() {
  return (
    <div style={{ width: 'min(1320px, 100% - 32px)', marginInline: 'auto', padding: '36px 0 96px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 32 }}>
      <div className="skeleton-shimmer" style={{ height: 420, borderRadius: 26 }} />
      <div className="skeleton-shimmer" style={{ height: 520, borderRadius: 26 }} />
    </div>
  );
}
