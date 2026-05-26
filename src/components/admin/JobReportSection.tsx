import React, { useEffect, useRef, useState } from "react";
import { FileText, BarChart3, ShieldAlert } from "lucide-react";
import { apiService } from "../../services/api";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import { useAuth } from "../../contexts/AuthContext";

/* ================= COLORS ================= */
const COLORS = [
  "#2563EB", // Blue – Primary
  "#4B5563", // Slate Gray
  "#0EA5A4", // Teal
  "#16A34A", // Green
  "#F59E0B", // Amber
  "#DC2626", // Red
  "#7C3AED", // Violet
  "#0284C7", // Sky Blue
  "#475569", // Blue Gray
];

/* ================= SAFE DATA ================= */
const safeData = (res) => {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (res.isSuccess && Array.isArray(res.data)) return res.data;
  return [];
};

/* ================= KPI CARD ================= */
const Kpi = ({ title, value, loading }) => (
  <div className="bg-gray-50 rounded-xl p-4 text-center">
    {loading ? (
      <div className="space-y-2 animate-pulse">
        <div className="h-3 bg-gray-200 rounded w-3/4 mx-auto"></div>
        <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto"></div>
      </div>
    ) : (
      <>
        <p className="text-xs text-gray-500">{title}</p>
        <p className="text-xl font-bold">{value ?? "0"}</p>
      </>
    )}
  </div>
);

/* ================= BAR SKELETON ================= */
const ChartSkeleton = () => (
  <div className="h-[280px] flex flex-col justify-end px-4">
    <div className="flex items-end gap-3 h-full">
      {[40, 65, 55, 85, 60, 90].map((h, i) => (
        <div
          key={i}
          style={{ height: `${h}%` }}
          className="w-full bg-gray-200 rounded-t animate-pulse"
        />
      ))}
    </div>
    <div className="h-2 bg-gray-200 rounded animate-pulse mt-3" />
  </div>
);

/* ================= PIE / DONUT SKELETON ================= */
const PieSkeleton = () => (
  <div className="h-[280px] flex items-center justify-center">
    <div className="w-40 h-40 rounded-full border-8 border-gray-200 border-t-gray-400 animate-spin" />
  </div>
);

/* ================= CHART BLOCK ================= */
const ChartBlock = ({ title, data = [], type = "bar", loading }) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  /* ===== OBSERVER ONLY FOR REAL CHART ===== */
  useEffect(() => {
    if (loading) return; // ⬅️ IMPORTANT FIX

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.2 },
    );

    if (ref.current) observer.observe(ref.current);
    return () => ref.current && observer.unobserve(ref.current);
  }, [loading]);

  /* ===== CHART RENDER ===== */
  const renderChart = () => {
    if (!isVisible) return null;

    if ((type === "pie" || type === "donut") && data.length === 0) return null;

    if (type === "pie" || type === "donut") {
      return (
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={90}
            innerRadius={type === "donut" ? 45 : 0}
            label
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      );
    }

    // Default: Bar / Histogram
    return (
      <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />

        <XAxis
          dataKey="name"
          interval={0}
          angle={-25}
          textAnchor="end"
          height={60}
          stroke="#F9FAFB"
        />

        <YAxis stroke="#F9FAFB" />

        <Tooltip
          contentStyle={{
            backgroundColor: "#6B7280", // dark bg
            border: "1px solid #374151",
            borderRadius: "8px",
          }}
          labelStyle={{
            color: "#F9FAFB", // 👈 NAME FIX
            fontWeight: 600,
          }}
          itemStyle={{
            color: "#E5E7EB",
          }}
        />

        <Bar dataKey="value" fill="#4F46E5" />
      </BarChart>
    );
  };

  return (
    <div ref={ref} className="border rounded-xl p-4 min-h-[300px] bg-white">
      <h3 className="font-semibold mb-2">{title}</h3>

      {/* ===== SHOW SKELETON ALWAYS WHEN LOADING ===== */}
      {loading ? (
        type === "pie" || type === "donut" ? (
          <PieSkeleton />
        ) : (
          <ChartSkeleton />
        )
      ) : data?.length ? (
        <ResponsiveContainer width="100%" height={280}>
          {renderChart()}
        </ResponsiveContainer>
      ) : (
        <div className="flex justify-center items-center h-[280px] text-gray-400">
          No data available
        </div>
      )}
    </div>
  );
};

