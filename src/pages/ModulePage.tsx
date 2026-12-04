import { useEffect, useState } from "react";

import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  ShieldAlert,
  Hourglass,
  Ban,
  ClipboardList,
  Package,
  FileText,
} from "lucide-react";
import { apiService } from "../services/api";
import StatsCard from "../components/StatsCard";
import StatsSkeleton from "../services/StateSkeleton";

const moduleIdMap = {
  1: "supplierStat",
  2: "customerStat",
  3: "staffStat",
  4: "teamStat",
  5: "jobStat",
  6: "clientStat",
  7: "quotationStat",
  8: "productStat",
  9: "edrStat",
};

const ModuleStatsTabs = ({ moduleId }) => {
  const [stats, setStats] = useState(null);
  const [activeTab, setActiveTab] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);

      try {
        const res = await apiService.getModuleData(moduleId);
        setStats(res.data);

        // Set default active tab based on moduleId
        const defaultTab = moduleIdMap[moduleId];
        setActiveTab(defaultTab);
      } catch (err) {
        console.error("Error fetching module stats", err);
      } finally {
        setLoading(false);

      }
    };
    fetchStats();
  }, [moduleId]);


  // All stats configuration (icon, colors)
  const statConfig = {
    supplierStat: [
      { title: "Total ", key: "total", icon: Users, bg: "bg-blue-100", color: "text-blue-600" },
      { title: "Active", key: "active", icon: UserCheck, bg: "bg-green-100", color: "text-green-600" },
      { title: "Pending", key: "pending", icon: Hourglass, bg: "bg-yellow-100", color: "text-yellow-600" },
      { title: "Suspended", key: "suspended", icon: Ban, bg: "bg-red-100", color: "text-red-600" },
      { title: "Rejected", key: "rejected", icon: ShieldAlert, bg: "bg-red-200", color: "text-red-700" },
    ],
    customerStat: [
      { title: "Total ", key: "total", icon: Users, bg: "bg-blue-100", color: "text-blue-600" },
      { title: "Active", key: "active", icon: UserCheck, bg: "bg-green-100", color: "text-green-600" },
      { title: "Pending", key: "pending", icon: Hourglass, bg: "bg-yellow-100", color: "text-yellow-600" },
      { title: "Inactive", key: "inactive", icon: UserX, bg: "bg-gray-200", color: "text-gray-700" },
      { title: "Rejected", key: "rejected", icon: ShieldAlert, bg: "bg-red-100", color: "text-red-600" },
      { title: "Approved", key: "approved", icon: UserCheck, bg: "bg-green-200", color: "text-green-700" },
      { title: "On Hold", key: "onHold", icon: Hourglass, bg: "bg-purple-100", color: "text-purple-600" },
    ],
    staffStat: [
      { title: "Total ", key: "total", icon: Users, bg: "bg-blue-100", color: "text-blue-600" },
      { title: "Active", key: "active", icon: UserCheck, bg: "bg-green-100", color: "text-green-600" },
      { title: "Suspended", key: "suspended", icon: Ban, bg: "bg-red-100", color: "text-red-600" },
      { title: "Inactive", key: "inactive", icon: UserX, bg: "bg-gray-200", color: "text-gray-700" },
    ],
    teamStat: [
      { title: "Total ", key: "total", icon: Users, bg: "bg-blue-100", color: "text-blue-600" },
      { title: "Active", key: "active", icon: UserCheck, bg: "bg-green-100", color: "text-green-600" },
      { title: "Members", key: "members", icon: UserPlus, bg: "bg-yellow-100", color: "text-yellow-600" },
      { title: "Inactive", key: "inactive", icon: UserX, bg: "bg-gray-200", color: "text-gray-700" },
    ],
    jobStat: [
      { title: "Total ", key: "total", icon: ClipboardList, bg: "bg-blue-100", color: "text-blue-600" },
      { title: "Pending", key: "pending", icon: Hourglass, bg: "bg-yellow-100", color: "text-yellow-600" },
      { title: "In Progress", key: "inProgress", icon: UserCheck, bg: "bg-purple-100", color: "text-purple-600" },
      { title: "Completed", key: "completed", icon: UserCheck, bg: "bg-green-100", color: "text-green-600" },
      { title: "Overdue", key: "overdue", icon: Ban, bg: "bg-red-100", color: "text-red-600" },
    ],
    clientStat: [
      { title: "Total ", key: "total", icon: Users, bg: "bg-blue-100", color: "text-blue-600" },
      { title: "Active", key: "active", icon: UserCheck, bg: "bg-green-100", color: "text-green-600" },
      { title: "Pending", key: "pending", icon: Hourglass, bg: "bg-yellow-100", color: "text-yellow-600" },
      { title: "Inactive", key: "inActive", icon: UserX, bg: "bg-gray-200", color: "text-gray-700" },
    ],
    quotationStat: [
      { title: "Total ", key: "total", icon: FileText, bg: "bg-blue-100", color: "text-blue-600" },
      { title: "Active", key: "active", icon: UserCheck, bg: "bg-green-100", color: "text-green-600" },
      { title: "Approved", key: "approved", icon: UserCheck, bg: "bg-green-200", color: "text-green-700" },
      { title: "Rejected", key: "rejected", icon: ShieldAlert, bg: "bg-red-100", color: "text-red-600" },
    ],
    productStat: [
      { title: "Total ", key: "total", icon: Package, bg: "bg-blue-100", color: "text-blue-600" },
      { title: "Active", key: "active", icon: UserCheck, bg: "bg-green-100", color: "text-green-600" },
      { title: "Inactive", key: "inActive", icon: UserX, bg: "bg-gray-200", color: "text-gray-700" },
      { title: "In Stock", key: "inStock", icon: Package, bg: "bg-green-200", color: "text-green-700" },
      { title: "Out Stock", key: "outStock", icon: Package, bg: "bg-red-100", color: "text-red-600" },
    ],
    edrStat: [
      { title: "Total ", key: "total", icon: FileText, bg: "bg-blue-100", color: "text-blue-600" },
      { title: "Active", key: "active", icon: UserCheck, bg: "bg-green-100", color: "text-green-600" },
      { title: "Threads", key: "threads", icon: Users, bg: "bg-yellow-100", color: "text-yellow-600" },
      { title: "Pending", key: "pending", icon: Hourglass, bg: "bg-yellow-200", color: "text-yellow-700" },
      { title: "Resolved", key: "resolved", icon: UserCheck, bg: "bg-green-200", color: "text-green-700" },
      { title: "Closed", key: "closed", icon: ShieldAlert, bg: "bg-gray-200", color: "text-gray-700" },
    ],
  };

  // Only show the stats related to the moduleId
  const filteredStatConfig = {};
  if (moduleIdMap[moduleId]) {
    const key = moduleIdMap[moduleId];
    filteredStatConfig[key] = statConfig[key];
  }

  const itemCount = filteredStatConfig[moduleIdMap[moduleId]].length;

  const dynamicCols = itemCount <= 2
    ? "grid-cols-1 sm:grid-cols-2"
    : itemCount <= 4
      ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5";


return (
  <div className="">
    {loading || !stats ? (
      <StatsSkeleton count={6} />
    ) : (
      <div
        className="
          bg-white
          rounded-[32px]
          p-4
          border border-gray-100
        "
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="text-[18px] font-bold text-gray-900">
              Overview
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              Module statistics
            </p>
          </div>

          <div
            className="
              bg-white
              px-3
              py-1.5
              rounded-full
              text-[11px]
              font-semibold
              text-green-600
              shadow-sm
            "
          >
            ● Live
          </div>
        </div>

        {/* Better Android Grid */}
        <div className="grid grid-cols-2 gap-3">
          {filteredStatConfig[moduleIdMap[moduleId]].map(
            ({ title, key, icon, bg, color }) => (
              <StatsCard
                key={key}
                icon={icon}
                title={title}
                value={stats[moduleIdMap[moduleId]][key] ?? 0}
                iconBg={bg}
                iconColor={color}
              />
            )
          )}
        </div>
      </div>
    )}
  </div>
);

};

export default ModuleStatsTabs;
