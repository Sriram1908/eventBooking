export const CATEGORIES = ["concert", "conference", "sports", "theatre"];

// Full class names so Tailwind can see them at build time.
const CATEGORY_DOT = {
  concert: "bg-vermilion",
  conference: "bg-cobalt",
  sports: "bg-pine",
  theatre: "bg-ochre",
};

export const categoryDot = (category) => CATEGORY_DOT[category?.toLowerCase()] ?? "bg-ink-soft";