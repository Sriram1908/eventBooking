import { describe, expect, it } from "vitest";
import {
  validateEventForm,
  validateLogin,
  validateRegister,
  validateSeatsToAdd,
} from "./validation";

describe("validateLogin", () => {
  it("requires an email and a password", () => {
    expect(validateLogin({ email: " ", password: "" })).toEqual({
      email: "Enter your email address",
      password: "Enter your password",
    });
  });

  it("rejects a malformed email", () => {
    expect(validateLogin({ email: "not-an-email", password: "x" }).email).toBe(
      "Enter a valid email address"
    );
  });

  it("accepts valid credentials", () => {
    expect(validateLogin({ email: "sri@example.com", password: "x" })).toEqual({});
  });
});

describe("validateRegister", () => {
  const valid = {
    name: "Sri",
    email: "sri@example.com",
    password: "Password123",
    confirmPassword: "Password123",
  };

  it("accepts valid details", () => {
    expect(validateRegister(valid)).toEqual({});
  });

  it("requires at least 8 characters in the password", () => {
    const errors = validateRegister({ ...valid, password: "short", confirmPassword: "short" });
    expect(errors.password).toBe("Use at least 8 characters");
  });

  it("requires the confirmation to match", () => {
    expect(validateRegister({ ...valid, confirmPassword: "Different1" }).confirmPassword).toBe(
      "Passwords don't match"
    );
  });

  it("enforces the backend length limits", () => {
    expect(validateRegister({ ...valid, name: "a".repeat(101) }).name).toBe(
      "Use at most 100 characters"
    );
  });
});

describe("validateEventForm", () => {
  const valid = {
    code: "ROCK-1",
    name: "Rock night",
    venue: "Grand Arena",
    category: "concert",
    startTime: "2026-12-20T18:30",
    ticketPrice: "500",
    seatsAvailable: "100",
  };

  it("accepts a complete form", () => {
    expect(validateEventForm(valid)).toEqual({});
  });

  it("flags every missing field", () => {
    const empty = Object.fromEntries(Object.keys(valid).map((key) => [key, ""]));
    expect(Object.keys(validateEventForm(empty)).sort()).toEqual([
      "category",
      "code",
      "name",
      "seatsAvailable",
      "startTime",
      "ticketPrice",
      "venue",
    ]);
  });

  it("accepts prices with up to two decimals and rejects the rest", () => {
    for (const ok of ["0", "499", "499.5", "499.50"]) {
      expect(validateEventForm({ ...valid, ticketPrice: ok }).ticketPrice).toBeUndefined();
    }
    for (const bad of ["-5", "abc", "499.999", "4,99", "1e3"]) {
      expect(validateEventForm({ ...valid, ticketPrice: bad }).ticketPrice).toBeDefined();
    }
  });

  it("rejects fractional or negative seats", () => {
    expect(validateEventForm({ ...valid, seatsAvailable: "1.5" }).seatsAvailable).toBeDefined();
    expect(validateEventForm({ ...valid, seatsAvailable: "-1" }).seatsAvailable).toBeDefined();
  });

  it("skips the seats check when editing", () => {
    expect(validateEventForm({ ...valid, seatsAvailable: "" }, { includeSeats: false })).toEqual({});
  });

  it("limits text length", () => {
    expect(validateEventForm({ ...valid, code: "x".repeat(31) }).code).toBe(
      "Use at most 30 characters"
    );
  });
});

describe("validateSeatsToAdd", () => {
  it("rejects blanks, zero, negatives, fractions and text", () => {
    for (const bad of ["", "0", "-3", "1.5", "abc"]) {
      expect(validateSeatsToAdd(bad)).toBe("Enter a whole number of at least 1");
    }
  });

  it("accepts a positive whole number", () => {
    expect(validateSeatsToAdd("50")).toBeUndefined();
  });
});