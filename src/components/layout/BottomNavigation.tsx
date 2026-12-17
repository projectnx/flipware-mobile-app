import { NavLink, useLocation } from "react-router-dom";
import { roleSidebarConfig } from "../../services/roleSidebarConfig";

const bottomNavConfig: Record<string, string[]> = {
  SuperAdmin: ["Home", "Project Dashboard", "Day Planner", "Jobs", "Settings"],
  TenantAdmin: ["Project Dashboard", "Day Planner", "Jobs", "Home", "Settings"],
  FieldTechnician: ["Home", "Day Planner", "Jobs", "Products"],
  OfficeAdmin: ["Home", "Jobs", "Settings"],
  Dispatcher: ["Home", "Jobs", "Suppliers", "Team"],
  Supervisor: ["Jobs", "Schedule", "Reports"],
  Auditor: ["Jobs", "Reports"],
  TeamLead: ["Home", "Registered Device", "Settings"],
  User: ["Home", "Jobs", "Invoices", "Settings"],
  VendorAdmin: ["Home", "Day Planner", "Jobs", "Invoices", "Settings"],
  BranchAdmin: ["Home", "Jobs", "Branches", "Settings"],
  BranchManager: ["Home", "Jobs", "Branches", "Settings"],
  ProjectManager: ["Projects", "Phases", "Settings"],
  CallCenterSupport: ["Clients", "Quotations", "Settings"],
  Client: ["Jobs", "Invoices", "Settings"],
  Customer: ["Home", "Jobs", "Invoices", "Settings"],
  Default: ["Home", "Day Planner", "Jobs"],
};

const BottomNavigation = ({ role }: { role: string }) => {
  const location = useLocation();

  const allowedTabs = bottomNavConfig[role] || bottomNavConfig["Default"];
  const menu = roleSidebarConfig[role] || roleSidebarConfig["Default"];
  const bottomMenu = menu.filter((item) => allowedTabs.includes(item.name));

  // ✅ active check custom
  const isTabActive = (href: string) => {
    if (!href || href === "#") return false;
    // exact match
    if (location.pathname === href) return true;

    // nested route match (example /jobs/123 or /technician/day-planner)
    const basePaths = [
      "/",
      "/admin",
      "/vendor",
      "/technician",
      "/client",
      "/customer",
      "/team-lead",
      "/branch-Admin",
      "/branch-Manager",
      "/project-manager",
      "/call-center-support",
      "/office",
      "/dispatcher",
      "/supervisor",
      "/auditor",
    ];
    if (!basePaths.includes(href) && location.pathname.startsWith(href)) {
      return true;
    }

    return false;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden px-3 pb-[max(0.5rem,env(safe-area-inset-bottom))] pointer-events-none select-none">
      {/* Safe area spacing */}

      <div
        className="
        pointer-events-auto
        mx-auto max-w-md
        rounded-[22px]
        border border-gray-200/80 dark:border-gray-800/70
        bg-white/95 dark:bg-gray-950/90
        backdrop-blur-2xl
        shadow-[0_12px_32px_rgba(0,0,0,0.16)]
        overflow-hidden
      "
      >
        <div className="flex items-center justify-between px-1.5 py-1.5">
          {bottomMenu.map((item) => {
            const Icon = item.icon;
            const active = isTabActive(item.href);

            return (
              <NavLink key={item.name} to={item.href} className="flex-1 min-w-0">
                <div
                  className={`
                  relative flex flex-col items-center justify-center
                  py-1 rounded-2xl
                  transition-all duration-200
                  active:scale-95
                  ${active ? "text-blue-600" : "text-gray-500 dark:text-gray-400"}
                `}
                >
                  {active && (
                    <div className="absolute inset-0 rounded-2xl bg-blue-600/10 blur-xl" />
                  )}

                  {/* Active Notch Indicator */}
                  {active && (
                    <div className="absolute -top-1 w-8 h-[4px] rounded-full bg-blue-600 shadow-[0_8px_20px_rgba(37,99,235,0.35)]" />
                  )}

                  {/* Icon Bubble */}
                  <div
                    className={`
                    relative
                    w-10 h-10 flex items-center justify-center
                    rounded-xl
                    transition-all duration-200
                    ${active
                        ? "bg-blue-600 text-white shadow-[0_10px_24px_rgba(37,99,235,0.35)]"
                        : "bg-gray-100/80 dark:bg-gray-900/70 text-gray-700 dark:text-gray-200"
                      }
                  `}
                  >
                    {/* Inner highlight */}
                    {active && (
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-white/25 to-transparent" />
                    )}

                    <Icon className="relative w-[18px] h-[18px]" />
                  </div>

                  {/* Label */}
                  <span
                    className={`
                    relative text-[10px] mt-1 font-semibold tracking-tight truncate max-w-full px-0.5
                    transition-all duration-200
                    ${active ? "opacity-100" : "opacity-75"}
                  `}
                  >
                    {item.name}
                  </span>
                </div>
              </NavLink>
            );
          })}
        </div>
      </div>
    </div>
  );


};

export default BottomNavigation;
