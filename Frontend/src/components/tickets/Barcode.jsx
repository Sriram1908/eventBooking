/** Decorative barcode drawn deterministically from the booking id. */
function bars(seed) {
  let x = (Number(seed) * 9301 + 49297) % 233280;
  return Array.from({ length: 24 }, () => {
    x = (x * 9301 + 49297) % 233280;
    return { width: 1 + (x % 3), gap: 1 + (Math.floor(x / 7) % 2) };
  });
}

export default function Barcode({ seed }) {
  return (
    <div className="flex h-10 items-stretch" aria-hidden="true">
      {bars(seed).map((bar, i) => (
        <span key={i} className="bg-ink" style={{ width: bar.width, marginRight: bar.gap }} />
      ))}
    </div>
  );
}