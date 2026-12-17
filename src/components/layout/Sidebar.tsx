import { Link, useLocation } from "react-router-dom";
import { ChevronRight, X } from "lucide-react";
import { roleSidebarConfig } from "../../services/roleSidebarConfig";
import { useAuth } from "../../contexts/AuthContext";
import ThemeToggle from "../ThemeToggle";
import { BASE_URL } from "../../services/api";
import logo2 from "../../../public/logo2.png";
import CountryCurrencySelector from "../../services/currencyButton";
import { getUserAddons, isModuleActive } from "../../services/utils";
import { isSubscriptionBypassType } from "../../types/tenantSettings";

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const location = useLocation();
  const { user } = useAuth();
  const existingUser = (() => {
    try {
      const raw = sessionStorage.getItem("userData");
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  })();
  const currentUser = user || existingUser;

  const rawMenus = roleSidebarConfig[currentUser?.userRoleName] || [];
  const addons: any[] = getUserAddons(currentUser);
  const isSuperAdmin =
    currentUser?.SuperAdminMode || currentUser?.userRoleName === "SuperAdmin";
  const isSubscriptionBypassed = isSubscriptionBypassType(currentUser?.tenantType);

  const menus = rawMenus.filter((item) => {
    if (item.NotVisible) return false;

    // Never show subscription screens for Owner (1) or Partner (3) tenants
    if (isSubscriptionBypassed) {
      const isSubscriptionMenu =
        item.href === "/admin/subscription" ||
        item.href?.toLowerCase().includes("/subscription") ||
        item.name?.toLowerCase().trim() === "subscriptions" ||
        item.name?.toLowerCase().trim() === "subscription";
      if (isSubscriptionMenu) return false;
    }

    if (item.href === "/admin/tenants" && !isSuperAdmin) return false;

    if (isSuperAdmin) return true;

    if (item.moduleType) {
      return isModuleActive(addons, item.moduleType);
    }

    return true;
  });

  const getInitial = () =>
    existingUser?.firstName?.charAt(0)?.toUpperCase() || "U";

  return (
 <>
  {/* ================= MOBILE OVERLAY ================= */}
  {sidebarOpen && (
    <div className="fixed inset-0 z-[60] lg:hidden">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300"
        onClick={() => setSidebarOpen(false)}
      />
    </div>
  )}

  {/* ================= SIDEBAR ================= */}
  <aside
    className={`
      fixed inset-y-0 left-0 z-[70] lg:z-40
      w-[84%] max-w-[320px]
      lg:w-72
      flex flex-col
      bg-white/95 dark:bg-gray-950/95
      backdrop-blur-2xl
      border-r border-gray-200/60 dark:border-gray-800/60
      shadow-[0_20px_60px_rgba(0,0,0,0.25)]
      transition-all duration-300 ease-in-out
      pt-[env(safe-area-inset-top)]
      ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      lg:translate-x-0 lg:static
    `}
  >
    {/* ================= TOP USER CARD ================= */}
    <div className="relative px-4 sm:px-5 pt-5 sm:pt-6 pb-4 sm:pb-5">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/15 via-white to-white dark:from-blue-500/10 dark:via-gray-950 dark:to-gray-950 rounded-b-[28px]" />

      <div className="absolute inset-0 backdrop-blur-xl rounded-b-[28px]" />

      <div className="relative flex items-center gap-3">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-white/70 dark:ring-gray-900/70">
            {user?.profileImage ? (
              <img
                src={`${BASE_URL}/${user.profileImage}`}
                alt={existingUser?.firstName}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-sm sm:text-base">
                {getInitial()}
              </span>
            )}
          </div>

          {/* Online Status */}
          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-green-500 border-2 border-white dark:border-gray-950" />
        </div>

        {/* User Details */}
        <div className="flex-1 min-w-0">
          <h2 className="text-[15px] sm:text-base font-bold text-gray-900 dark:text-white truncate leading-tight">
            {existingUser?.firstName} {existingUser?.lastName}
          </h2>

          <p className="mt-0.5 text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 truncate">
            {user?.displayName || "User"}
          </p>

          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              PRO
            </span>

            <span className="text-[10px] text-gray-500 dark:text-gray-400">
              v1.0.0
            </span>
          </div>
        </div>

        {/* Close */}
        <button
          aria-label="Close Sidebar"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-white/70 dark:hover:bg-gray-900/70 transition shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>

    {/* Divider */}
    <div className="mx-4 sm:mx-5 h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-700 to-transparent" />

    {/* ================= MENU ================= */}
    <nav className="flex-1 min-h-0 overflow-y-auto px-2 sm:px-3 py-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700">
      {/* Section Title */}
     

      {/* Menu Items */}
      <div className="space-y-1 sm:space-y-1">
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
                  if (window.innerWidth < 1024) {
                    setSidebarOpen(false);
                  }
                }}
                className={`
                  relative group
                  flex items-center gap-3
                  px-3 sm:px-4
                  py-2 sm:py-2
                  rounded-2xl
                  transition-all duration-300
                  hover:translate-x-1
                  ${
                    isActive
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/20"
                      : "text-gray-700 dark:text-gray-200 hover:bg-gray-100/80 dark:hover:bg-gray-900/60"
                  }
                `}
              >
                {/* Active Bar */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 rounded-r-full bg-white" />
                )}

                {/* Icon */}
                <div
                  className={`
                    relative shrink-0
                    w-10 h-10 sm:w-11 sm:h-11
                    rounded-2xl
                    flex items-center justify-center
                    transition-all duration-300
                    ${
                      isActive
                        ? "bg-white/15"
                        : "bg-gray-100 dark:bg-gray-900 group-hover:bg-gray-200 dark:group-hover:bg-gray-800"
                    }
                  `}
                >
                  <Icon className="w-[18px] h-[18px] sm:w-5 sm:h-5" />

                  {/* Badge */}
                  {item.count > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {item.count}
                    </span>
                  )}
                </div>

                {/* Text */}
                <div className="flex flex-col flex-1 overflow-hidden min-w-0">
                  <span className="text-[13px] sm:text-sm font-semibold truncate leading-tight">
                    {item.name}
                  </span>

                  {item.description && (
                    <span
                      className={`mt-0.5 text-[11px] truncate ${
                        isActive
                          ? "text-blue-100"
                          : "text-gray-500 dark:text-gray-400"
                      }`}
                    >
                      {item.description}
                    </span>
                  )}
                </div>

                {/* Arrow */}
                <ChevronRight
                  className={`
                    w-4 h-4 shrink-0
                    transition-all duration-300
                    ${
                      isActive
                        ? "opacity-100"
                        : "opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0"
                    }
                  `}
                />
              </Link>
            );
          })}
      </div>
    </nav>

    {/* ================= FOOTER ================= */}
    <div className="px-3 sm:px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-5">
      <div className="rounded-3xl border border-gray-200/70 dark:border-gray-800/60 bg-gray-50/90 dark:bg-gray-950/90 backdrop-blur-xl p-3 sm:p-4 shadow-inner">
        {/* Appearance */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] sm:text-sm font-semibold text-gray-800 dark:text-gray-200">
              Appearance
            </p>

            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Theme settings
            </p>
          </div>

          <ThemeToggle />
        </div>

        {/* Divider */}
        <div className="my-2.5 sm:my-4 h-px bg-gradient-to-r from-transparent via-gray-300 dark:via-gray-700 to-transparent" />

        {/* Country */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[13px] sm:text-sm font-semibold text-gray-800 dark:text-gray-200">
              Country / Currency
            </p>

            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Regional preferences
            </p>
          </div>

          <CountryCurrencySelector />
        </div>

        {/* Branding */}
        <div className="mt-3 sm:mt-5 pt-3 sm:pt-4 border-t border-gray-200/60 dark:border-gray-800/60 flex items-center justify-center gap-2 opacity-80">
          <img
            src={logo2}
            alt="Augsta Logo"
            className="h-6 sm:h-7 w-auto object-contain"
          />

          <div className="leading-tight">
            <p className="text-[11px] font-bold text-gray-700 dark:text-gray-300">
              Augsta Infosystems
            </p>

            <p className="text-[10px] text-gray-500 dark:text-gray-500">
              Enterprise Platform
            </p>
          </div>
        </div>
      </div>
    </div>
  </aside>
</>
);

};

export default Sidebar;
