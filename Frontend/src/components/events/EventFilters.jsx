import { CATEGORIES } from "../../lib/constants";
import Button from "../ui/Button";
import Chip from "../ui/Chip";
import Field from "../ui/Field";

export default function EventFilters({ filters, onChange, onClear, active }) {
  const set = (field) => (event) => onChange({ ...filters, [field]: event.target.value });
  const pick = (category) => () => onChange({ ...filters, category });

  return (
    <section
      aria-label="Search and filter events"
      className="rounded-lg border border-dashed border-ink/50 p-4"
    >
      <div className="flex flex-wrap items-end gap-4">
        <Field
          className="min-w-52 flex-1"
          label="Event name"
          type="search"
          placeholder="Rock night"
          value={filters.name}
          onChange={set("name")}
        />
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2 pb-0.5">
          <Chip selected={filters.category === ""} onClick={pick("")}>
            All
          </Chip>
          {CATEGORIES.map((category) => (
            <Chip key={category} selected={filters.category === category} onClick={pick(category)}>
              {category}
            </Chip>
          ))}
        </div>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer font-mono text-xs text-ink-soft">More filters</summary>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Field label="Venue" value={filters.venue} onChange={set("venue")} />
          <Field label="From" type="date" value={filters.from} onChange={set("from")} />
          <Field label="To" type="date" value={filters.to} onChange={set("to")} />
          <Field label="Min price" type="number" min="0" inputMode="decimal" value={filters.minPrice} onChange={set("minPrice")} />
          <Field label="Max price" type="number" min="0" inputMode="decimal" value={filters.maxPrice} onChange={set("maxPrice")} />
        </div>
      </details>

      {active && (
        <div className="mt-4">
          <Button variant="ghost" onClick={onClear}>
            Clear filters
          </Button>
        </div>
      )}
    </section>
  );
}