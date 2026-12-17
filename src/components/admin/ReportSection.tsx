import { useEffect, useRef, useState } from "react";
import { FileText, BarChart3, ShieldAlert, ProjectorIcon, TrendingUp, Calendar, FolderKanban, CalendarClock, Users, BarChart2Icon, Clock1 } from "lucide-react";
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
import Highcharts from "highcharts/highcharts-gantt";
import HighchartsReact from "highcharts-react-official";
import {
  Download,
  FileSpreadsheet,
  Table2,
  Loader2,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Search,
  RefreshCw,
  FileDown,
} from "lucide-react";
import { showSuccess, showError } from "../../services/toast";
import { exportToExcel, exportToPdf, triggerDownload } from "../../services/exportUtils";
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

const prepareWaterfallData = (data = []) => {
  let runningTotal = 0;

  return data.map((item, index) => {
    const value = Number(item.value) || 0;
    const isTotal = item.isTotal || item.type === "total";

    if (isTotal) {
      return {
        ...item,
        base: 0,
        displayValue: runningTotal,
        actualValue: runningTotal,
        type: "total",
      };
    }

    const previousTotal = runningTotal;
    runningTotal += value;

    return {
      ...item,
      base: value >= 0 ? previousTotal : runningTotal,
      displayValue: Math.abs(value),
      actualValue: value,
      type: value >= 0 ? "increase" : "decrease",
    };
  });
};

import { DatabaseZap } from "lucide-react";

