import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Button from "../ui/Button";

const linkClass = ({ isActive }) =>
  `border-b-2 pb-0.5 font-mono text-sm transition ${
    isActive ? "border-vermilion text-ink" : "border-transparent text-ink-soft hover:text-ink"
  }`;

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="border-b-2 border-dashed border-ink/40">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-medium">
          <span aria-hidden="true" className="inline-block h-5 w-3 rounded-sm bg-vermilion" />
          Box office
        </Link>

        {isAuthenticated && (
          <>
            <NavLink to="/" end className={linkClass}>
              Events
            </NavLink>
            <NavLink to="/bookings" className={linkClass}>
              My bookings
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className={linkClass}>
                Admin
              </NavLink>
            )}
          </>
        )}

        <div className="ml-auto flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <span className="hidden font-mono text-xs text-ink-soft sm:inline">{user.name}</span>
              <Button variant="ghost" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className="font-mono text-sm hover:underline">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded bg-ink px-4 py-2 font-mono text-sm text-paper hover:bg-ink-soft"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}