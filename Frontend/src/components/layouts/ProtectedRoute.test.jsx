import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { AuthContext } from "../../context/authContext";
import ProtectedRoute from "./ProtectedRoute";

const guest = { isAuthenticated: false, isAdmin: false };
const member = { isAuthenticated: true, isAdmin: false };
const admin = { isAuthenticated: true, isAdmin: true };

function renderAt(path, auth) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/login" element={<p>login page</p>} />
          <Route path="/" element={<p>home page</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/bookings" element={<p>bookings page</p>} />
          </Route>
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/admin" element={<p>admin page</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("ProtectedRoute", () => {
  it("sends guests to the login page", () => {
    renderAt("/bookings", guest);
    expect(screen.getByText("login page")).toBeInTheDocument();
  });

  it("lets a logged-in user through", () => {
    renderAt("/bookings", member);
    expect(screen.getByText("bookings page")).toBeInTheDocument();
  });

  it("sends a normal user away from admin pages", () => {
    renderAt("/admin", member);
    expect(screen.getByText("home page")).toBeInTheDocument();
  });

  it("lets an admin into admin pages", () => {
    renderAt("/admin", admin);
    expect(screen.getByText("admin page")).toBeInTheDocument();
  });

  it("sends a guest who opens an admin page to login, not home", () => {
    renderAt("/admin", guest);
    expect(screen.getByText("login page")).toBeInTheDocument();
  });
});