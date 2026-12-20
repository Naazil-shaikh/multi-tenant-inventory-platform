import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Bell, ChevronDown, User, LogOut, Menu, Building2 } from "lucide-react";
import { logoutUser, getCurrentUser } from "../../api/user.api";
import { logout, setUser } from "../../store/slices/authSlice";

export default function Header({ onMenuClick }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [openUser, setOpenUser] = useState(false);
  const user = useSelector((state) => state.auth.user);
  const accessToken = useSelector((state) => state.auth.accessToken);
  const activeTenant = useSelector((state) => state.tenant.activeTenant);

  useEffect(() => {
    if (!accessToken) return;
    const load = async () => {
      try {
        const res = await getCurrentUser();
        const u = res.data.data;
        dispatch(setUser(u));
      } catch {
        /* profile fetch is best-effort for the topbar */
      }
    };
    load();
  }, [dispatch, accessToken]);

  const initials = (user?.fullName || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const loggingOutUser = async () => {
    try {
      await logoutUser();
      dispatch(logout());
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E8E4D8]">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#244B3C] hover:bg-[#F7F5EF]"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>

          {activeTenant && (
            <button
              type="button"
              onClick={() => navigate("/tenants/select")}
              className="flex items-center gap-2.5 min-w-0 px-2.5 py-1.5 rounded-xl border border-[#E8E4D8] bg-[#F7F5EF] hover:border-[#244B3C]/30 transition-colors"
              title="Switch tenant"
            >
              <Building2 className="w-4 h-4 text-[#244B3C] shrink-0" />
              <div className="hidden sm:block text-left min-w-0">
                <p className="text-sm font-semibold text-[#244B3C] leading-tight truncate max-w-[180px]">
                  {activeTenant.tenantName}
                </p>
                {activeTenant?.role && (
                  <p className="text-[11px] text-[#244B3C]/50 capitalize leading-tight">
                    {activeTenant.role}
                  </p>
                )}
              </div>
              {activeTenant.plan && (
                <span className="hidden md:inline px-2 py-0.5 text-[11px] font-semibold rounded-full bg-[#244B3C] text-white capitalize">
                  {activeTenant.plan}
                </span>
              )}
              <ChevronDown className="w-3.5 h-3.5 text-[#244B3C]/40 shrink-0" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate("/invitations")}
            className="w-9 h-9 rounded-lg hover:bg-[#F7F5EF] transition-colors flex items-center justify-center"
            title="Invitations"
          >
            <Bell className="w-[18px] h-[18px] text-[#244B3C]/70" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenUser((p) => !p)}
              className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl hover:bg-[#F7F5EF] transition-colors"
            >
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="avatar"
                  className="w-8 h-8 rounded-full object-cover ring-1 ring-[#E8E4D8]"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-[#244B3C] text-white flex items-center justify-center text-xs font-semibold">
                  {initials}
                </div>
              )}
              <div className="hidden sm:block text-left">
                <p className="text-sm font-semibold text-[#244B3C] leading-tight">
                  {user?.fullName || "User"}
                </p>
                <p className="text-[11px] text-[#244B3C]/45 leading-tight truncate max-w-[140px]">
                  {user?.email}
                </p>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#244B3C]/40 transition-transform ${
                  openUser ? "rotate-180" : ""
                }`}
              />
            </button>

            {openUser && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setOpenUser(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-[#E8E4D8] rounded-2xl shadow-lg overflow-hidden z-20">
                  <div className="px-4 py-3 border-b border-[#E8E4D8] flex items-center gap-3">
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt="avatar"
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#244B3C]/10 text-[#244B3C] flex items-center justify-center text-xs font-semibold shrink-0">
                        {initials}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#244B3C] truncate">
                        {user?.fullName}
                      </p>
                      <p className="text-[11px] text-[#244B3C]/45 truncate">
                        {user?.email}
                      </p>
                    </div>
                  </div>
                  <div className="p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenUser(false);
                        navigate("/profile");
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#244B3C] hover:bg-[#F7F5EF]"
                    >
                      <User className="w-3.5 h-3.5 text-[#244B3C]/50" />
                      Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        loggingOutUser();
                        setOpenUser(false);
                        navigate("/login");
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Logout
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
