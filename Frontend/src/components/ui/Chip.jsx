export default function Chip({ selected, children, ...props }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`rounded-full border px-4 py-1 font-mono text-xs capitalize transition ${
        selected ? "border-ink bg-ink text-paper" : "border-ink/40 hover:border-ink"
      }`}
      {...props}
    >
      {children}
    </button>
  );
}