import { Link } from "react-router-dom";

export default function LinkButton({ to, children }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center rounded bg-ink px-4 py-2 font-mono text-sm text-paper hover:bg-ink-soft"
    >
      {children}
    </Link>
  );
}