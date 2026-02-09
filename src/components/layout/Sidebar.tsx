import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { roleSidebarConfig } from "../../services/roleSidebarConfig";
import { useAuth } from "../../contexts/AuthContext";
import ThemeToggle from "../ThemeToggle";
import { BASE_URL } from "../../services/api";
import logo2 from "../../../public/logo2.png";
import CountryCurrencySelector from "../../services/currencyButton";

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();
  const { user } = useAuth();
  const existingUser = JSON.parse(sessionStorage.getItem("userData")) || {};

  const menus = roleSidebarConfig[user?.userRoleName] || [];

  const getInitial = () =>
    existingUser?.firstName?.charAt(0)?.toUpperCase() || "U";

  return (
  <>
    {/* ================= OVERLAY (MOBILE) ================= */}
    {sidebarOpen && (
      <div className="fixed inset-0 z-40 lg:hidden">
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      </div>
    )}

    {/* ================= SIDENAV ================= */}
    <aside
      className={`
        fixed inset-y-0 left-0 z-50
        w-[82%] max-w-[320px]
        flex flex-col
        bg-white dark:bg-gray-950
        border-r border-gray-200/60 dark:border-gray-800/60
        shadow-[0_20px_60px_rgba(0,0,0,0.25)]
        transition-transform duration-300
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:w-72
      `}
    >
      {/* ================= TOP USER CARD ================= */}
      <div className="relative px-5 pt-6 pb-5">
        {/* Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/15 via-white to-white dark:from-blue-500/10 dark:via-gray-950 dark:to-gray-950" />
        <div className="absolute inset-0 backdrop-blur-xl" />

        <div className="relative flex items-center gap-3">
          {/* Avatar */}
          <div className="w-12 h-12 rounded-2xl overflow-hidden bg-blue-600 ring-2 ring-white/70 dark:ring-gray-900/70 flex items-center justify-center text-white font-semibold shadow-md">
            {user?.profileImage ? (
              <img
                src={`${BASE_URL}/${user.profileImage}`}
                alt={existingUser?.firstName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-base">{getInitial()}</span>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {existingUser?.firstName} {existingUser?.lastName}
            </p>

            <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
              {user?.displayName || "User"}
            </p>

            <div className="mt-2 flex items-center gap-2">
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-600 text-white font-semibold">
                v1.0.0
              </span>
            </div>
          </div>

          {/* Close */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-white/70 dark:hover:bg-gray-900/70 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-5 h-px bg-gray-200/70 dark:bg-gray-800/70" />

      {/* ================= MENU ================= */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <div className="space-y-1.5">
          {menus
            ?.filter((e) => !e.NotVisible)
            ?.map((item) => {
              const isActive = location.pathname === item.href;
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => {
                    if (window.innerWidth < 1024) setSidebarOpen(false);
                  }}
                  className={`
                    group relative flex items-center gap-3
                    px-4 py-2
                    rounded-3xl
                    transition-all duration-200
                    ${
                      isActive
                        ? "bg-blue-600 text-white shadow-md"
                        : "text-gray-700 dark:text-gray-200 hover:bg-gray-100/70 dark:hover:bg-gray-900/60"
                    }
                  `}
                >
                  {/* Left Active Bar */}
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 rounded-r-full bg-white" />
                  )}

                  {/* Icon */}
                  <div
                    className={`
                      w-11 h-11 rounded-2xl flex items-center justify-center
                      transition-all duration-200
                      ${
                        isActive
                          ? "bg-white/15"
                          : "bg-gray-100 dark:bg-gray-900 group-hover:bg-gray-200 dark:group-hover:bg-gray-800"
                      }
                    `}
                  >
                    <Icon className="w-[20px] h-[20px]" />
                  </div>

                  {/* Label */}
                  <div className="flex flex-col leading-tight">
                    <span className="text-sm font-semibold">{item.name}</span>
                    
                  </div>
                </Link>
              );
            })}
        </div>
      </nav>

      {/* ================= BOTTOM FIXED PANEL ================= */}
      <div className="px-4 pb-5">
        <div className="rounded-2xl border border-gray-200/70 dark:border-gray-800/60 bg-gray-50 dark:bg-gray-950 p-4">
          {/* Appearance */}
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              Appearance
            </p>
            <ThemeToggle />
          </div>

          <div className="my-3 h-px bg-gray-200/60 dark:bg-gray-800/60" />

          {/* Country / Currency */}
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              Country / Currency
            </p>
            <CountryCurrencySelector />
          </div>

          <div className="mt-4 flex items-center justify-center gap-2 opacity-80">
            <img
              src={logo2}
              alt="Augsta Logo"
              className="h-6 w-auto object-contain"
            />
            <span className="text-[11px] font-semibold text-gray-600 dark:text-gray-400">
              Augsta Infosystems
            </span>
          </div>
        </div>
      </div>
    </aside>
  </>
);

};

export default Sidebar;