/* ================= KPI CARD ================= */
const Kpi = ({ title, value, loading }) => {
  if (loading) {
    return (
      <div className="bg-white border rounded-xl p-4 shadow-sm">
        <div className="animate-pulse">
          <div className="h-3 w-20 mx-auto bg-gray-200 rounded mb-3"></div>
          <div className="h-8 w-16 mx-auto bg-gray-300 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border rounded-xl p-4 shadow-sm text-center hover:shadow-md transition">
      <p className="text-xs text-gray-500 truncate">
        {title || "--"}
      </p>

      <p className="text-2xl font-bold text-gray-800 mt-2">
        {value ?? 0}
      </p>
    </div>
  );
};

/* ================= BAR / LINE / AREA SKELETON ================= */
const ChartSkeleton = () => (
  <div className="h-[280px] flex flex-col justify-between animate-pulse">
    <div className="flex items-end gap-3 h-full px-4">
      {[35, 60, 45, 80, 55, 95].map((height, index) => (
        <div
          key={index}
          style={{ height: `${height}%` }}
          className="flex-1 bg-gray-200 rounded-t-lg"
        />
      ))}
    </div>

    <div className="mt-4 space-y-2 px-2">
      <div className="h-2 bg-gray-200 rounded"></div>
      <div className="h-2 w-3/4 bg-gray-200 rounded"></div>
    </div>
  </div>
);

/* ================= PIE / DONUT SKELETON ================= */
const PieSkeleton = () => (
  <div className="h-[280px] flex items-center justify-center animate-pulse">
    <div className="relative">
      <div className="w-40 h-40 rounded-full border-[18px] border-gray-200"></div>

      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-white"></div>
      </div>
    </div>
  </div>
);

/* ================= EMPTY STATE ================= */
const EmptyState = ({ message = "No data available" }) => (
  <div className="h-[280px] flex flex-col items-center justify-center text-gray-500">
    <DatabaseZap
      size={48}
      className="text-gray-300 mb-3"
    />

    <h4 className="font-medium">
      {message}
    </h4>

    <p className="text-sm text-gray-400 mt-1">
      Data will appear here once available.
    </p>
  </div>
);
/* ================= CHART BLOCK ================= */
const ChartBlock = ({ title, data = [], type = "bar", loading }) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  /* ================= OBSERVER ================= */
  useEffect(() => {
    if (loading) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.2 }
    );

    const currentRef = ref.current;

    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [loading]);

  /* ================= TOOLTIP STYLE ================= */
  const tooltipStyle = {
    backgroundColor: "#6B7280",
    border: "1px solid #374151",
    borderRadius: 8,
  };

  /* ================= COMMON COMPONENTS ================= */
  const CommonTooltip = () => (
    <Tooltip
      contentStyle={tooltipStyle}
      labelStyle={{
        color: "#fff",
        fontWeight: 600,
      }}
      itemStyle={{
        color: "#E5E7EB",
      }}
    />
  );

  /* ================= RENDER RECHART ================= */
  const renderChart = () => {
    if (!isVisible) return null;

    switch (type) {
      /* ================= BAR CHART ================= */
      case "bar":
        return (
          <BarChart
            data={data}
            margin={{
              top: 5,
              right: 20,
              left: 0,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E5E7EB"
            />

            <XAxis
              dataKey="name"
              interval={0}
              angle={-25}
              textAnchor="end"
              height={60}
              stroke="#6B7280"
            />

            <YAxis stroke="#6B7280" />

            <CommonTooltip />

            <Bar
              dataKey="value"
              fill="#4F46E5"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        );

      /* ================= HORIZONTAL BAR ================= */
      case "horizontalBar":
        return (
          <BarChart
            layout="vertical"
            data={data}
            margin={{
              top: 5,
              right: 30,
              left: 30,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E5E7EB"
            />

            <XAxis
              type="number"
              stroke="#6B7280"
            />

            <YAxis
              type="category"
              dataKey="name"
              width={120}
              stroke="#6B7280"
            />

            <CommonTooltip />

            <Bar
              dataKey="value"
              fill="#4F46E5"
              radius={[0, 6, 6, 0]}
            />
          </BarChart>
        );
      case "waterfall": {
        const waterfallData = prepareWaterfallData(data);

        return (
          <BarChart
            data={waterfallData}
            margin={{
              top: 10,
              right: 20,
              left: 20,
              bottom: 20,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E5E7EB"
            />

            <XAxis
              dataKey="name"
              interval={0}
              angle={-25}
              textAnchor="end"
              height={70}
              stroke="#6B7280"
            />

            <YAxis
              stroke="#6B7280"
              tickFormatter={(value) =>
                new Intl.NumberFormat("en-IN", {
                  notation: "compact",
                }).format(value)
              }
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#6B7280",
                border: "1px solid #374151",
                borderRadius: 8,
              }}
              labelStyle={{
                color: "#fff",
                fontWeight: 600,
              }}
              formatter={(value, name, props) => {
                if (name === "base") return null;

                const actualValue = props?.payload?.actualValue;

                return [
                  new Intl.NumberFormat("en-IN").format(actualValue),
                  "Value",
                ];
              }}
            />

            {/* Invisible base bar */}
            <Bar
              dataKey="base"
              stackId="waterfall"
              fill="transparent"
            />

            {/* Visible waterfall bar */}
            <Bar
              dataKey="displayValue"
              stackId="waterfall"
              radius={[5, 5, 0, 0]}
            >
              {waterfallData.map((item, index) => (
                <Cell
                  key={`waterfall-${index}`}
                  fill={
                    item.type === "increase"
                      ? "#22C55E"
                      : item.type === "decrease"
                        ? "#EF4444"
                        : "#4F46E5"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        )
      }
      /* ================= LINE CHART ================= */
      case "line":
        return (
          <LineChart
            data={data}
            margin={{
              top: 5,
              right: 20,
              left: 0,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E5E7EB"
            />

            <XAxis
              dataKey="name"
              stroke="#6B7280"
            />

            <YAxis stroke="#6B7280" />

            <CommonTooltip />

            <Line
              type="monotone"
              dataKey="value"
              stroke="#4F46E5"
              strokeWidth={3}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        );

      /* ================= AREA CHART ================= */
      case "area":
        return (
          <AreaChart
            data={data}
            margin={{
              top: 5,
              right: 20,
              left: 0,
              bottom: 5,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#E5E7EB"
            />

            <XAxis
              dataKey="name"
              stroke="#6B7280"
            />

            <YAxis stroke="#6B7280" />

            <CommonTooltip />

            <Area
              type="monotone"
              dataKey="value"
              stroke="#4F46E5"
              fill="#C7D2FE"
            />
          </AreaChart>
        );

      /* ================= PIE CHART ================= */
      case "pie":
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              label
            >
              {data.map((_, index) => (
                <Cell
                  key={`pie-cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <CommonTooltip />
          </PieChart>
        );

      /* ================= DONUT CHART ================= */
      case "donut":
        return (
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              innerRadius={50}
              paddingAngle={2}
              label
            >
              {data.map((_, index) => (
                <Cell
                  key={`donut-cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <CommonTooltip />
          </PieChart>
        );

      /* ================= DEFAULT ================= */
      default:
        if (!Array.isArray(data) || data.length === 0) {
          return null;
        }


        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />

            <XAxis dataKey="name" />

            <YAxis />

            <CommonTooltip />

            <Bar
              dataKey="value"
              fill="#4F46E5"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        );
    }
  };

  /* ================= HIGHCHARTS GANTT ================= */
  const ganttOptions = {
    chart: {
      height: 280,
    },

    title: {
      text: null,
    },

    credits: {
      enabled: false,
    },

    navigator: {
      enabled: true,
    },

    scrollbar: {
      enabled: true,
    },

    rangeSelector: {
      enabled: true,
      selected: 0,
    },

    xAxis: {
      currentDateIndicator: true,
    },

    series: [
      {
        name: title,
        data,
      },
    ],
  };

  /* ================= SKELETON ================= */
  const renderSkeleton = () => {
    if (type === "pie" || type === "donut") {
      return <PieSkeleton />;
    }

    return <ChartSkeleton />;
  };

  /* ================= RETURN ================= */
  return (
    <div
      ref={ref}
      className="border rounded-xl p-4 min-h-[320px] bg-white shadow-sm"
    >
      <h3 className="font-semibold text-gray-800 mb-4">
        {title}
      </h3>

      {loading ? (
        renderSkeleton()
      ) : !data?.length ? (
        <div className="flex items-center justify-center h-[280px] text-gray-400">
          No data available
        </div>
      ) : type === "gantt" ? (
        isVisible && (
          <HighchartsReact
            highcharts={Highcharts}
            constructorType="ganttChart"
            options={ganttOptions}
          />
        )
      ) : (
        <ResponsiveContainer
          width="100%"
          height={280}
        >
          {renderChart()}
        </ResponsiveContainer>
      )}
    </div>
  );
};

/* ================= MAIN COMPONENT ================= */
const ReportSection = () => {
  const [activeMainTab, setActiveMainTab] = useState("job");
  const [activeSubTab, setActiveSubTab] = useState("summary-report");
  const { user } = useAuth();

  const localCurrencySymbol = user?.currencySymbol || "₹";
  const zarCurrencySymbol = "R";
  const conversionRate = Number(user?.currentConversionRate) || 1;

  // ➕ CR-002: Job Summary  & Export States
  const [reportPeriods, setReportPeriods] = useState<{ id: number; name: string }[]>([]);
  const [jobReportPeriod, setJobReportPeriod] = useState<number | string>(3); // 1: Daily, 2: Weekly, 3: Last 14 Days, 4: Custom
  const [jobReportDate, setJobReportDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [jobReportStartDate, setJobReportStartDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 13);
    return d.toISOString().split("T")[0];
  });
  const [jobReportEndDate, setJobReportEndDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [jobReportStatus, setJobReportStatus] = useState<string>("all");
  const [jobReportPriority, setJobReportPriority] = useState<string>("all");
  const [jobReportSearch, setJobReportSearch] = useState<string>("");
  const [jobSummaryMetrics, setJobSummaryMetrics] = useState<any>({
    totalJobs: 0,
    pendingJobs: 0,
    inProgressJobs: 0,
    completedJobs: 0,
    cancelledJobs: 0,
    totalEstimatedCost: 0,
    totalActualCost: 0,
  });
  const [jobReportRecords, setJobReportRecords] = useState<any[]>([]);
  const [jobReportTotalCount, setJobReportTotalCount] = useState<number>(0);
  const [jobReportPage, setJobReportPage] = useState<number>(1);
  const [jobReportPageSize, setJobReportPageSize] = useState<number>(10);
  const [loadingJobReport, setLoadingJobReport] = useState<boolean>(false);
  const [jobExportLoading, setJobExportLoading] = useState<"pdf" | "excel" | null>(null);

  const [isExportOpen, setIsExportOpen] = useState(false);
  const [reportType, setReportType] = useState<any>("");
  const [title, setTitle] = useState("");
  const [reportTypeData, setReportTypes] = useState<any>("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [descending, setDescending] = useState(false);
  const [exportType, setExportType] = useState<"pdf" | "excel" | "csv">("pdf");
  const [loadingExport, setLoadingExport] = useState(false);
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

  const loadReportTypes = async () => {
    try {
      const response = await apiService.getReportTypes();
      console.log(response);
      setReportTypes(response);
    } catch (error) {
      console.error(error);
    }
  };


  const downloadFile = async (blob: Blob, fileName: string) => {
    await triggerDownload(blob, fileName);
  };

  // Load Job Report Periods from API
  useEffect(() => {
    const fetchReportPeriods = async () => {
      try {
        const res = await apiService.getJobReportPeriods();
        const data = Array.isArray(res) ? res : (Array.isArray(res?.data) ? res.data : []);
        if (data.length > 0) {
          setReportPeriods(data);
        }
      } catch (err) {
        console.error("Failed to fetch job report periods:", err);
      }
    };
    fetchReportPeriods();
  }, []);

  /* ================= 📊 CR-002: JOB SUMMARY REPORT HELPERS ================= */
  const getJobReportDateRange = (period: number | string) => {
    const today = new Date();
    const fmt = (d: Date) => d.toISOString().split("T")[0];
    const num = Number(period);
    if (num === 1) {
      const d = jobReportDate || fmt(today);
      return { startDate: d, endDate: d };
    }
    if (num === 2) {
      const now = new Date();
      const day = now.getDay();
      const diffToMon = now.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(now.setDate(diffToMon));
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      return { startDate: fmt(monday), endDate: fmt(sunday) };
    }
    if (num === 3) {
      const past = new Date();
      past.setDate(today.getDate() - 13);
      return { startDate: fmt(past), endDate: fmt(today) };
    }
    if (num === 4) {
      return { startDate: jobReportStartDate, endDate: jobReportEndDate };
    }
    return { startDate: "", endDate: "" };
  };

  const getJobStatusBadge = (status: any) => {
    const s = String(status || "").toLowerCase();
    if (s.includes("complete") || status === 5) {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300">
          Completed
        </span>
      );
    }
    if (s.includes("progress") || status === 3 || status === 4) {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300">
          In Progress
        </span>
      );
    }
    if (s.includes("cancel") || status === 6) {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300">
          Cancelled
        </span>
      );
    }
    if (s.includes("reject")) {
      return (
        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300">
          Rejected
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
        {status || "Pending"}
      </span>
    );
  };

  const getPriorityBadge = (priority: any) => {
    const p = String(priority || "").toLowerCase();
    if (p.includes("high") || p.includes("urgent") || priority === 3 || priority === 4) {
      return (
        <span className="px-2 py-0.5 text-xs font-semibold rounded bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300">
          High
        </span>
      );
    }
    if (p.includes("med") || priority === 2) {
      return (
        <span className="px-2 py-0.5 text-xs font-semibold rounded bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
          Medium
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 text-xs font-semibold rounded bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300">
        Low
      </span>
    );
  };

  const fetchJobSummaryReport = async () => {
    try {
      setLoadingJobReport(true);
      const numPeriod = Number(jobReportPeriod);
      const hasPeriod = jobReportPeriod !== "all" && jobReportPeriod !== "" && !isNaN(numPeriod) && numPeriod > 0;
      const { startDate, endDate } = hasPeriod ? getJobReportDateRange(numPeriod) : { startDate: "", endDate: "" };

      const params: any = {
        PageNumber: jobReportPage,
        PageSize: jobReportPageSize,
      };
      if (hasPeriod) {
        params.Period = numPeriod;
        if (numPeriod === 1 && jobReportDate) params.Date = jobReportDate;
        if (startDate) params.StartDate = startDate;
        if (endDate) params.EndDate = endDate;
      }
      if (jobReportStatus && jobReportStatus !== "all") params.Status = jobReportStatus;
      if (jobReportPriority && jobReportPriority !== "all") params.Priority = jobReportPriority;
      if (jobReportSearch?.trim()) params.Search = jobReportSearch.trim();

      let summaryData: any = null;
      let jobList: any[] = [];
      let total = 0;

      try {
        const res = await apiService.getJobSummary(params);
        const d = res?.data || res;
        if (d) {
          summaryData = d;
          if (Array.isArray(d.items)) {
            jobList = d.items;
            total = d.totalCount || d.items.length;
          }
        }
      } catch (err) {
        console.warn("getJobSummary API call fallback to getJobs...", err);
      }

      if (!jobList || jobList.length === 0) {
        try {
          const listParams: any = {
            PageNumber: jobReportPage,
            PageSize: jobReportPageSize,
          };
          if (hasPeriod) {
            listParams.Period = numPeriod;
            if (numPeriod === 1 && jobReportDate) listParams.Date = jobReportDate;
            if (startDate) listParams.StartDate = startDate;
            if (endDate) listParams.EndDate = endDate;
          }
          if (jobReportStatus && jobReportStatus !== "all") listParams.Status = jobReportStatus;
          if (jobReportPriority && jobReportPriority !== "all") listParams.Priority = jobReportPriority;
          if (jobReportSearch?.trim()) listParams.Search = jobReportSearch.trim();

          const jobRes = await apiService.getJobs(listParams);
          const rawItems = jobRes?.data?.items || (Array.isArray(jobRes?.data) ? jobRes.data : []);
          jobList = rawItems;
          total = jobRes?.data?.totalCount || rawItems.length;
        } catch (e) {
          console.error("Failed to fetch jobs list fallback:", e);
        }
      }

      if (summaryData && (summaryData.totalJobs !== undefined || summaryData.totalCount !== undefined)) {
        setJobSummaryMetrics({
          totalJobs: Number(summaryData.totalJobs ?? summaryData.totalCount ?? 0),
          pendingJobs: Number(summaryData.pendingJobs ?? summaryData.pendingCount ?? 0),
          inProgressJobs: Number(summaryData.inProgressJobs ?? summaryData.inProgressCount ?? 0),
          completedJobs: Number(summaryData.completedJobs ?? summaryData.completedCount ?? 0),
          cancelledJobs: Number(summaryData.cancelledJobs ?? summaryData.cancelledCount ?? 0),
          totalEstimatedCost: Number(summaryData.totalEstimatedCost ?? summaryData.estimatedCost ?? 0),
          totalActualCost: Number(summaryData.totalActualCost ?? summaryData.actualCost ?? 0),
        });
      } else {
        const pending = jobList.filter((j) => String(j.status || j.jobStatus).toLowerCase().includes("pend") || j.status === 1 || j.status === 2).length;
        const inProgress = jobList.filter((j) => String(j.status || j.jobStatus).toLowerCase().includes("progress") || j.status === 3 || j.status === 4).length;
        const completed = jobList.filter((j) => String(j.status || j.jobStatus).toLowerCase().includes("complete") || j.status === 5).length;
        const cancelled = jobList.filter((j) => String(j.status || j.jobStatus).toLowerCase().includes("cancel") || j.status === 6).length;
        const estCost = jobList.reduce((acc, j) => acc + (Number(j.cost || j.estimatedCost || 0)), 0);
        const actCost = jobList.reduce((acc, j) => acc + (Number(j.actualCost || 0)), 0);

        setJobSummaryMetrics({
          totalJobs: total || jobList.length,
          pendingJobs: pending,
          inProgressJobs: inProgress,
          completedJobs: completed,
          cancelledJobs: cancelled,
          totalEstimatedCost: estCost,
          totalActualCost: actCost,
        });
      }

      setJobReportRecords(jobList);
      setJobReportTotalCount(total || jobList.length);
    } catch (error) {
      console.error("Error loading job summary report:", error);
    } finally {
      setLoadingJobReport(false);
    }
  };

  const handleExportJobSummary = async (format: "pdf" | "excel") => {
    try {
      setJobExportLoading(format);
      const numPeriod = Number(jobReportPeriod);
      const hasPeriod = jobReportPeriod !== "all" && jobReportPeriod !== "" && !isNaN(numPeriod) && numPeriod > 0;
      const { startDate, endDate } = hasPeriod ? getJobReportDateRange(numPeriod) : { startDate: "", endDate: "" };

      const sDate = startDate || new Date().toISOString().split("T")[0];
      const eDate = endDate || new Date().toISOString().split("T")[0];
      const fileName = `Flipware_Job_Summary_${sDate}_to_${eDate}.${format === "excel" ? "xlsx" : "pdf"}`;

      const params: any = {};
      if (hasPeriod) {
        params.Period = numPeriod;
        if (numPeriod === 1 && jobReportDate) params.Date = jobReportDate;
        if (startDate) params.StartDate = startDate;
        if (endDate) params.EndDate = endDate;
      }
      if (jobReportStatus && jobReportStatus !== "all") params.Status = jobReportStatus;
      if (jobReportPriority && jobReportPriority !== "all") params.Priority = jobReportPriority;
      if (jobReportSearch?.trim()) params.Search = jobReportSearch.trim();

      // Try server-side export API first
      try {
        const blob = await apiService.exportJobSummaryReport(format, params);
        if (blob && blob.size > 0) {
          await triggerDownload(blob, fileName);
          showSuccess(`Job Summary ${format.toUpperCase()} downloaded successfully.`);
          return;
        }
      } catch (apiErr) {
        console.warn("Server export API failed, using client generator fallback...", apiErr);
      }

      if (!jobReportRecords || jobReportRecords.length === 0) {
        showError("No job records available to export for the selected period.");
        return;
      }

      const rowsToExport = jobReportRecords.map((j) => {
        const estCostNum = Number(j.cost || j.estimatedCost || 0);
        const actCostNum = Number(j.actualCost || 0);
        const zarEst = conversionRate > 0 ? (estCostNum / conversionRate).toFixed(2) : estCostNum.toFixed(2);
        const zarAct = conversionRate > 0 ? (actCostNum / conversionRate).toFixed(2) : actCostNum.toFixed(2);

        return {
          "Job Number": j.jobNumber || `#${j.id || ""}`,
          "Job Name": j.jobName || j.title || "-",
          "Client Name": j.clientName || "-",
          "Category": j.categoryName || "-",
          "Priority": j.priorityName || (j.priority === 3 ? "High" : j.priority === 2 ? "Medium" : "Low"),
          "Status": j.statusName || j.jobStatus || "-",
          "Due Date": j.dueDate ? new Date(j.dueDate).toLocaleDateString("en-GB") : "-",
          "Vendor": j.vendorName || j.assignedVendorName || "-",
          "Est. Hours": j.estimatedHours ? `${j.estimatedHours} hrs` : "-",
          [`Estimated Cost (${localCurrencySymbol})`]: estCostNum > 0 ? `${localCurrencySymbol} ${estCostNum.toLocaleString()}` : "-",
          "Estimated Cost (ZAR)": estCostNum > 0 ? `R ${zarEst}` : "-",
          [`Actual Cost (${localCurrencySymbol})`]: actCostNum > 0 ? `${localCurrencySymbol} ${actCostNum.toLocaleString()}` : "-",
          "Actual Cost (ZAR)": actCostNum > 0 ? `R ${zarAct}` : "-",
        };
      });

      if (format === "excel") {
        await exportToExcel(rowsToExport, fileName.replace(".xlsx", ""));
      } else {
        await exportToPdf(rowsToExport, fileName.replace(".pdf", ""), "Flipware Job Summary");
      }
      showSuccess(`Job Summary ${format.toUpperCase()} report generated.`);
    } catch (err) {
      console.error("Export error:", err);
      showError("Failed to export report.");
    } finally {
      setJobExportLoading(null);
    }
  };

  const handleExport = async (format: "pdf" | "excel" | "csv") => {

    if (!reportType) {
      showError("Please select a Report Type.");
      return;
    }

    if (!format) {
      showError("Please select an Export Type.");
      return;
    }

    try {
      setLoadingExport(true);
      const payload = {
        ...(reportType && { ReportType: reportType }),
        ...(title && { Title: title }),
        ...(fromDate && { FromDate: fromDate }),
        ...(toDate && { ToDate: toDate }),
        ...(sortBy && { SortBy: sortBy }),
        ...(descending && { Descending: true }),
      };

      let response;

      switch (format) {
        case "excel":
          {
            const blob = await apiService.exportReportExcel(payload);

            await downloadFile(blob, `Project Report.xlsx`);
            break;
          }

        case "pdf":
          {
            const blob = await apiService.exportReportPdf(payload);
            await downloadFile(blob, `Project Report.pdf`);
            break;
          }

        case "csv":
          const blob = await apiService.exportReportCsv(payload);


          await downloadFile(blob, `Project Report.csv`);

          break;
      }

      setIsExportOpen(false);
      setReportType('')
      setTitle('')
      setFromDate('')
      setToDate('')
    } catch (error: any) {
      console.error("Export Error:", error);
      showError(error?.message || "Failed to export report.");
    } finally {
      setLoadingExport(false);
    }
  };

  const toTitleCase = (key) => {
    if (!key || typeof key !== "string") return "";
    return (
      key
        // snake_case → space
        .replace(/_/g, " ")
        // camelCase → space
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        // first letter capital
        .replace(/\w\S*/g, (txt) => (txt ? txt.charAt(0).toUpperCase() + txt.slice(1) : ""))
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

      /* ===== VENDOR REPORTS ===== */
      if (activeMainTab === "vendor") {
        if (activeSubTab === "summary") {
          const payload = {
            fromDate: filters.fromDate,
            toDate: filters.toDate,
          };
          const [kpisRes, statusChart, typeChart] = await Promise.all([
            apiService.JobVendorDashboardKPisReporth(payload),
            apiService.JobVendorDashboardStatusChartReporth(payload),
            apiService.JobVendorDashboardTypechartReporth(payload),
          ]);

          kpiRes = kpisRes?.data;
          chartList = [
            {
              title: "Vendor Status",
              data: safeData(statusChart).map((i) => ({
                name: i.status ? i.status : "",
                value: i.count ? i.count : 0,
              })),
              type: "pie",
            },
            {
              title: "Vendor Type",
              data: safeData(typeChart).map((i) => ({
                name: i.status,
                value: i.count,
              })),
              type: "bar",
            },
          ];
        } else if (activeSubTab === "performance") {
          const [engagement, geo, jobPerformance] = await Promise.all([
            apiService.JobVendorPerformanceEngagementEngagmentReporth(payload),
            apiService.JobVendorPerformanceEngagementGEOReporth(payload),
            apiService.JobVendorPerformanceEngagementReporth(payload),
          ]);

          chartList = [
            {
              title: "Engagement",
              data: safeData(engagement).map((i) => ({
                name: i.metric,
                value: i.count,
              })),
              type: "bar",
            },
            {
              title: "Geo Distribution",
              data: safeData(geo).map((i) => ({
                name: i.vendorName,
                value: i.serviceRange,
              })),
              type: "bar",
            },
            {
              title: "Job Performance",
              data: safeData(jobPerformance).map((i) => ({
                name: i.vendorName,
                value: i.completedJobs,
              })),
              type: "bar",
            },
          ];
        } else if (activeSubTab === "compliance") {
          const [compliance, aging, reach] = await Promise.all([
            apiService.JobVendorComplianceQualityComplianceReporth(payload),
            apiService.JobVendorComplianceQualityAgingReporth(payload),
            apiService.JobVendorComplianceQualityContactReachReporth(payload),
          ]);

          chartList = [
            {
              title: "Compliance",
              data: safeData(compliance).map((i) => ({
                name: i.vendorName,
                value: i.complianceScore,
              })),
              type: "bar",
            },
            {
              title: "Aging",
              data: safeData(aging).map((i) => ({
                name: i.ageBucket,
                value: i.count,
              })),
              type: "bar",
            },
            {
              title: "Contact Reach",
              data: safeData(reach).map((i) => ({
                name: i.metric,
                value: i.count,
              })),
              type: "bar",
            },
          ];
        }
      }
      /* ===== Assets REPORTS ===== */
      if (activeMainTab === "assets") {
        const payload = {
          fromPurchaseDate: filters.fromDate,
          toPurchaseDates: filters.toDate,
        };
        if (activeSubTab === "summary") {
          const kpisRes = await apiService.AssetsKpisReporth(payload);
          kpiRes = kpisRes?.data;
        }

        if (activeSubTab === "distribution") {
          const [category, status, condition] = await Promise.all([
            apiService.AssetsCategroryWiseReporth(payload),
            apiService.AssetsStatusReporth(payload),
            apiService.AssetsconditionReporth(payload),
          ]);

          chartList = [
            {
              title: "Category Wise",
              data: safeData(category).map((i) => ({
                name: i.assetCount,
                value: i.totalCost,
              })),
              type: "pie",
            },
            {
              title: "Status",
              data: safeData(status).map((i) => ({
                name: i.status,
                value: i.count,
              })),
              type: "bar",
            },
            {
              title: "Condition",
              data: safeData(condition).map((i) => ({
                name: i.condition,
                value: i.count,
              })),
              type: "bar",
            },
          ];
        }

        if (activeSubTab === "aging") {
          const aging = await apiService.AssetsAgingReporth(payload);
          chartList = [
            {
              title: "Asset Aging",
              data: safeData(aging).map((i) => ({
                name: i.ageRange,
                value: i.count,
              })),
              type: "bar",
            },
          ];
        }
      }
      /* ===== Branch REPORTS ===== */
      if (activeMainTab === "branch") {
        const payload = {
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        };
        if (activeSubTab === "summary") {
          const [health, status] = await Promise.all([
            apiService.BranchsOverviewHelthReporth(payload),
            apiService.BranchsOverviewStatusChartReporth(payload),
          ]);

          kpiRes = health?.data;
          chartList = [
            {
              title: "Branch Status",
              data: safeData(status).map((i) => ({
                name: i.status,
                value: i.count,
              })),
              type: "pie",
            },
          ];
        }

        if (activeSubTab === "performance") {
          const [vendor, location, capacity] = await Promise.all([
            apiService.BranchsPerformanceVendorChartReporth(payload),
            apiService.BranchsOprationalLocationChartReporth(payload),
            apiService.BranchsOPrationCapapcityChartReporth(payload),
          ]);

          chartList = [
            {
              title: "Vendor Performance",
              data: safeData(vendor).map((i) => ({
                name: i.vendorName,
                value: i.jobs,
              })),
              type: "bar",
            },
            {
              title: "Locations",
              data: safeData(location).map((i) => ({
                name: i.location,
                value: i.count,
              })),
              type: "bar",
            },
            {
              title: "Capacity",
              data: safeData(capacity).map((i) => ({
                name: i.branchName,
                value: i.capacity,
              })),
              type: "bar",
            },
          ];
        }

        if (activeSubTab === "details") {
          const details = await apiService.BranchsDetailsReporth(payload);
          detailData = safeData(details);
        }
      }
      /* ===== Product REPORTS ===== */
      if (activeMainTab === "product") {
        const payload = {
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        };
        if (activeSubTab === "summary") {
          const kpisRes = await apiService.ProductKpisReporth(payload);
          kpiRes = kpisRes?.data;
        }

        if (activeSubTab === "stock") {
          const stock = await apiService.ProductStockReporth(payload);
          chartList = [
            {
              title: "Stock Status",
              data: safeData(stock).map((i) => ({
                name: i.productName,
                value: i.stockQty,
              })),
              type: "bar",
            },
          ];
        }

        if (activeSubTab === "pricing") {
          const [category, price] = await Promise.all([
            apiService.ProductCategroyWiseReporth(payload),
            apiService.ProductPriceRangeReporth(payload),
          ]);

          chartList = [
            {
              title: "Category Wise",
              data: safeData(category).map((i) => ({
                name: i.category,
                value: i.count,
              })),
              type: "pie",
            },
            {
              title: "Price Range",
              data: safeData(price).map((i) => ({
                name: i.range,
                value: i.count,
              })),
              type: "bar",
            },
          ];
        }
      }

      /* ===== Project REPORTS ===== */
      if (activeMainTab === "project") {
        const payload = {
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        };

        // Executive Summary
        if (activeSubTab === "summary") {
          const summaryRes = await apiService.getProjectExecutiveSummaryReport();
          kpiRes = summaryRes?.data;
        }

        // Budget Reports
        if (activeSubTab === "budget") {
          const trend = await apiService.getProjectBudgetTrendReport();

          chartList = [
            {
              title: "Budget Trend",
              data: safeData(trend).map((i) => ({
                name: i.projectName,
                value: i.totalBudget,
              })),
              type: "horizontalBar",
            },
          ];
        }

        /* ===== BUDGET VARIANCE ===== */
        if (activeSubTab === "budget-variance") {
          const variance = await apiService.getProjectBudgetVarianceReport();

          chartList = [
            {
              title: "Budget Variance",
              data: safeData(variance).map((i) => ({
                name: i.projectName,
                value: i.budgetVariance,
              })),
              type: "waterfall",
            },
          ];
        }

        // Progress Report
        if (activeSubTab === "progress") {
          const progress = await apiService.getProjectProgressReport();

          chartList = [
            {
              title: "Project Progress",
              data: safeData(progress).map((i) => ({
                name: i.projectName,
                value: i.progressPercentage,
              })),
              type: "donut",
            },
          ];
        }

        // Timeline Report
        if (activeSubTab === "timeline") {
          const timeline = await apiService.getProjectTimelineReport();

          chartList = [
            {
              title: "Project Timeline",
              data: safeData(timeline).map((i) => ({

                name: i.projectName,
                start: i.actualStartDate ? new Date(i.actualStartDate).getTime() : Date.UTC(2024, 0, 1),
                end: i?.actualEndDate ? new Date(i.actualEndDate).getTime() : Date.UTC(2024, 11, 31),
                completed: i.progressPercentage ? i.progressPercentage : 0,
              })),
              type: "bar",
            },
          ];
        }

        // Phase Report
        if (activeSubTab === "phases") {
          const phases = await apiService.getProjectPhaseReport();

          chartList = [
            {
              title: "Project Phases",
              data: safeData(phases).map((i) => ({
                name: i.phaseName,
                value: i.budget,
              })),
              type: "horizontalBar",
            },
          ];
        }
        // Delayed Projects
        if (activeSubTab === "delayed") {
          const delayed =
            await apiService.getProjectDelayedReport();

          chartList = [
            {
              title: "Delayed Projects",
              data: safeData(delayed).map((i) => ({
                name: i.projectName,
                value: i.delayDays || i.delay || 0,
              })),
              type: "horizontalBar",
            },
          ];
        }
        // Upcoming Deadlines
        if (activeSubTab === "deadlines") {
          const deadlines =
            await apiService.getProjectUpcomingDeadlinesReport();

          chartList = [
            {
              title: "Upcoming Deadlines",
              data: safeData(deadlines?.data).map((i) => ({

                name: i.phaseName,
                start: i.actualStartDate ? new Date(i.actualStartDate).getTime() : Date.UTC(2024, 0, 1),
                end: i?.actualEndDate ? new Date(i.actualEndDate).getTime() : Date.UTC(2024, 11, 31),
                completed: i.progressPercentage ? i.progressPercentage : 0,
              })),
              type: "bar",
            },
          ];
        }

        // Project Manager Performance
        if (activeSubTab === "project-managers") {
          const managers =
            await apiService.getProjectManagersReport();

          chartList = [
            {
              title: "Project Manager Performance",
              data: safeData(managers).map((i) => ({
                name: i.projectManagerName || i.managerName,
                value:
                  i.totalBudget ||

                  0,
              })),
              type: "horizontalBar",
            },
          ];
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
    { id: "team", name: "Team Report", icon: BarChart3 },
    { id: "vendor", name: "Vendor Report", icon: ShieldAlert },
    { id: "assets", name: "Assets Report", icon: BarChart3 },
    { id: "branch", name: "Branch Report", icon: FileText },
    { id: "product", name: "Product Report", icon: ShieldAlert },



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
                { id: "summary-report", label: "Job Summary ", icon: FileSpreadsheet },
                { id: "summary", label: "Analytics Overview", icon: FileText },
                { id: "performance", label: "Performance", icon: BarChart3 },
                { id: "risk", label: "Risk Assessment", icon: ShieldAlert },
              ];

  useEffect(() => {
    if (activeMainTab === "job" && activeSubTab === "summary-report") {
      fetchJobSummaryReport();
    }
  }, [
    activeMainTab,
    activeSubTab,
    jobReportPeriod,
    jobReportDate,
    jobReportStartDate,
    jobReportEndDate,
    jobReportStatus,
    jobReportPriority,
    jobReportPage,
    jobReportPageSize,
  ]);

  useEffect(() => {
    if (activeSubTab !== "summary-report") {
      fetchReportData();
    }
  }, [activeMainTab, activeSubTab, filters]);

  useEffect(() => {
    loadReportTypes();
  }, []);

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
            Reports
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            View, analyze, and generate comprehensive reports across all
            modules.
          </p>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">

        {/* ================= MAIN TABS ================= */}
        <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
          <div className="border-b border-gray-200 dark:border-gray-700 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6">

            <nav className="-mb-px flex space-x-5 sm:space-x-8 overflow-x-auto max-w-full">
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
                    className={`py-3.5 sm:py-4 px-1 border-b-2 text-sm flex items-center whitespace-nowrap shrink-0 transition
              ${activeMainTab === tab.id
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

            {/* Show only for Project tab */}
            <button
              // onClick={() => {
              //   setIsExportOpen(true);
              //    setReportType('')
              //   setTitle('');
              //   setFromDate('');
              //   setToDate('')
              // }}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Download className="w-4 h-4" />
              Export
            </button>


          </div>
        </div>

        {/* ================= SUB TABS ================= */}

        <div className="bg-gray-50 rounded-xl p-2 flex gap-2 mb-6 overflow-x-auto">
          {subTabs.map((tab) => (
            <button
              key={tab.id}
              disabled={loading}
              onClick={() => {
                if (!loading) setActiveSubTab(tab.id);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition
        ${activeSubTab === tab.id
                  ? "bg-white text-blue-600 shadow"
                  : "text-gray-500 hover:bg-white"
                }
      `}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>


        {activeMainTab === "project" ? (
          <>
            {/* ================= SUMMARY ================= */}

            {activeSubTab === "summary" && (
              <>
                {/* ================= KPI ================= */}
                <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4 px-4 mb-6">
                  {loading ? (
                    Array.from({ length: 8 }).map((_, i) => (
                      <Kpi
                        key={i}
                        loading
                      />
                    ))
                  ) : Object.keys(kpis || {}).length > 0 ? (
                    Object.keys(kpis).map((key) => (
                      <Kpi
                        key={key}
                        title={formatTitle(key)}
                        value={formatValue(key, kpis[key])}
                      />
                    ))
                  ) : (
                    <div className="col-span-full">
                      <EmptyState message="No KPI data available" />
                    </div>
                  )}
                </div>

                {/* ================= CHARTS ================= */}
                <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6 p-4">
                  {loading ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <ChartBlock
                        key={i}
                        loading
                      />
                    ))
                  ) : charts?.length > 0 ? (
                    charts.map((chart, i) => (
                      <ChartBlock
                        key={i}
                        title={chart.title}
                        type={chart.type}
                        data={chart.data}
                      />
                    ))
                  ) : (
                    <div className="col-span-full">
                      <EmptyState message="No chart data available" />
                    </div>
                  )}
                </div>
              </>
            )}

            {/* ================= BUDGET ================= */}

            {activeSubTab === "budget" && (
              <>
                <div className="grid md:grid-cols-2 gap-6 p-4">
                  {charts.map((c, i) => (
                    <ChartBlock
                      key={i}
                      title={c.title}
                      type={c.type}
                      data={c.data}
                      loading={loading}
                    />
                  ))}
                </div>

                <div className="p-4">
                  <div className="bg-white rounded-xl border h-[500px] flex items-center justify-center">
                    AG Grid Enterprise (Budget Details)
                  </div>
                </div>
              </>
            )}

            {activeSubTab === "budget-variance" && (
              <>
                <div className="grid md:grid-cols-2 gap-6 p-4">
                  {charts.map((c, i) => (
                    <ChartBlock
                      key={i}
                      title={c.title}
                      type={c.type}
                      data={c.data}
                      loading={loading}
                    />
                  ))}
                </div>

                <div className="p-4">
                  <div className="bg-white rounded-xl border h-[500px] flex items-center justify-center">
                    AG Grid Enterprise (Budget Details)
                  </div>
                </div>
              </>
            )}

            {/* ================= PROGRESS ================= */}

            {activeSubTab === "progress" && (
              <>
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 p-4">
                  {charts.map((c, i) => (
                    <ChartBlock
                      key={i}
                      title={c.title}
                      type={c.type}
                      data={c.data}
                      loading={loading}
                    />
                  ))}
                </div>

                <div className="p-4">
                  <div className="bg-white rounded-xl border h-[500px] flex items-center justify-center">
                    AG Grid Enterprise (Progress Details)
                  </div>
                </div>
              </>
            )}

            {/* ================= TIMELINE ================= */}
            {activeSubTab === "timeline" && (
              <>
                {/* KPI Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4 p-4">
                  {(loading ? Array.from({ length: 6 }) : Object.keys(kpis || {})).map(
                    (key, i) => (
                      <Kpi
                        key={i}
                        title={loading ? "" : formatTitle(key)}
                        value={loading ? "" : formatValue(key, kpis?.[key])}
                        loading={loading}
                      />
                    )
                  )}
                </div>

                {/* Timeline Charts */}
                <div className="grid md:grid-cols-2 gap-6 p-4">
                  {charts.map((c, i) => (
                    <ChartBlock
                      key={i}
                      title={c.title}
                      type="gantt"
                      data={c.data}
                      loading={loading}
                    />
                  ))}
                </div>


              </>
            )}
            {/* ================= PHASES ================= */}

            {activeSubTab === "phases" && (
              <>
                <div className="grid md:grid-cols-2 gap-6 p-4">
                  {charts.map((c, i) => (
                    <ChartBlock
                      key={i}
                      title={c.title}
                      type={c.type}
                      data={c.data}
                      loading={loading}
                    />
                  ))}
                </div>


              </>
            )}

            {activeSubTab === "delayed" && (
              <>
                <div className="grid md:grid-cols-2 gap-6 p-4">
                  {charts.map((c, i) => (
                    <ChartBlock
                      key={i}
                      title={c.title}
                      type={c.type}
                      data={c.data}
                      loading={loading}
                    />
                  ))}
                </div>


              </>
            )}
            {activeSubTab === "deadlines" && (
              <>
                <div className="grid md:grid-cols-1 gap-6 p-4">
                  {charts.map((c, i) => (
                    <ChartBlock
                      key={i}
                      title="Timeline Chart - Upcoming Deadlines"
                      type="gantt"
                      data={c.data}
                      loading={loading}
                    />
                  ))}
                </div>
              </>
            )}
            {activeSubTab === "project-managers" && (
              <>
                <div className="grid md:grid-cols-2 gap-6 p-4">
                  {charts.map((c, i) => (
                    <ChartBlock
                      key={i}
                      title={c.title}
                      type={c.type}
                      data={c.data}
                      loading={loading}
                    />
                  ))}
                </div>


              </>
            )}
          </>
        ) : (
          <>
            {/* ================= 📊 CR-002: JOB SUMMARY REPORT (JOB TAB) ================= */}
            {activeMainTab === "job" && activeSubTab === "summary-report" && (
              <div className="p-4 space-y-6">
                {/* 1. CR-002 Filter Toolbar */}
                <div className="bg-slate-50 dark:bg-gray-800 p-4 rounded-xl border border-slate-200 dark:border-gray-700 shadow-xs">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Filter controls */}
                    <div className="flex flex-wrap items-center gap-3 flex-1">
                      {/* Period Dropdown */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                          Report Period
                        </label>
                        <select
                          value={jobReportPeriod}
                          onChange={(e) => {
                            const val = e.target.value === "all" ? "all" : Number(e.target.value);
                            setJobReportPeriod(val as any);
                            setJobReportPage(1);
                          }}
                          className="px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white dark:bg-gray-700 dark:text-white shadow-xs focus:ring-2 focus:ring-blue-500 font-medium min-w-[150px]"
                        >
                          <option value="all">All Dates</option>
                          {reportPeriods.length > 0 ? (
                            reportPeriods.map((period) => (
                              <option key={period.id} value={period.id}>
                                {period.name}
                              </option>
                            ))
                          ) : (
                            <>
                              <option value={1}>Daily</option>
                              <option value={2}>Weekly</option>
                              <option value={3}>Last 14 Days</option>
                              <option value={4}>Custom Date Range</option>
                            </>
                          )}
                        </select>
                      </div>

                      {/* Period = 1: Single Date Picker */}
                      {Number(jobReportPeriod) === 1 && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                            Date
                          </label>
                          <input
                            type="date"
                            value={jobReportDate}
                            onChange={(e) => {
                              setJobReportDate(e.target.value);
                              setJobReportPage(1);
                            }}
                            className="px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white dark:bg-gray-700 dark:text-white shadow-xs focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      )}

                      {/* Period = 4: Start Date & End Date */}
                      {Number(jobReportPeriod) === 4 && (
                        <>
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                              Start Date
                            </label>
                            <input
                              type="date"
                              value={jobReportStartDate}
                              onChange={(e) => {
                                setJobReportStartDate(e.target.value);
                                setJobReportPage(1);
                              }}
                              className="px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white dark:bg-gray-700 dark:text-white shadow-xs focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                              End Date
                            </label>
                            <input
                              type="date"
                              value={jobReportEndDate}
                              onChange={(e) => {
                                setJobReportEndDate(e.target.value);
                                setJobReportPage(1);
                              }}
                              className="px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white dark:bg-gray-700 dark:text-white shadow-xs focus:ring-2 focus:ring-blue-500"
                            />
                          </div>
                        </>
                      )}

                      {/* Status Filter */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                          Status
                        </label>
                        <select
                          value={jobReportStatus}
                          onChange={(e) => {
                            setJobReportStatus(e.target.value);
                            setJobReportPage(1);
                          }}
                          className="px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white dark:bg-gray-700 dark:text-white shadow-xs focus:ring-2 focus:ring-blue-500 min-w-[120px]"
                        >
                          <option value="all">All Status</option>
                          <option value="1">Pending</option>
                          <option value="3">In Progress</option>
                          <option value="5">Completed</option>
                          <option value="6">Cancelled</option>
                        </select>
                      </div>

                      {/* Priority Filter */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                          Priority
                        </label>
                        <select
                          value={jobReportPriority}
                          onChange={(e) => {
                            setJobReportPriority(e.target.value);
                            setJobReportPage(1);
                          }}
                          className="px-3 py-2 text-sm rounded-lg border border-gray-300 bg-white dark:bg-gray-700 dark:text-white shadow-xs focus:ring-2 focus:ring-blue-500 min-w-[110px]"
                        >
                          <option value="all">All Priorities</option>
                          <option value="3">High</option>
                          <option value="2">Medium</option>
                          <option value="1">Low</option>
                        </select>
                      </div>

                      {/* Search */}
                      <div className="flex-1 min-w-[180px]">
                        <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                          Search
                        </label>
                        <div className="relative">
                          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={jobReportSearch}
                            onChange={(e) => setJobReportSearch(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && fetchJobSummaryReport()}
                            placeholder="Job #, title, client..."
                            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-300 bg-white dark:bg-gray-700 dark:text-white shadow-xs focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* Refresh Button */}
                      <div className="pt-5">
                        <button
                          type="button"
                          onClick={() => fetchJobSummaryReport()}
                          disabled={loadingJobReport}
                          className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
                        >
                          <RefreshCw className={`w-4 h-4 ${loadingJobReport ? "animate-spin" : ""}`} />
                          Generate
                        </button>
                      </div>
                    </div>

                    {/* Export Actions */}
                    <div className="flex items-center gap-2 pt-2 lg:pt-5 border-t lg:border-t-0 border-gray-200">
                      <button
                        type="button"
                        onClick={() => handleExportJobSummary("pdf")}
                        disabled={jobExportLoading !== null}
                        className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition disabled:opacity-60"
                        title="Export Job Summary  as PDF"
                      >
                        {jobExportLoading === "pdf" ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <FileText className="w-4 h-4" />
                        )}
                        <span>Export PDF</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleExportJobSummary("excel")}
                        disabled={jobExportLoading !== null}
                        className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center gap-2 shadow-sm transition disabled:opacity-60"
                        title="Export Job Summary  as Excel (.xlsx)"
                      >
                        {jobExportLoading === "excel" ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <FileSpreadsheet className="w-4 h-4" />
                        )}
                        <span>Export Excel</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* 2. CR-002: 7 Summary Metric KPI Cards */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                      Summary Indicators
                    </h3>
                    <span className="text-xs text-gray-500 font-medium">
                      Multi-currency (Local & ZAR)
                    </span>
                  </div>
                  {loadingJobReport ? (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                      {Array.from({ length: 7 }).map((_, i) => (
                        <div
                          key={i}
                          className="bg-white dark:bg-gray-800 p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs text-center animate-pulse space-y-2"
                        >
                          <div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 rounded mx-auto" />
                          <div className="h-7 w-14 bg-gray-300 dark:bg-gray-600 rounded mx-auto mt-1" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                      {/* Total Jobs */}
                      <div className="bg-white dark:bg-gray-800 p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs text-center">
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Total Jobs</p>
                        <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">
                          {jobSummaryMetrics.totalJobs}
                        </p>
                      </div>

                      {/* Pending */}
                      <div className="bg-amber-50/50 dark:bg-amber-950/20 p-3.5 rounded-xl border border-amber-200/80 dark:border-amber-800/40 shadow-xs text-center">
                        <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">Pending</p>
                        <p className="text-2xl font-black text-amber-600 dark:text-amber-300 mt-1">
                          {jobSummaryMetrics.pendingJobs}
                        </p>
                      </div>

                      {/* In Progress */}
                      <div className="bg-blue-50/50 dark:bg-blue-950/20 p-3.5 rounded-xl border border-blue-200/80 dark:border-blue-800/40 shadow-xs text-center">
                        <p className="text-xs text-blue-700 dark:text-blue-400 font-medium">In Progress</p>
                        <p className="text-2xl font-black text-blue-600 dark:text-blue-300 mt-1">
                          {jobSummaryMetrics.inProgressJobs}
                        </p>
                      </div>

                      {/* Completed */}
                      <div className="bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-200/80 dark:border-emerald-800/40 shadow-xs text-center">
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Completed</p>
                        <p className="text-2xl font-black text-emerald-600 dark:text-emerald-300 mt-1">
                          {jobSummaryMetrics.completedJobs}
                        </p>
                      </div>

                      {/* Cancelled */}
                      <div className="bg-red-50/50 dark:bg-red-950/20 p-3.5 rounded-xl border border-red-200/80 dark:border-red-800/40 shadow-xs text-center">
                        <p className="text-xs text-red-700 dark:text-red-400 font-medium">Cancelled</p>
                        <p className="text-2xl font-black text-red-600 dark:text-red-300 mt-1">
                          {jobSummaryMetrics.cancelledJobs}
                        </p>
                      </div>

                      {/* Total Estimated Cost */}
                      <div className="bg-white dark:bg-gray-800 p-3.5 rounded-xl border border-indigo-200 dark:border-indigo-900/40 shadow-xs text-center sm:col-span-2 lg:col-span-1">
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">Est. Cost</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white mt-1 truncate">
                          {localCurrencySymbol} {Number(jobSummaryMetrics.totalEstimatedCost || 0).toLocaleString()}
                        </p>
                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                          🇿🇦 R {(conversionRate > 0 ? (Number(jobSummaryMetrics.totalEstimatedCost || 0) / conversionRate) : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>

                      {/* Total Actual Cost */}
                      <div className="bg-white dark:bg-gray-800 p-3.5 rounded-xl border border-teal-200 dark:border-teal-900/40 shadow-xs text-center sm:col-span-2 lg:col-span-1">
                        <p className="text-xs text-teal-600 dark:text-teal-400 font-medium">Actual Cost</p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white mt-1 truncate">
                          {localCurrencySymbol} {Number(jobSummaryMetrics.totalActualCost || 0).toLocaleString()}
                        </p>
                        <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                          🇿🇦 R {(conversionRate > 0 ? (Number(jobSummaryMetrics.totalActualCost || 0) / conversionRate) : 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. CR-002: Filtered Job Records Table */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-xs overflow-hidden">
                  <div className="px-5 py-3.5 bg-gray-50/70 dark:bg-gray-750 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-gray-800 dark:text-white text-sm flex items-center gap-2">
                        <Table2 className="w-4 h-4 text-blue-600" />
                        Job Summary Details ({jobReportTotalCount} records)
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        Filtered job entries for the selected period
                      </p>
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      Page {jobReportPage} of {Math.max(1, Math.ceil(jobReportTotalCount / jobReportPageSize))}
                    </div>
                  </div>

                  {loadingJobReport ? (
                    <div className="p-4 space-y-3 animate-pulse">
                      {/* Table Header Skeleton */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 px-3.5 py-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        {Array.from({ length: 8 }).map((_, i) => (
                          <div key={i} className="h-3.5 bg-gray-300 dark:bg-gray-600 rounded" />
                        ))}
                      </div>
                      {/* Table Rows Skeleton */}
                      {Array.from({ length: 6 }).map((_, r) => (
                        <div
                          key={r}
                          className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 px-3.5 py-3 border-b border-gray-100 dark:border-gray-700/50"
                        >
                          {Array.from({ length: 8 }).map((_, c) => (
                            <div key={c} className="h-3.5 bg-gray-200 dark:bg-gray-700 rounded" />
                          ))}
                        </div>
                      ))}
                    </div>
                  ) : jobReportRecords.length === 0 ? (
                    <div className="p-10 text-center text-gray-500">
                      <FileSpreadsheet className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                      <p className="font-medium text-sm">No job records found for this period</p>
                      <p className="text-xs text-gray-400 mt-1">Try adjusting the period, date range, or filters</p>
                    </div>
                  ) : (
                    <>
                      <div className="block md:hidden divide-y divide-gray-100 dark:divide-gray-700">
                        {jobReportRecords.map((j: any, idx: number) => {
                          const estCost = Number(j.cost || j.estimatedCost || 0);
                          const actCost = Number(j.actualCost || 0);
                          return (
                            <div key={j.jobId || j.id || idx} className="p-4 space-y-2 text-xs">
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <span className="font-bold text-blue-700 dark:text-blue-400 block">
                                    {j.jobNumber || `#${j.id || "-"}`}
                                  </span>
                                  <div className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                                    {j.jobName || j.title || "-"}
                                  </div>
                                  <div className="text-gray-500 truncate">
                                    {j.clientName || "-"} • {j.categoryName || "-"}
                                  </div>
                                </div>
                                <div className="flex flex-col items-end gap-1 shrink-0">
                                  {getJobStatusBadge(j.statusName || j.status || j.jobStatus)}
                                  {getPriorityBadge(j.priorityName || j.priority)}
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-gray-600 dark:text-gray-300 pt-1">
                                <span>Vendor: {j.vendorName || j.assignedVendorName || "-"}</span>
                                <span>Due: {j.dueDate ? new Date(j.dueDate).toLocaleDateString("en-GB") : "-"}</span>
                              </div>
                              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                                <div className="rounded-lg bg-gray-50 dark:bg-gray-700/50 p-1.5">
                                  <span className="text-[10px] text-gray-500 block">Hours</span>
                                  <span className="font-semibold">{j.estimatedHours ? `${j.estimatedHours}h` : "-"}</span>
                                </div>
                                <div className="rounded-lg bg-gray-50 dark:bg-gray-700/50 p-1.5">
                                  <span className="text-[10px] text-gray-500 block">Est. Cost</span>
                                  <span className="font-semibold">{estCost > 0 ? `${localCurrencySymbol} ${estCost.toLocaleString()}` : "-"}</span>
                                </div>
                                <div className="rounded-lg bg-gray-50 dark:bg-gray-700/50 p-1.5">
                                  <span className="text-[10px] text-gray-500 block">Actual</span>
                                  <span className="font-semibold">{actCost > 0 ? `${localCurrencySymbol} ${actCost.toLocaleString()}` : "-"}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead className="bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-semibold border-b border-gray-200 dark:border-gray-700">
                          <tr>
                            <th className="px-3.5 py-3">Job #</th>
                            <th className="px-3.5 py-3">Job Name</th>
                            <th className="px-3.5 py-3">Client</th>
                            <th className="px-3.5 py-3">Category</th>
                            <th className="px-3.5 py-3">Priority</th>
                            <th className="px-3.5 py-3">Status</th>
                            <th className="px-3.5 py-3">Due Date</th>
                            <th className="px-3.5 py-3">Vendor</th>
                            <th className="px-3.5 py-3 text-right">Est. Hours</th>
                            <th className="px-3.5 py-3 text-right">Est. Cost</th>
                            <th className="px-3.5 py-3 text-right">Actual Cost</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-gray-700 dark:text-gray-200">
                          {jobReportRecords.map((j: any, idx: number) => {
                            const estCost = Number(j.cost || j.estimatedCost || 0);
                            const actCost = Number(j.actualCost || 0);
                            const zarEst = conversionRate > 0 ? (estCost / conversionRate).toFixed(2) : estCost.toFixed(2);
                            const zarAct = conversionRate > 0 ? (actCost / conversionRate).toFixed(2) : actCost.toFixed(2);

                            return (
                              <tr key={j.jobId || j.id || idx} className="hover:bg-blue-50/40 dark:hover:bg-gray-700/50 transition">
                                <td className="px-3.5 py-2.5 font-bold text-blue-700 dark:text-blue-400">
                                  {j.jobNumber || `#${j.id || "-"}`}
                                </td>
                                <td className="px-3.5 py-2.5 font-medium max-w-xs truncate" title={j.jobName || j.title}>
                                  {j.jobName || j.title || "-"}
                                </td>
                                <td className="px-3.5 py-2.5 truncate max-w-[140px]">
                                  {j.clientName || "-"}
                                </td>
                                <td className="px-3.5 py-2.5">
                                  {j.categoryName || "-"}
                                </td>
                                <td className="px-3.5 py-2.5">
                                  {getPriorityBadge(j.priorityName || j.priority)}
                                </td>
                                <td className="px-3.5 py-2.5">
                                  {getJobStatusBadge(j.statusName || j.status || j.jobStatus)}
                                </td>
                                <td className="px-3.5 py-2.5 text-gray-600 dark:text-gray-300 whitespace-nowrap">
                                  {j.dueDate ? new Date(j.dueDate).toLocaleDateString("en-GB") : "-"}
                                </td>
                                <td className="px-3.5 py-2.5 truncate max-w-[130px]">
                                  {j.vendorName || j.assignedVendorName || "-"}
                                </td>
                                <td className="px-3.5 py-2.5 text-right font-medium">
                                  {j.estimatedHours ? `${j.estimatedHours} hrs` : "-"}
                                </td>
                                <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                                  <div className="font-semibold text-gray-800 dark:text-gray-100">
                                    {estCost > 0 ? `${localCurrencySymbol} ${estCost.toLocaleString()}` : "-"}
                                  </div>
                                  {estCost > 0 && (
                                    <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                                      R {Number(zarEst).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                  )}
                                </td>
                                <td className="px-3.5 py-2.5 text-right whitespace-nowrap">
                                  <div className="font-semibold text-gray-800 dark:text-gray-100">
                                    {actCost > 0 ? `${localCurrencySymbol} ${actCost.toLocaleString()}` : "-"}
                                  </div>
                                  {actCost > 0 && (
                                    <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                                      R {Number(zarAct).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    </>
                  )}

                  {/* Pagination footer */}
                  <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                    <div className="text-gray-600 dark:text-gray-400">
                      Showing{" "}
                      <span className="font-semibold">
                        {jobReportTotalCount === 0 ? 0 : (jobReportPage - 1) * jobReportPageSize + 1}
                      </span>{" "}
                      to{" "}
                      <span className="font-semibold">
                        {Math.min(jobReportPage * jobReportPageSize, jobReportTotalCount)}
                      </span>{" "}
                      of <span className="font-semibold">{jobReportTotalCount}</span> records
                    </div>

                    <div className="flex items-center gap-3">
                      <select
                        value={jobReportPageSize}
                        onChange={(e) => {
                          setJobReportPageSize(Number(e.target.value));
                          setJobReportPage(1);
                        }}
                        className="px-2.5 py-1 rounded border border-gray-300 dark:bg-gray-700 dark:text-white"
                      >
                        <option value={10}>10 / page</option>
                        <option value={25}>25 / page</option>
                        <option value={50}>50 / page</option>
                      </select>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setJobReportPage((prev) => Math.max(1, prev - 1))}
                          disabled={jobReportPage <= 1}
                          className="px-2.5 py-1 rounded border border-gray-300 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          Prev
                        </button>
                        <span className="px-2 font-medium">
                          {jobReportPage} / {Math.max(1, Math.ceil(jobReportTotalCount / jobReportPageSize))}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setJobReportPage((prev) =>
                              prev < Math.ceil(jobReportTotalCount / jobReportPageSize) ? prev + 1 : prev
                            )
                          }
                          disabled={jobReportPage >= Math.ceil(jobReportTotalCount / jobReportPageSize)}
                          className="px-2.5 py-1 rounded border border-gray-300 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================= EXISTING REPORTS ================= */}

            {activeSubTab === "summary" && (
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6 px-4">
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

                {!loading && charts.length === 0 && (
                  <div className="md:col-span-3 text-center text-gray-500">
                    No charts data found
                  </div>
                )}
              </div>
            )}

            {activeMainTab === "team" &&
              activeSubTab === "details" &&
              teamDetailData.length > 0 && (
                <div className="grid md:grid-cols-3 gap-6 p-4">
                  {charts.map((c, i) => (
                    <ChartBlock
                      key={i}
                      title={c.title}
                      type={c.type}
                      data={c.data}
                      loading={loading}
                    />
                  ))}
                </div>
              )}
          </>
        )}

        {isExportOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-3 sm:p-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90dvh] overflow-y-auto p-5 sm:p-6 space-y-6">

              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Download className="w-6 h-6 text-blue-500" />
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                    Export Report
                  </h2>
                </div>

                <button
                  onClick={() => setIsExportOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              {/* Report Type & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Report Type
                  </label>

                  <select
                    className="w-full border rounded-lg p-2 dark:bg-gray-800 dark:text-white"
                    value={reportType}
                    onChange={(e) => setReportType(Number(e.target.value))}
                  >
                    <option value={''}>
                      Select Report Type
                    </option>
                    {reportTypeData?.map((data) => (
                      <option key={data?.id} value={data?.id}>
                        {data?.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    Title
                  </label>

                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Project Summary"
                    className="w-full border rounded-lg p-2 dark:bg-gray-800 dark:text-white"
                  />
                </div>

              </div>

              {/* Search */}


              {/* Date */}

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    From Date
                  </label>

                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="w-full border rounded-lg p-2 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">
                    To Date
                  </label>

                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="w-full border rounded-lg p-2 dark:bg-gray-800 dark:text-white"
                  />
                </div>

              </div>

              {/* Sort */}



              {/* Export Type */}

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-3">
                  Export As
                </label>

                <div className="grid grid-cols-3 gap-2 sm:gap-4">

                  <button
                    onClick={() => setExportType("pdf")}
                    className={`rounded-xl border p-3 sm:p-4 transition ${exportType === "pdf"
                      ? "border-red-500 bg-red-50 dark:bg-red-900/30 dark:text-white"
                      : "hover:border-red-400 dark:border-gray-700"
                      }`}
                  >
                    <FileText className="mx-auto h-7 w-7 sm:h-8 sm:w-8 text-red-500" />
                    <p className="mt-2 font-medium text-sm">PDF</p>
                  </button>

                  <button
                    onClick={() => setExportType("excel")}
                    className={`rounded-xl border p-3 sm:p-4 transition ${exportType === "excel"
                      ? "border-green-500 bg-green-50 dark:bg-green-900/30 dark:text-white"
                      : "hover:border-green-400 dark:border-gray-700"
                      }`}
                  >
                    <FileSpreadsheet className="mx-auto h-7 w-7 sm:h-8 sm:w-8 text-green-600" />
                    <p className="mt-2 font-medium text-sm">Excel</p>
                  </button>

                  <button
                    onClick={() => setExportType("csv")}
                    className={`rounded-xl border p-3 sm:p-4 transition ${exportType === "csv"
                      ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 dark:text-white"
                      : "hover:border-blue-400 dark:border-gray-700"
                      }`}
                  >
                    <Table2 className="mx-auto h-7 w-7 sm:h-8 sm:w-8 text-blue-600" />
                    <p className="mt-2 font-medium text-sm">CSV</p>
                  </button>

                </div>
              </div>




              {/* Footer */}

              <div className="flex justify-end gap-3">

                <button
                  onClick={() => setIsExportOpen(false)}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>

                <button
                  onClick={() => handleExport(exportType)}
                  disabled={loadingExport}
                  className={`px-5 py-2 rounded-lg text-white ${loadingExport
                    ? "bg-blue-300"
                    : "bg-blue-600 hover:bg-blue-700"
                    }`}
                >
                  {loadingExport ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Exporting...
                    </div>
                  ) : (
                    <>
                      <Download className="inline w-4 h-4 mr-2" />
                      Export
                    </>
                  )}
                </button>

              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ReportSection;
