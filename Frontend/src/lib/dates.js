const pad = (n) => String(n).padStart(2, "0");

export function toDatetimeLocal(iso) {
  const d = new Date(iso);

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function fromDatetimeLocal(value) {
  return new Date(value).toISOString();
}

export function startOfDayIso(day) {
  return day ? new Date(`${day}T00:00:00`).toISOString() : undefined;
}

export function endOfDayIso(day) {
  return day ? new Date(`${day}T23:59:59.999`).toISOString() : undefined;
}

export function formatCountdown(startIso, now = new Date()) {
  const minutesLeft = Math.floor(
    (new Date(startIso) - now) / 60_000
  );

  if (new Date(startIso) <= now) return "Started";
  if (minutesLeft < 1) return "under 1m";

  const days = Math.floor(minutesLeft / 1440);
  const hours = Math.floor((minutesLeft % 1440) / 60);
  const minutes = minutesLeft % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;

  return `${minutes}m`;
}