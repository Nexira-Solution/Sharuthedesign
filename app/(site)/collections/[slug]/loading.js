import css from './product.module.css';

export default function ProductDetailLoading() {
  return (
    <main className={css.page} aria-busy="true" aria-label="Loading creation details">
      <div className={css.wrap}>
        <div className={css.breadcrumb}>
          <div className={css.skeleton} style={{ width: 260, height: 16 }} />
        </div>

        <section className={css.productSection}>
          <div className={css.leftCol}>
            <div className={css.thumbColumn}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={css.skeleton} style={{ width: 72, height: 90, borderRadius: 12 }} />
              ))}
            </div>
            <div className={css.stageCol}>
              <div className={css.skeleton} style={{ width: '100%', aspectRatio: '4 / 5', borderRadius: 22 }} />
            </div>
          </div>

          <div className={css.rightCol}>
            <div className={css.detailCard}>
              <div className={css.skeleton} style={{ width: 200, height: 28, borderRadius: 999 }} />
              <div className={css.skeleton} style={{ width: '85%', height: 52 }} />
              <div className={css.skeleton} style={{ width: '100%', height: 64 }} />
              <div className={`${css.specGrid} ${css.specGridTwo}`}>
                <div className={css.skeleton} style={{ height: 94 }} />
                <div className={css.skeleton} style={{ height: 94 }} />
              </div>
              <div className={css.actionsRow}>
                <div className={css.skeleton} style={{ height: 50, borderRadius: 999 }} />
                <div className={css.skeleton} style={{ height: 50, borderRadius: 999 }} />
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
