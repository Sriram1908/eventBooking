import { describe, expect, it } from "vitest";
import { fieldErrors } from "./apiErrors";

describe("fieldErrors", () => {
  it("maps 'field: message' details to an object keyed by field", () => {
    const error = {
      details: ["email: must be a well-formed email address", "name: must not be blank"],
    };
    expect(fieldErrors(error)).toEqual({
      email: "must be a well-formed email address",
      name: "must not be blank",
    });
  });

  it("keeps the first message when a field appears twice", () => {
    expect(fieldErrors({ details: ["code: too long", "code: must not be blank"] })).toEqual({
      code: "too long",
    });
  });

  it("ignores details without a field prefix", () => {
    expect(fieldErrors({ details: ["something went wrong"] })).toEqual({});
  });

  it("copes with a missing error or missing details", () => {
    expect(fieldErrors(undefined)).toEqual({});
    expect(fieldErrors({})).toEqual({});
  });
});