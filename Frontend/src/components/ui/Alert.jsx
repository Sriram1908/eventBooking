export default function Alert({ children }) {
  return (
    <p
      role="alert"
      className="mt-4 rounded border border-vermilion/60 bg-vermilion/10 px-3 py-2 text-sm text-vermilion"
    >
      {children}
    </p>
  );
}