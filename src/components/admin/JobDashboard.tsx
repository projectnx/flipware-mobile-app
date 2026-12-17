
import {
  FolderOpen,
  Briefcase,
  FileText,
  Receipt,
  Wallet,
  Star,
  TrendingUp,
  ArrowRight,
  FolderKanban,
  CreditCard,
  Users,
  CircleDollarSign,
  Layers,
  PlusCircle,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useAuth } from "../../contexts/AuthContext";
import { apiService } from "../../services/api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";




export default function DashboardPage() {

  const activityIcons = {
    job: Briefcase,
    vendor: Users,
    phase: Layers,
    add: PlusCircle,
    project: FolderKanban,
  };

  const statusColors = {
    Created: "bg-blue-100 text-blue-700",
    Active: "bg-green-100 text-green-700",
    InProgress: "bg-yellow-100 text-yellow-700",
    Completed: "bg-emerald-100 text-emerald-700",
    Pending: "bg-orange-100 text-orange-700",
    Accepted: "bg-green-100 text-green-700",
    Rejected: "bg-red-100 text-red-700",
    Cancelled: "bg-red-100 text-red-700",
    OnHold: "bg-gray-100 text-gray-700",
    Locked: "bg-slate-200 text-slate-700",
    "Draft → Draft": "bg-purple-100 text-purple-700",
  };

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [summery, setSummery] = useState()
  const [summary, setSummary] = useState<any>({});
  const [budgetTrend, setBudgetTrend] = useState([]);
  const [jobStatus, setJobStatus] = useState([]);
  const [projectProgress, setProjectProgress] = useState([]);
  const [topVendors, setTopVendors] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const summaryCards = [
    {
      title: "Total Projects",
      value: summary?.totalProjects || 0,
      subtitle: "All Projects",
      icon: FolderKanban,
      color: "bg-blue-500",
    },
    {
      title: "Active Projects",
      value: summary?.activeProjects || 0,
      subtitle: "Running Projects",
      icon: Briefcase,
      color: "bg-green-500",
    },
    {
      title: "Pending Jobs",
      value: summary?.pendingJobs || 0,
      subtitle: "Awaiting Action",
      icon: FileText,
      color: "bg-orange-500",
    },
    {
      title: "Pending Quotations",
      value: summary?.pendingQuotations || 0,
      subtitle: "Waiting Approval",
      icon: Receipt,
      color: "bg-purple-500",
    },
    {
      title: "Pending Invoices",
      value: summary?.pendingInvoices || 0,
      subtitle: "Invoices",
      icon: CreditCard,
      color: "bg-pink-500",
    },
    {
      title: "Pending Payments",
      value: summary?.pendingPayments || 0,
      subtitle: "Payments",
      icon: Wallet,
      color: "bg-red-500",
    },
    {
      title: "Vendor Score",
      value: summary?.vendorPerformanceScore || 0,
      subtitle: "Performance",
      icon: Users,
      color: "bg-cyan-500",
    },
    {
      title: "Total Budget",
      value: `${user?.currencySymbol || "R"}${summary?.totalBudget || 0}`,
      subtitle: "Project Budget",
      icon: PieChart,
      color: "bg-indigo-500",
    },
    {
      title: "Allocated Budget",
      value: `${user?.currencySymbol || "R"}${summary?.allocatedBudget || 0}`,
      subtitle: "Allocated",
      icon: CircleDollarSign,
      color: "bg-yellow-500",
    },
    {
      title: "Completed Budget",
      value: `${user?.currencySymbol || "R"}${summary?.completedBudget || 0}`,
      subtitle: "Completed",
      icon: Wallet,
      color: "bg-emerald-500",
    },
  ];

  const getDashboardData = async () => {
    try {
      setLoading(true);

      const [
        cards,
        budget,
        jobs,
        progress,
        vendors,
        approvals,
        activities,
      ] = await Promise.all([
        apiService.getDashboardCards(),
        apiService.getBudgetTrend(),
        apiService.getJobStatus(),
        apiService.getProjectProgress(),
        apiService.getTopVendors(),
        apiService.getPendingApprovals(),
        apiService.getRecentActivities(),
      ]);

      setSummary(cards?.data || []);
      setBudgetTrend(budget?.data || []);
      setJobStatus(jobs?.data || []);
      setProjectProgress(progress?.data || []);
      setTopVendors(vendors?.data || []);
      setPendingApprovals(approvals?.data || []);
      setRecentActivities(activities?.data?.slice(0, 5) || []);
    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const getProjectSummery = async () => {
    try {

      const res = await apiService.getProjectDashboard(); // Same API used in Flipware

      setSummery(res?.data || []);
    } catch (error) {
      console.error(error);
    }
  };
  useEffect(() => {
    getDashboardData()
    getProjectSummery()
  }, []);

  const STATUS_COLORS = {
    Pending: "#F59E0B",      // Amber
    Accepted: "#10B981",     // Green
    Rejected: "#EF4444",     // Red
    Assigned: "#3B82F6",     // Blue
    InProgress: "#8B5CF6",   // Purple
    Completed: "#22C55E",    // Emerald
    Cancelled: "#6B7280",    // Gray
    OnHold: "#F97316",       // Orange
    Locked: "#111827",       // Dark
  };

  const jobStatusData = jobStatus?.map((item) => ({
    ...item,
    value: item.count,
    color: STATUS_COLORS[item.status] || "#CBD5E1",
  }));

  const hasBudgetTrend = Array.isArray(budgetTrend) && budgetTrend.length > 0;
  const hasJobStatus = Array.isArray(jobStatus) && jobStatus.length > 0;
  const hasProjectProgress = Array.isArray(projectProgress) && projectProgress.length > 0;
  const hasTopVendors = Array.isArray(topVendors) && topVendors.length > 0;
  const hasPendingApprovals = Array.isArray(pendingApprovals) && pendingApprovals.length > 0;
  const hasRecentActivities = Array.isArray(recentActivities) && recentActivities.length > 0;

  return (
    <div className="dark:bg-slate-900 min-h-screen  space-y-6">

      {/* Header */}
      <div className="  ">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 text-white">
          <h1 className="text-2xl font-bold mb-2">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-blue-100">
            Here's what's happening with your roster system today.
          </p>
        </div>


      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {loading
          ? Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-3.5 sm:p-5 shadow-sm animate-pulse"
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="h-3.5 sm:h-4 w-20 sm:w-24 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-6 sm:h-8 w-14 sm:w-20 rounded bg-gray-300 dark:bg-gray-600 mt-2" />
                    <div className="h-3 w-20 sm:w-28 rounded bg-gray-200 dark:bg-gray-700 mt-1" />
                  </div>
                  <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-gray-200 dark:bg-gray-700 shrink-0" />
                </div>
              </div>
            ))
          : summaryCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-3.5 sm:p-5 shadow-sm"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-300 truncate">
                        {item.title}
                      </p>

                      <h2 className="text-xl sm:text-3xl font-bold text-gray-900 dark:text-white mt-1.5 sm:mt-2 leading-tight">
                        {item.value}
                      </h2>

                      <p className="text-[11px] sm:text-sm text-slate-500 dark:text-gray-400 mt-1 truncate">
                        {item.subtitle}
                      </p>
                    </div>

                    <div
                      className={`${item.color} w-9 h-9 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0`}
                    >
                      <Icon className="w-4 h-4 sm:w-[22px] sm:h-[22px] text-white" />
                    </div>
                  </div>
                </div>
              );
            })}
      </div>

      {/* Charts */}
      {(loading || hasBudgetTrend || hasJobStatus) && (
        <div className="grid lg:grid-cols-3 gap-6">
          {loading ? (
            <>
              <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
                <div className="h-6 w-44 rounded bg-gray-300 dark:bg-gray-600 mb-4" />
                <div className="h-[300px] w-full rounded-xl bg-gray-100 dark:bg-gray-700/40 flex items-end p-4 gap-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-gray-200 dark:bg-gray-600 rounded-t"
                      style={{ height: `${25 + (i % 5) * 15}%` }}
                    />
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
                <div className="h-6 w-36 rounded bg-gray-300 dark:bg-gray-600 mb-4" />
                <div className="h-[200px] flex items-center justify-center">
                  <div className="w-36 h-36 rounded-full border-8 border-gray-200 dark:border-gray-700" />
                </div>
                <div className="space-y-2 mt-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex justify-between">
                      <div className="h-4 w-20 rounded bg-gray-200 dark:bg-gray-700" />
                      <div className="h-4 w-10 rounded bg-gray-200 dark:bg-gray-700" />
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {hasBudgetTrend && (
                <div className={`${hasJobStatus ? "lg:col-span-2" : "lg:col-span-3"} bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5`}>
                  <h3 className="font-semibold text-base sm:text-lg mb-4 text-gray-900 dark:text-white">
                    Budget Utilization
                  </h3>

                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={budgetTrend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />

                      <Area
                        type="monotone"
                        dataKey="budget"
                        name="Budget"
                        stroke="#2563EB"
                        fill="#93C5FD"
                      />

                      <Area
                        type="monotone"
                        dataKey="actual"
                        name="Actual"
                        stroke="#7C3AED"
                        fill="#C4B5FD"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}

              {hasJobStatus && (
                <div className={`${hasBudgetTrend ? "" : "lg:col-span-3"} bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5`}>
                  <h3 className="font-semibold text-base sm:text-lg mb-4 text-gray-900 dark:text-white">
                    Jobs by Status
                  </h3>

                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={jobStatusData}
                        dataKey="value"
                        nameKey="status"
                        innerRadius={50}
                        outerRadius={75}
                      >
                        {jobStatusData?.map((entry, index) => (
                          <Cell
                            key={index}
                            fill={entry.color}
                          />
                        ))}
                      </Pie>
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="space-y-2 mt-2">
                    {jobStatus?.map((item) => (
                      <div
                        key={item.status}
                        className="flex justify-between text-sm text-gray-700 dark:text-gray-200"
                      >
                        <span>{item.status}</span>
                        <span className="font-semibold">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Progress + Vendors */}
      {(loading || hasProjectProgress || hasTopVendors) && (
        <div className="grid lg:grid-cols-3 gap-6">
          {loading ? (
            <>
              <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
                <div className="flex justify-between mb-5">
                  <div className="h-6 w-36 rounded bg-gray-300 dark:bg-gray-600" />
                  <div className="h-4 w-16 rounded bg-gray-200 dark:bg-gray-700" />
                </div>
                <div className="space-y-5">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between">
                        <div className="h-4 w-32 rounded bg-gray-200 dark:bg-gray-700" />
                        <div className="h-4 w-10 rounded bg-gray-200 dark:bg-gray-700" />
                      </div>
                      <div className="h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
                <div className="flex justify-between mb-5">
                  <div className="h-6 w-28 rounded bg-gray-300 dark:bg-gray-600" />
                  <div className="h-4 w-16 rounded bg-gray-200 dark:bg-gray-700" />
                </div>
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0" />
                        <div className="space-y-1.5">
                          <div className="h-4 w-28 rounded bg-gray-200 dark:bg-gray-700" />
                          <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-700" />
                        </div>
                      </div>
                      <div className="h-5 w-8 rounded bg-gray-200 dark:bg-gray-700" />
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {hasProjectProgress && (
                <div className={`${hasTopVendors ? "lg:col-span-2" : "lg:col-span-3"} bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5`}>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white">
                      Project Progress
                    </h3>

                    <button
                      type="button"
                      onClick={() => navigate("/admin/projects")}
                      className="text-blue-600 dark:text-blue-400 text-xs sm:text-sm font-medium hover:underline"
                    >
                      View All
                    </button>
                  </div>

                  {projectProgress?.map((item) => (
                    <div key={item.projectId} className="mb-4 last:mb-0">
                      <div className="flex justify-between text-xs sm:text-sm mb-1.5 gap-2 text-gray-800 dark:text-gray-200">
                        <span className="truncate font-medium">{item.projectName}</span>
                        <span className="shrink-0 font-semibold">{item.progress}%</span>
                      </div>

                      <div className="h-2.5 sm:h-3 bg-slate-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all duration-300"
                          style={{
                            width: `${item.progress}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {hasTopVendors && (
                <div className={`${hasProjectProgress ? "" : "lg:col-span-3"} bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5`}>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white">
                      Top Vendors
                    </h3>

                    <button
                      type="button"
                      onClick={() => navigate("/admin/vendors")}
                      className="text-blue-600 dark:text-blue-400 text-xs sm:text-sm font-medium hover:underline"
                    >
                      View All
                    </button>
                  </div>

                  <div className="divide-y divide-gray-100 dark:divide-gray-700/70">
                    {topVendors.map((vendor: any, idx: number) => {
                      const displayVendorName =
                        vendor?.vendorName ||
                        vendor?.company ||
                        vendor?.name ||
                        [vendor?.firstName, vendor?.lastName].filter(Boolean).join(" ").trim() ||
                        "Vendor";
                      const subLabel = vendor?.category || vendor?.email || vendor?.city || "";
                      const ratingVal = vendor?.rating ?? vendor?.averageRating ?? "";

                      return (
                        <div
                          key={vendor?.id ?? vendor?.vendorId ?? idx}
                          className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-sm">
                              {displayVendorName.charAt(0).toUpperCase()}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                {displayVendorName}
                              </p>

                              {subLabel && (
                                <p className="text-xs text-slate-500 dark:text-gray-400 truncate mt-0.5">
                                  {subLabel}
                                </p>
                              )}
                            </div>
                          </div>

                          {ratingVal !== "" && ratingVal !== null && ratingVal !== undefined && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 shrink-0 tabular-nums">
                              {ratingVal}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Table + Activity */}
      {(loading || hasPendingApprovals || hasRecentActivities) && (
        <div className="grid lg:grid-cols-3 gap-6">
          {loading ? (
            <>
              <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden animate-pulse">
                <div className="p-5 border-b border-gray-200 dark:border-gray-700">
                  <div className="h-6 w-44 rounded bg-gray-300 dark:bg-gray-600" />
                </div>
                <div className="p-5 space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                      <div className="h-4 rounded bg-gray-200 dark:bg-gray-700" />
                      <div className="h-4 rounded bg-gray-200 dark:bg-gray-700" />
                      <div className="h-4 rounded bg-gray-200 dark:bg-gray-700" />
                      <div className="h-4 rounded bg-gray-200 dark:bg-gray-700" />
                      <div className="h-4 rounded bg-gray-200 dark:bg-gray-700" />
                      <div className="h-4 rounded bg-gray-200 dark:bg-gray-700" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 animate-pulse">
                <div className="h-6 w-36 rounded bg-gray-300 dark:bg-gray-600 mb-5" />
                <div className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex gap-3 pb-3 border-b border-gray-100 dark:border-gray-700">
                      <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0" />
                      <div className="flex-1 space-y-2">
                        <div className="flex justify-between">
                          <div className="h-4 w-24 rounded bg-gray-200 dark:bg-gray-700" />
                          <div className="h-3 w-16 rounded bg-gray-200 dark:bg-gray-700" />
                        </div>
                        <div className="h-3 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {hasPendingApprovals && (
                <div className={`${hasRecentActivities ? "lg:col-span-2" : "lg:col-span-3"} bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden`}>
                  <div className="p-4 sm:p-5 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="font-semibold text-base sm:text-lg text-gray-900 dark:text-white">
                      Pending Approvals
                    </h3>
                  </div>

                  <div className="block md:hidden divide-y divide-gray-200 dark:divide-gray-700">
                    {pendingApprovals?.map((row) => (
                      <div key={row.ref} className="p-4 space-y-1.5 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-gray-900 dark:text-white truncate">{row.type} • {row.ref}</span>
                          <span className="font-bold text-blue-600 dark:text-blue-400 shrink-0">{row.amount}</span>
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-300">{row.desc}</p>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                          <span>Priority: {row.priority}</span>
                          <span>Due: {row.due}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-gray-700/60 text-gray-700 dark:text-gray-200">
                        <th className="text-left p-3">Type</th>
                        <th className="text-left p-3">Reference</th>
                        <th className="text-left p-3">Description</th>
                        <th className="text-left p-3">Amount</th>
                        <th className="text-left p-3">Priority</th>
                        <th className="text-left p-3">Due</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-gray-800 dark:text-gray-200">
                      {pendingApprovals?.map((row) => (
                        <tr
                          key={row.ref}
                        >
                          <td className="p-3">{row.type}</td>
                          <td className="p-3">{row.ref}</td>
                          <td className="p-3">{row.desc}</td>
                          <td className="p-3">{row.amount}</td>
                          <td className="p-3">{row.priority}</td>
                          <td className="p-3">{row.due}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                </div>
              )}

              {hasRecentActivities && (
                <div className={`${hasPendingApprovals ? "" : "lg:col-span-3"} bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 sm:p-5`}>
                  <h3 className="font-semibold text-base sm:text-lg mb-4 text-gray-900 dark:text-white">
                    Recent Activity
                  </h3>

                  <div className="space-y-4">
                    {recentActivities?.map((item, index) => {
                      const Icon = activityIcons[item.icon] || FolderKanban;

                      return (
                        <div key={index} className="flex gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center shrink-0">
                            <Icon size={18} className="text-blue-600 dark:text-blue-400" />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                {item.module}
                              </h4>

                              <span className="text-xs text-slate-500 dark:text-gray-400 shrink-0">
                                {new Date(item.activityDate).toLocaleDateString("en-GB", {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                })}
                              </span>
                            </div>

                            <p className="text-sm text-slate-700 dark:text-gray-300 mt-1">
                              {item.description}
                            </p>

                            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-slate-600 dark:text-gray-400">Status:</span>

                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${statusColors[item.activity] || "bg-slate-100 text-slate-700"
                                    }`}
                                >
                                  {item.activity}
                                </span>
                              </div>

                              {item.performedBy?.trim() && (
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-slate-600 dark:text-gray-400">By:</span>
                                  <span className="text-slate-700 dark:text-gray-300">{item.performedBy}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

    </div>
  );
}
