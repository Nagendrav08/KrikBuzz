import { useState } from "react";

import {
  Activity,
  Menu,
  X,
  LogOut,
  UserCircle,
  ShieldCheck,
  Radio,
} from "lucide-react";

import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import toast from "react-hot-toast";

import { useAuth } from "../../hooks/useAuth";

export default function Header() {
  const {
    user,
    isAuthenticated,
    isAdmin,
    logout,
  } = useAuth();

  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    toast.success("Logged out successfully");
    navigate("/match/demo");
  }

  function navClass({ isActive }) {
    return `flex items-center gap-2 rounded-lg
      px-3 py-2 text-sm font-medium transition
      ${
        isActive
          ? "bg-emerald-500/10 text-emerald-400"
          : "text-slate-400 hover:text-white"
      }`;
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/95 backdrop-blur">

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">

        <Link
          to="/"
          className="flex items-center gap-2"
        >
          <div className="rounded-xl bg-emerald-600 p-2">
            <Activity size={23} />
          </div>

          <span className="text-xl font-bold tracking-tight">
            KrikBuzz
            <span className="text-emerald-400">
              {" "}Live
            </span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-2 md:flex"
        >
          <NavLink
            to="/match/demo"
            className={navClass}
          >
            <Radio size={17} />
            Live Match
          </NavLink>

          {isAdmin && (
            <NavLink
              to="/admin"
              className={navClass}
            >
              <ShieldCheck size={17} />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-4 md:flex">

          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2">
                <UserCircle
                  size={28}
                  className="text-slate-400"
                />

                <div>
                  <p className="text-sm font-medium">
                    {user.name}
                  </p>

                  <p className="text-xs capitalize text-slate-500">
                    {user.role}
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-slate-300 hover:text-white"
              >
                Sign in
              </Link>

              <Link
                to="/signup"
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold hover:bg-emerald-500"
              >
                Join now
              </Link>
            </>
          )}

        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={
            menuOpen ? "Close menu" : "Open menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="rounded-lg p-2 text-slate-300 md:hidden"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="space-y-3 border-t border-slate-800 px-4 py-4 md:hidden"
        >

          <NavLink
            to="/match/demo"
            className={navClass}
            onClick={() => setMenuOpen(false)}
          >
            <Radio size={18} />
            Live Match
          </NavLink>

          {isAdmin && (
            <NavLink
              to="/admin"
              className={navClass}
              onClick={() => setMenuOpen(false)}
            >
              <ShieldCheck size={18} />
              Admin Dashboard
            </NavLink>
          )}

          {isAuthenticated ? (
            <>
              <div className="border-t border-slate-800 pt-3">
                <p className="font-medium">
                  {user.name}
                </p>
                <p className="text-sm capitalize text-slate-400">
                  {user.role}
                </p>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 text-sm text-red-400"
              >
                <LogOut size={17} />
                Logout
              </button>
            </>
          ) : (
            <div className="flex gap-3">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-lg border border-slate-700 py-2 text-center text-sm"
              >
                Sign in
              </Link>

              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="flex-1 rounded-lg bg-emerald-600 py-2 text-center text-sm font-semibold"
              >
                Join now
              </Link>
            </div>
          )}

        </nav>
      )}

    </header>
  );
}
