export default function Loading() {
  return (
    <div className="kv-page-loader" role="status" aria-live="polite">
      <span className="spinner spinner-page" aria-hidden="true" />
      <span className="kv-mono" style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>Loading…</span>
    </div>
  );
}

