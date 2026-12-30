export default function Loading() {
  return (
    <div className="container kv-skeleton-wrap" role="status" aria-live="polite" aria-label="Loading">
      <span className="kv-skeleton kv-skeleton-title" aria-hidden="true" />
      <span className="kv-skeleton kv-skeleton-line" aria-hidden="true" />
      <div className="kv-skeleton-grid" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div className="kv-skeleton-card" key={i}>
            <span className="kv-skeleton kv-skeleton-img" />
            <span className="kv-skeleton kv-skeleton-line" />
            <span className="kv-skeleton kv-skeleton-line kv-skeleton-line-short" />
            <span className="kv-skeleton kv-skeleton-btn" />
          </div>
        ))}
      </div>
    </div>
  );
}
