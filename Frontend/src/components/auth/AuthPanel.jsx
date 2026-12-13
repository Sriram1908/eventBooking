export default function AuthPanel({ title, strip, children, footer }) {
  return (
    <div className="mx-auto mt-6 w-full max-w-md">
      <div className="overflow-hidden rounded-lg border-2 border-ink bg-ticket shadow-[6px_6px_0_0_rgba(23,20,15,0.85)]">
        <div className="border-b-2 border-dashed border-ink/40 px-6 py-3 font-mono text-xs text-ink-soft">
          Admit one · {strip}
        </div>
        <div className="px-6 py-6">
          <h1 className="font-display text-3xl font-medium">{title}</h1>
          {children}
        </div>
      </div>
      {footer && <p className="mt-4 text-center text-sm text-ink-soft">{footer}</p>}
    </div>
  );
}