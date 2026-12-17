import { useContext } from "react";
import { Link, NavLink } from "react-router-dom";
import { motion } from "motion/react";
import {
  Layers,
  LayoutDashboard,
  LogOut,
  Package,
  Store,
  Ticket,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const LINKS = [
  { label: "Dashboard", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Product Management", to: "/admin/products", icon: Package },
  { label: "Coupons", to: "/admin/coupons", icon: Ticket },
  { label: "Collection", to: "/admin/collections", icon: Layers },
];

function AdminSidebar() {
  const { logout } = useContext(AuthContext);

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex h-screen w-[72px] flex-col bg-[#0a0a0a] px-2 py-5 text-white lg:w-[250px] lg:px-4">
      <div className="mb-8 flex h-12 items-center justify-center gap-3 px-2 lg:justify-start">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#8a0d00] text-sm font-black">
          A
        </span>
        <span className="hidden text-sm font-black tracking-wide lg:inline">Admin Panel</span>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 space-y-2">
        {LINKS.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={label}
            aria-label={label}
            className={({ isActive }) =>
              `relative flex h-12 items-center justify-center gap-3 rounded-xl px-3 text-sm font-semibold transition-colors lg:justify-start ${
                isActive ? "text-white" : "text-white/65 hover:text-white"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="admin-sidebar-active"
                    className="absolute inset-0 rounded-xl bg-[#8a0d00]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon className="relative h-5 w-5 shrink-0" />
                <span className="relative hidden lg:inline">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <Link
        to="/"
        title="View store"
        aria-label="View store"
        className="mb-2 flex h-12 items-center justify-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/65 transition-colors hover:bg-white/10 hover:text-white lg:justify-start"
      >
        <Store className="h-5 w-5 shrink-0" />
        <span className="hidden lg:inline">View store</span>
      </Link>

      <button
        type="button"
        onClick={logout}
        title="Log out"
        aria-label="Log out"
        className="flex h-12 items-center justify-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/65 transition-colors hover:bg-white/10 hover:text-white lg:justify-start"
      >
        <LogOut className="h-5 w-5 shrink-0" />
        <span className="hidden lg:inline">Log out</span>
      </button>
    </aside>
  );
}

export default AdminSidebar;
