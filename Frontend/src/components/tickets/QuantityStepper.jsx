const buttonClass =
  "h-8 w-8 rounded border border-ink text-ink hover:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-40";

export default function QuantityStepper({ value, max, onChange, label = "Tickets" }) {
  const clamp = (n) => Math.min(max, Math.max(1, n));

  return (
    <div role="group" aria-label={label} className="flex items-center justify-between gap-1">
      <button
        type="button"
        aria-label="Fewer tickets"
        disabled={value <= 1}
        onClick={() => onChange(clamp(value - 1))}
        className={buttonClass}
      >
        −
      </button>
      <input
        aria-label={label}
        inputMode="numeric"
        value={value}
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "");
          onChange(digits === "" ? 1 : clamp(Number(digits)));
        }}
        className="w-12 border-b border-ink bg-transparent text-center font-mono text-sm outline-none"
      />
      <button
        type="button"
        aria-label="More tickets"
        disabled={value >= max}
        onClick={() => onChange(clamp(value + 1))}
        className={buttonClass}
      >
        +
      </button>
    </div>
  );
}