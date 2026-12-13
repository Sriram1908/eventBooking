import { endOfDayIso, startOfDayIso } from "./dates";

export const EMPTY_FILTERS = {
  name: "",
  venue: "",
  category: "",
  from: "",
  to: "",
  minPrice: "",
  maxPrice: "",
};

const text = (value) => value.trim() || undefined;

function price(value) {
  if (value.trim() === "") return undefined;
  const number = Number(value);
  return Number.isNaN(number) ? undefined : number;
}

/** UI filter state to the query params of GET /api/events/search. Undefined values are skipped. */
export function toSearchParams(filters) {
  return {
    name: text(filters.name),
    venue: text(filters.venue),
    category: text(filters.category),
    from: startOfDayIso(filters.from),
    to: endOfDayIso(filters.to),
    minPrice: price(filters.minPrice),
    maxPrice: price(filters.maxPrice),
  };
}

export const hasActiveFilters = (filters) =>
  Object.values(toSearchParams(filters)).some((value) => value !== undefined);