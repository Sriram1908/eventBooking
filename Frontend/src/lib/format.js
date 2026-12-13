const LOCALE = "en-IN";
const CURRENCY = "INR";

export function formatMoney(amount) {
  const value = Number(amount);

  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDateTime(iso, now = new Date()) {
  const date = new Date(iso);

  return new Intl.DateTimeFormat(LOCALE, {
    weekday: "short",
    day: "numeric",
    month: "short",
    ...(date.getFullYear() === now.getFullYear()
      ? {}
      : { year: "numeric" }),
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}