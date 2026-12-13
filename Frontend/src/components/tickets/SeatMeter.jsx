const MAX_SQUARES = 20;

/** One square per free seat, capped at 20. The API doesn't expose total capacity, so no fill ratio. */
export default function SeatMeter({ seats }) {
  const squares = Math.min(seats, MAX_SQUARES);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex gap-0.5" aria-hidden="true">
        {Array.from({ length: squares }, (_, i) => (
          <span key={i} className="h-3 w-2 rounded-[1px] border border-ink" />
        ))}
      </div>
      <span className="font-mono text-xs text-ink-soft">
        {seats === 0 ? "No seats left" : `${seats} ${seats === 1 ? "seat" : "seats"} left`}
      </span>
    </div>
  );
}