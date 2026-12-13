import { request } from "./client";

export const register = (details) =>
  request("/auth/register", { method: "POST", body: details, auth: false });

export const login = (credentials) =>
  request("/auth/login", { method: "POST", body: credentials, auth: false });