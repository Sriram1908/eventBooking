import { beforeEach, describe, expect, it, vi } from "vitest";
import { clearSession, request, saveSession, setUnauthorizedHandler } from "./client";

const reply = (status, body) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const onUnauthorized = vi.fn();

beforeEach(() => {
  clearSession();
  onUnauthorized.mockClear();
  setUnauthorizedHandler(onUnauthorized);
  globalThis.fetch = vi.fn();
});

describe("request", () => {
  it("sends the bearer token when logged in", async () => {
    saveSession({ token: "abc", user: {} });
    fetch.mockResolvedValue(reply(200, []));

    await request("/events");

    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer abc");
  });

  it("leaves the auth header out when auth is false", async () => {
    saveSession({ token: "abc", user: {} });
    fetch.mockResolvedValue(reply(200, {}));

    await request("/auth/login", { method: "POST", body: {}, auth: false });

    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it("sends a JSON body with a content type", async () => {
    fetch.mockResolvedValue(reply(201, {}));

    await request("/events", { method: "POST", body: { code: "EV-1" } });

    const [, options] = fetch.mock.calls[0];
    expect(options.method).toBe("POST");
    expect(options.headers["Content-Type"]).toBe("application/json");
    expect(options.body).toBe(JSON.stringify({ code: "EV-1" }));
  });

  it("builds a query string and skips empty values but keeps zero", async () => {
    fetch.mockResolvedValue(reply(200, []));

    await request("/events/search", {
      params: { name: "rock", venue: "", category: undefined, minPrice: 0 },
    });

    const url = fetch.mock.calls[0][0];
    expect(url).toContain("/api/events/search?");
    expect(url).toContain("name=rock");
    expect(url).toContain("minPrice=0");
    expect(url).not.toContain("venue");
    expect(url).not.toContain("category");
  });

  it("returns null for a 204 response", async () => {
    fetch.mockResolvedValue(reply(204));

    await expect(request("/events/1", { method: "DELETE" })).resolves.toBeNull();
  });

  it("maps an error body to an ApiError with message and details", async () => {
    fetch.mockResolvedValue(
      reply(409, { status: 409, message: "Event code already exists", details: ["code: taken"] })
    );

    await expect(request("/events", { method: "POST", body: {} })).rejects.toMatchObject({
      name: "ApiError",
      status: 409,
      message: "Event code already exists",
      details: ["code: taken"],
    });
  });

  it("reports network failures as status 0 with a friendly message", async () => {
    fetch.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(request("/events")).rejects.toMatchObject({
      status: 0,
      message: expect.stringContaining("Can't reach the server"),
    });
  });

  it("calls the unauthorized handler when a 401 arrives for a logged-in user", async () => {
    saveSession({ token: "expired", user: {} });
    fetch.mockResolvedValue(reply(401, { status: 401, message: "Authentication required" }));

    await expect(request("/events")).rejects.toMatchObject({ status: 401 });
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it("does not trigger the handler for a 401 without a token, such as a wrong password", async () => {
    fetch.mockResolvedValue(reply(401, { status: 401, message: "Invalid email or password" }));

    await expect(
      request("/auth/login", { method: "POST", body: {}, auth: false })
    ).rejects.toMatchObject({ message: "Invalid email or password" });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });
});