/* ================= MAIN COMPONENT ================= */
const ReportSection = () => {
  const [activeMainTab, setActiveMainTab] = useState("job");
  const [activeSubTab, setActiveSubTab] = useState("summary");
  const { user, isLoading } = useAuth();

  const [filters, setFilters] = useState({
    fromDate: new Date(Date.now() - 7 * 86400000).toISOString(),
    toDate: new Date().toISOString(),
  });

  const [kpis, setKpis] = useState(null);
  const [charts, setCharts] = useState([]);
  const [teamDetailData, setTeamDetailData] = useState([]);
  const [loading, setLoading] = useState(false);

  const KPI_KEYS = [
    "totalCost",
    "totalPurchaseCost",
    "avgAssetCost",
    "avgPrice",
    "totalInventoryValue",
    "totalTaxAmount",
    "totalCourierCharge",
  ];

  const toTitleCase = (key) => {
    return (
      key
        // snake_case → space
        .replace(/_/g, " ")
        // camelCase → space
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        // first letter capital
        .replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1))
    );
  };

  const formatTitle = (key) => {
    const title = toTitleCase(key);
    return KPI_KEYS.includes(key) ? `${title} (ZAR)` : title;
  };

  const fetchReportData = async () => {
    // const payload = buildPayload();

    setLoading(true);

    try {
      let kpiRes = null;
      let chartList = [];
      let detailData = [];

      /* ===== JOB REPORTS ===== */
      if (activeMainTab === "job") {
        const payload = {
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        };
        if (activeSubTab === "summary") {
          const [kpisRes, status, priority, category] = await Promise.all([
            apiService.JobDashboardReportKpis(payload),
            apiService.JobDashboardReportStatus(payload),
            apiService.JobDashboardReportpriority(payload),
            apiService.JobDashboardReportCategory(payload),
          ]);

          kpiRes = kpisRes?.data;
          chartList = [
            {
              title: "Job Status",
              data: safeData(status).map((i) => ({
                name: i.status,
                value: i.count,
              })),
              type: "pie",
            },
            {
              title: "Priority Distribution",
              data: safeData(priority).map((i) => ({
                name: i.priority,
                value: i.jobCount,
              })),
              type: "pie",
            },
            {
              title: "Category Distribution",
              data: safeData(category).map((i) => ({
                name: i.category,
                value: i.jobCount,
              })),
              type: "pie",
            },
          ];
        } else if (activeSubTab === "performance") {
          const [
            client,
            vendor,
            prioritySla,
            categoryCost,
            categoryHours,
            customer,
          ] = await Promise.all([
            apiService.JobPerformanceReportClient(payload),
            apiService.JobPerformanceReportVendors(payload),
            apiService.JobPerformanceReportPrioritySla(payload),
            apiService.JobPerformanceReportcategoryCost(payload),
            apiService.JobPerformanceReportcategoryHours(payload),
            apiService.JobPerformanceReportCustomers(payload),
          ]);

          chartList = [
            {
              title: "Client",
              data: safeData(client).map((i) => ({
                name: i.clientName,
                value: i.totalJobs,
              })),
              type: "bar",
            },
            {
              title: "Vendor",
              data: safeData(vendor).map((i) => ({
                name: i.vendorName,
                value: i.assignedJobs,
              })),
              type: "bar",
            },
            {
              title: "Priority SLA",
              data: safeData(prioritySla).map((i) => ({
                name: i.priority,
                value: i.avgCompletionDays,
              })),
              type: "bar",
            },
            {
              title: "Category Cost",
              data: safeData(categoryCost).map((i) => ({
                name: i.category,
                value: i.totalCost,
              })),
              type: "bar",
            },
            {
              title: "Category Hours",
              data: safeData(categoryHours).map((i) => ({
                name: i.category,
                value: i.actualHours,
              })),
              type: "bar",
            },
            {
              title: "Customer",
              data: safeData(customer).map((i) => ({
                name: i.customerName,
                value: i.totalJobs,
              })),
              type: "bar",
            },
          ];
        } else if (activeSubTab === "risk") {
          const [overdue, priority, location] = await Promise.all([
            apiService.JobRiskReportOverdue(payload),
            apiService.JobRiskReportPriority(payload),
            apiService.JobRiskReportLocation(payload),
          ]);

          const normalizeOverdue = safeData(overdue).map((i) => ({
            name: i.title ?? "Overdue",
            value: i.daysOverdue ?? 0,
          }));
          const normalizePriority = safeData(priority).map((i) => ({
            name: i.priority,
            value: i.overdueJobs,
          }));
          const normalizeLocation = safeData(location).map((i) => ({
            name: i.location,
            value: i.jobCount,
          }));

          if (normalizeOverdue.length)
            chartList.push({
              title: "Overdue Jobs",
              data: normalizeOverdue,
              type: "pie",
            });
          if (normalizePriority.length)
            chartList.push({
              title: "Priority Risk",
              data: normalizePriority,
              type: "bar",
            });
          if (normalizeLocation.length)
            chartList.push({
              title: "Location Risk",
              data: normalizeLocation,
              type: "bar",
            });
        }
      }

      /* ===== TEAM REPORTS ===== */
      if (activeMainTab === "team") {
        const payload = {
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        };
        if (activeSubTab === "summary") {
          const [health, statusChart, specialization] = await Promise.all([
            apiService.JobTeamOverviewHelthReporth(payload),
            apiService.JobTeamOverviewChartReporth(payload),
            apiService.JobTeamOverviewspecializationChartReporth(payload),
          ]);

          kpiRes = health?.data;
          chartList = [
            {
              title: "Team Status",
              data: safeData(statusChart).map((i) => ({
                name: i.status,
                value: i.count,
              })),
              type: "pie",
            },
            {
              title: "Team Specialization",
              data: safeData(specialization).map((i) => ({
                name: i.specialization,
                value: i.count,
              })),
              type: "bar",
            },
          ];
        } else if (activeSubTab === "performance") {
          const [capacity, location] = await Promise.all([
            apiService.JobTeamOverviewPerfromanceCapacityChartReporth(payload),
            apiService.JobTeamOprationLocationchartReporth(payload),
          ]);

          chartList = [
            {
              title: "Capacity Performance",
              data: safeData(capacity).map((i) => ({
                name: i.teamName,
                value: i.capacity,
              })),
              type: "bar",
            },
            {
              title: "Operation Locations",
              data: safeData(location).map((i) => ({
                name: i.location,
                value: i.jobCount,
              })),
              type: "bar",
            },
          ];
        } else if (activeSubTab === "details") {
          const detailRes = await apiService.JobTeamDetailReporth(payload);
          detailData = safeData(detailRes);
        }
      }


      setKpis(kpiRes);
      setCharts(chartList);
      setTeamDetailData(detailData);
    } catch (e) {
      console.error("Report Error", e);
    } finally {
      setLoading(false);
    }
  };

  /* ================= MAIN TABS ================= */
  const mainTabs = [
    { id: "job", name: "Job Report", icon: FileText },
    // { id: "team", name: "Team Report", icon: BarChart3 },
    // { id: "vendor", name: "Vendor Report", icon: ShieldAlert },
    // { id: "assets", name: "Assets Report", icon: BarChart3 },
    // { id: "branch", name: "Branch Report", icon: FileText },
    // { id: "product", name: "Product Report", icon: ShieldAlert },
  ];

  /* ================= SUB TABS ================= */
  const subTabs =
    activeMainTab === "assets"
      ? [
          { id: "summary", label: "Summary", icon: FileText },
          { id: "distribution", label: "Distribution", icon: BarChart3 },
          { id: "aging", label: "Aging", icon: ShieldAlert },
        ]
      : activeMainTab === "branch"
        ? [
            { id: "summary", label: "Summary", icon: FileText },
            { id: "performance", label: "Performance", icon: BarChart3 },
            { id: "details", label: "Details", icon: ShieldAlert },
          ]
        : activeMainTab === "product"
          ? [
              { id: "summary", label: "Summary", icon: FileText },
              { id: "stock", label: "Stock", icon: BarChart3 },
              { id: "pricing", label: "Pricing", icon: ShieldAlert },
            ]
          : activeMainTab === "vendor"
            ? [
                { id: "summary", label: "Summary", icon: FileText },
                { id: "performance", label: "Performance", icon: BarChart3 },
                { id: "compliance", label: "Compliance", icon: ShieldAlert },
              ]
            : activeMainTab === "team"
              ? [
                  { id: "summary", label: "Summary", icon: FileText },
                  { id: "performance", label: "Performance", icon: BarChart3 },
                  { id: "details", label: "Details", icon: ShieldAlert },
                ]
              : [
                  { id: "summary", label: "Summary", icon: FileText },
                  { id: "performance", label: "Performance", icon: BarChart3 },
                  { id: "risk", label: "Risk", icon: ShieldAlert },
                ];

  useEffect(() => {
    fetchReportData();
  }, [activeMainTab, activeSubTab, filters]);

  const KPI_KEYS1 = {
    totalCost: "Total Cost",
    totalPurchaseCost: "Total Purchase Cost",
    avgAssetCost: "Avg Asset Cost",
    avgPrice: "Avg Price",
    totalInventoryValue: "Total Inventory Value",
    totalTaxAmount: "Total Tax Amount",
    totalCourierCharge: "Total Courier Charge",
  };

 const formatValue = (key, value) => {
  if (KPI_KEYS1[key] && value !== 0) {
    const formattedZAR = `${value}`;
    const convertedValue = (value * user?.currentConversionRate).toFixed(2);
    return `${formattedZAR} (${convertedValue} ${user?.MainCurrencySymbol})`;
  }
  return value;
};

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Report Management
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            View, analyze, and generate comprehensive reports across all
            modules.
          </p>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
        {/* ================= MAIN TABS ================= */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              {mainTabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    disabled={loading}
                    onClick={() => {
                      if (loading) return;
                      setActiveMainTab(tab.id);
                      setActiveSubTab("summary");
                    }}
                    className={`py-4 px-1 border-b-2 text-sm flex items-center transition
    ${
      activeMainTab === tab.id
        ? "border-blue-500 text-blue-600 font-semibold"
        : "border-transparent text-gray-700 hover:text-gray-900 hover:border-gray-300"
    }
    ${loading ? "opacity-50 cursor-not-allowed" : ""}
  `}
                  >
                    <Icon className="w-4 h-4 mr-2" />
                    {tab.name}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* ================= SUB TABS ================= */}
        <div className="bg-gray-50 rounded-xl p-2 flex gap-2 mb-6">
          {subTabs.map((tab) => (
            <button
              key={tab.id}
              disabled={loading}
              onClick={() => {
                if (loading) return;
                setActiveSubTab(tab.id);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg
    ${
      activeSubTab === tab.id
        ? "bg-white text-blue-600 shadow"
        : "text-gray-500"
    }
    ${loading ? "opacity-50 cursor-not-allowed" : ""}
  `}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ================= KPI CARDS ================= */}
        {activeSubTab === "summary" && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6 pl-4 pr-4">
            {(loading
              ? Array.from({ length: 5 })
              : Object.keys(kpis || {})
            ).map((key, i) => (
              <Kpi
                key={i}
                title={loading ? "" : formatTitle(key)}
                value={loading ? "" : formatValue(key, kpis?.[key])}
                loading={loading}
              />
            ))}
          </div>
        )}

        {/* ================= CHARTS ================= */}
        {activeSubTab !== "details" && (
          <div className="grid md:grid-cols-3 gap-6 p-4">
            {(loading ? Array.from({ length: 4 }) : charts).map((c, i) => (
              <ChartBlock
                key={i}
                title={loading ? "Loading" : c?.title}
                type={c?.type || "bar"}
                data={c?.data || []}
                loading={loading}
              />
            ))}

            {!loading && charts?.length === 0 && (
              <div className="col-span-3 text-center text-gray-500">
                No charts data found
              </div>
            )}
          </div>
        )}

        {/* ================= TEAM DETAILS TABLE ================= */}
        {activeMainTab === "team" &&
          activeSubTab === "details" &&
          teamDetailData.length > 0 && (
            <div className="grid md:grid-cols-3 gap-6 p-4">
              {loading &&
                Array.from({ length: 3 }).map((_, i) => (
                  <ChartBlock
                    key={`skeleton-${i}`}
                    loading
                    type="bar"
                    title="Loading"
                  />
                ))}

              {!loading &&
                charts?.map((c, i) => (
                  <ChartBlock
                    key={`${activeMainTab}-${activeSubTab}-${c.title}`}
                    title={c.title}
                    type={c.type}
                    data={c.data}
                    loading={false}
                  />
                ))}

              {!loading && charts?.length === 0 && (
                <div className="col-span-3 text-center text-gray-500">
                  No charts data found
                </div>
              )}
            </div>
          )}
      </div>
    </div>
  );
};

export default ReportSection;
