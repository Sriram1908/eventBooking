import { describe, expect, it } from "vitest";
import { endOfDayIso, startOfDayIso } from "./dates";
import { EMPTY_FILTERS, hasActiveFilters, toSearchParams } from "./filters";

describe("toSearchParams", () => {
  it("returns only undefined values for empty filters", () => {
    expect(Object.values(toSearchParams(EMPTY_FILTERS)).every((v) => v === undefined)).toBe(true);
  });

  it("trims text and drops blank text", () => {
    const params = toSearchParams({ ...EMPTY_FILTERS, name: "  rock ", venue: "   " });
    expect(params.name).toBe("rock");
    expect(params.venue).toBeUndefined();
  });

  it("converts date inputs to ISO day boundaries", () => {
    const params = toSearchParams({ ...EMPTY_FILTERS, from: "2026-12-20", to: "2026-12-25" });
    expect(params.from).toBe(startOfDayIso("2026-12-20"));
    expect(params.to).toBe(endOfDayIso("2026-12-25"));
  });

  it("keeps a minimum price of zero", () => {
    expect(toSearchParams({ ...EMPTY_FILTERS, minPrice: "0" }).minPrice).toBe(0);
  });

  it("ignores prices that are not numbers", () => {
    expect(toSearchParams({ ...EMPTY_FILTERS, maxPrice: "abc" }).maxPrice).toBeUndefined();
  });
});

describe("hasActiveFilters", () => {
  it("is true when any filter is set", () => {
    expect(hasActiveFilters({ ...EMPTY_FILTERS, category: "concert" })).toBe(true);
  });

  it("is false for empty or whitespace-only filters", () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, name: "   " })).toBe(false);
  });
});