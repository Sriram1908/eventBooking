import { useId } from "react";

export default function Field({ label, error, hint, className = "", ...inputProps }) {
  const id = useId();
  const messageId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-mono text-xs text-ink-soft">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={messageId}
        className="w-full rounded border border-ink/40 bg-paper px-3 py-2 text-sm outline-none focus:border-ink focus:ring-2 focus:ring-vermilion/40 aria-[invalid=true]:border-vermilion"
        {...inputProps}
      />
      {error ? (
        <p id={messageId} className="mt-1 text-xs text-vermilion">
          {error}
        </p>
      ) : hint ? (
        <p id={messageId} className="mt-1 text-xs text-ink-soft">
          {hint}
        </p>
      ) : null}
    </div>
  );
}