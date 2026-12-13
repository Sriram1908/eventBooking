export function Skeleton({ className = "" }) {
  return <div aria-hidden="true" className={`animate-pulse rounded bg-current/10 ${className}`} />;
}

export function TicketSkeletons({ count = 3 }) {
  return (
    <ul aria-label="Loading events" className="grid gap-5">
      {Array.from({ length: count }, (_, i) => (
        <li
          key={i}
          className="flex flex-col overflow-hidden rounded-lg border border-ink/20 bg-ticket sm:flex-row"
        >
          <div className="flex-1 space-y-3 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="space-y-3 border-t-2 border-dashed border-ink/20 p-5 sm:w-52 sm:border-t-0 sm:border-l-2">
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-9 w-full" />
          </div>
        </li>
      ))}
    </ul>
  );
}