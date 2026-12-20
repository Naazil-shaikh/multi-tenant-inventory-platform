import { Outlet } from "react-router-dom";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-[#F7F5EF] flex">
      <div className="hidden lg:flex w-[420px] shrink-0 relative bg-[#244B3C] flex-col justify-between p-12 overflow-hidden">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-2xl" />

        <div className="flex items-center gap-3 relative z-10">
          <div className="w-8 h-8 rounded-xl bg-white/15 text-white flex items-center justify-center text-sm font-bold">
            T
          </div>
          <span className="text-base font-semibold text-white tracking-tight">
            TenantOps
          </span>
        </div>

        <div className="relative z-10">
          <div className="w-10 h-0.5 bg-white/40 rounded-full mb-6" />
          <p className="text-3xl font-semibold text-white leading-snug mb-6">
            Structured inventory.
            <br />
            <span className="text-white/70">Controlled access.</span>
            <br />
            Scalable operations.
          </p>
          <p className="text-sm text-white/55 leading-relaxed max-w-sm">
            A multi-tenant operations platform with secure authentication and
            role-based access for teams that need clarity.
          </p>
        </div>

        <div className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} TenantOps
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[#F7F5EF]">
        <div className="w-full max-w-[400px]">
          <div className="flex items-center gap-2.5 mb-10 lg:hidden">
            <div className="w-7 h-7 rounded-lg bg-[#244B3C] flex items-center justify-center text-white text-xs font-bold">
              T
            </div>
            <span className="text-sm font-semibold text-[#244B3C]">
              TenantOps
            </span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
