import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { AuthContext } from "../context/authContext";
import { ToastContext } from "../context/toastContext";
import LoginPage from "./LoginPage";

function renderLogin(login = vi.fn()) {
  render(
    <AuthContext.Provider value={{ isAuthenticated: false, isAdmin: false, login }}>
      <ToastContext.Provider value={{ success: vi.fn(), error: vi.fn() }}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </ToastContext.Provider>
    </AuthContext.Provider>
  );
  return login;
}

const submitButton = () => screen.getByRole("button", { name: /log in/i });

describe("LoginPage", () => {
  it("shows validation messages and does not call login for an empty form", async () => {
    const user = userEvent.setup();
    const login = renderLogin();

    await user.click(submitButton());

    expect(screen.getByText("Enter your email address")).toBeInTheDocument();
    expect(screen.getByText("Enter your password")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("submits the trimmed email and the password", async () => {
    const user = userEvent.setup();
    const login = renderLogin(vi.fn().mockResolvedValue({ name: "Sri" }));

    await user.type(screen.getByLabelText(/^email$/i), "  sri@example.com ");
    await user.type(screen.getByLabelText(/^password$/i), "Password123");
    await user.click(submitButton());

    expect(login).toHaveBeenCalledWith({ email: "sri@example.com", password: "Password123" });
  });

  it("shows the server's message when login fails", async () => {
    const user = userEvent.setup();
    renderLogin(vi.fn().mockRejectedValue(new Error("Invalid email or password")));

    await user.type(screen.getByLabelText(/^email$/i), "sri@example.com");
    await user.type(screen.getByLabelText(/^password$/i), "WrongPassword1");
    await user.click(submitButton());

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
  });
});