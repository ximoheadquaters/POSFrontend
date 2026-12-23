import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { SignOut } from "@phosphor-icons/react/dist/csr/SignOut";
import useAuth from "../hooks/useAuth";
import XimoIcon from "../assets/ximoIcon2.PNG";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { user, isLoading, signOut } = useAuth();
  const [failed, setFailed] = useState(false);

  async function handleSignOut() {
    setFailed(false);
    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch {
      setFailed(true);
    }
  }

  return (
    <div className="admin min-h-screen bg-neutral-50 text-neutral-900">
      <header className="bg-primary text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            to="/admin/clients"
            aria-label="Ximo Admin"
            className="flex min-h-11 items-center gap-3 font-semibold"
          >
            <img src={XimoIcon} alt="" className="h-9 w-9 scale-125" />
            <span className="hidden sm:inline">Ximo Admin</span>
          </Link>
          <nav aria-label="Admin" className="flex flex-1 gap-1">
            {[
              ["/admin/clients", "Clients"],
              ["/admin/servers", "Servers"],
            ].map(([to, label]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `inline-flex min-h-11 items-center rounded-button px-3 font-medium ${isActive ? "bg-white/15" : "text-primary-100 hover:bg-white/10"}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden truncate text-primary-100 sm:block">
              {user?.user_metadata?.display_name ||
                user?.user_metadata?.full_name ||
                user?.email}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isLoading}
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-button px-3 font-medium hover:bg-white/10 disabled:opacity-50"
            >
              <SignOut size={20} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      </header>
      {failed && (
        <p
          role="alert"
          className="bg-red-50 px-4 py-3 text-center text-red-800"
        >
          Sign out did not work. Try again.
        </p>
      )}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Outlet />
      </main>
    </div>
  );
}
