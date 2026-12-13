const STYLES = {
  low: "top-3 right-4 -rotate-6 border-vermilion text-vermilion text-xs",
  soldOut: "top-1/2 right-6 -translate-y-1/2 -rotate-12 border-ink text-ink text-xl px-3 py-1",
  started: "top-3 right-4 -rotate-6 border-ink-soft text-ink-soft text-xs",
};

export default function Stamp({ state, seats }) {
  const label = { low: `Only ${seats} left`, soldOut: "Sold out", started: "Started" }[state];
  if (!label) return null;
  return (
    <span
      className={`stamp absolute rounded border-2 px-2 py-0.5 font-mono font-medium ${STYLES[state]}`}
    >
      {label}
    </span>
  );
}