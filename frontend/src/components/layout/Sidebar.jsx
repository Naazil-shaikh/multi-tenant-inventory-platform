import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  LayoutDashboard,
  ClipboardList,
  Building2,
  Users,
  Settings,
  Package,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";
import { PERMISSIONS } from "../../permissionConstants/Permission";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard, end: true },
  {
    label: "Inventory",
    to: "/inventory",
    icon: ClipboardList,
    permission: PERMISSIONS.INVENTORY_AUDIT_VIEW,
  },
  {
    label: "Products",
    to: "/products",
    icon: Package,
    permission: PERMISSIONS.PRODUCT_VIEW,
  },
  {
    label: "Branches",
    to: "/branches",
    icon: Building2,
    permission: PERMISSIONS.BRANCH_VIEW,
  },
  {
    label: "Members",
    to: "/members",
    icon: Users,
    permission: PERMISSIONS.MEMBER_VIEW,
  },
  {
    label: "Settings",
    to: "/tenant/settings",
    icon: Settings,
    permission: PERMISSIONS.TENANT_UPDATE,
  },
];

export default function Sidebar({ collapsed, onToggle, mobileOpen, onClose }) {
  const allowed = useSelector((state) => state.permission?.allowed) || [];

  const visible = NAV_ITEMS.filter(
    (item) => !item.permission || allowed.includes(item.permission),
  );

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl text-sm font-medium transition-colors ${
      collapsed ? "justify-center px-0 py-2.5" : "px-3 py-2.5"
    } ${
      isActive
        ? "bg-white/15 text-white"
        : "text-white/70 hover:bg-white/10 hover:text-white"
    }`;

  const nav = (
    <>
      <div
        className={`h-16 flex items-center border-b border-white/10 ${
          collapsed ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-white/15 text-white flex items-center justify-center text-xs font-bold shrink-0">
            T
          </div>
          {!collapsed && (
            <span className="text-sm font-semibold tracking-tight truncate">
              TenantOps
            </span>
          )}
        </div>
        {!collapsed && (
          <button
            type="button"
            onClick={onToggle}
            className="hidden lg:flex w-8 h-8 items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white"
            title="Collapse sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {collapsed && (
        <div className="hidden lg:flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggle}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-white/60 hover:bg-white/10 hover:text-white"
            title="Expand sidebar"
          >
            <PanelLeft className="w-4 h-4" />
          </button>
        </div>
      )}

      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="px-3 mb-3 text-[10px] font-semibold uppercase tracking-widest text-white/40">
            Workspace
          </p>
        )}
        {visible.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            onClick={onClose}
            className={linkClass}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>
    </>
  );

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-[#244B3C]/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#244B3C] text-white transition-all duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "w-[72px]" : "w-60"}`}
      >
        {nav}
      </aside>
    </>
  );
}
