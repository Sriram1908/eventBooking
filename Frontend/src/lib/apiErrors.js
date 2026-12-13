/** Turns ApiError.details such as "email: must be a well-formed email address" into { email: "..." }. */
export function fieldErrors(error) {
  const result = {};
  for (const detail of error?.details ?? []) {
    const colon = detail.indexOf(":");
    if (colon <= 0) continue;
    const field = detail.slice(0, colon).trim();
    if (!(field in result)) result[field] = detail.slice(colon + 1).trim();
  }
  return result;
}