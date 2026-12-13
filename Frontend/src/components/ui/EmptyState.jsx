export default function EmptyState({ title, children, action }) {
  return (
    <div className="rounded-lg border-2 border-dashed border-current/30 px-6 py-12 text-center">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
        className="mx-auto h-10 w-10 opacity-60"
      >
        <path d="M5 11h30v6a3 3 0 0 0 0 6v6H5v-6a3 3 0 0 0 0-6z" />
        <path d="M26 11v18" strokeDasharray="2 3" />
      </svg>
      <h2 className="mt-3 font-display text-xl font-medium">{title}</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm opacity-70">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}