import { useId } from "react";

export default function SelectField({ label, error, options, placeholder, className = "", ...selectProps }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block font-mono text-xs text-ink-soft">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="w-full rounded border border-ink/40 bg-paper px-3 py-2 text-sm capitalize outline-none focus:border-ink focus:ring-2 focus:ring-vermilion/40 aria-[invalid=true]:border-vermilion"
        {...selectProps}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-vermilion">
          {error}
        </p>
      )}
    </div>
  );
}