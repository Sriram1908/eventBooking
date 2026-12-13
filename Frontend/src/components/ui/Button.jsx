const VARIANTS = {
  primary:
    "bg-ink text-paper hover:bg-ink-soft disabled:border disabled:border-dashed disabled:border-ink-soft/50 disabled:bg-transparent disabled:text-ink-soft",
  ghost: "border border-current hover:bg-current/10 disabled:opacity-50",
  danger: "bg-vermilion text-paper hover:bg-vermilion/85 disabled:opacity-50",
  accent: "bg-amber text-backstage hover:bg-amber/85 disabled:opacity-50",
};

export default function Button({
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
  children,
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded px-4 py-2 font-mono text-sm transition disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {loading ? "Working…" : children}
    </button>
  );
}