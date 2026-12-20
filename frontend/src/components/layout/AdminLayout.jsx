import { Outlet, NavLink } from "react-router-dom";
import { LayoutDashboard, Building2, CreditCard, Users } from "lucide-react";

const navItems = [
  { label: "Dashboard", icon: LayoutDashboard, to: "/admin" },
  { label: "Tenants", icon: Building2, to: "/admin/tenants" },
  { label: "Plans", icon: CreditCard, to: "/admin/plans" },
  { label: "Users", icon: Users, to: "/admin/users" },
];

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex bg-[#F7F5EF]">
      <aside className="w-60 shrink-0 bg-[#244B3C] text-white hidden md:flex flex-col">
        <div className="h-16 flex items-center px-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center text-white text-xs font-bold">
              T
            </div>
            <span className="text-sm font-semibold tracking-tight">
              TenantOps
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40 px-3 mb-3">
            Admin
          </p>
          {navItems.map(({ label, icon: Icon, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <main className="flex-1 px-6 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
