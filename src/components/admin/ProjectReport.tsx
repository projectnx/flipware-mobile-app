import { useEffect, useMemo, useRef, useState } from "react";
import {
    FileText, BarChart3, TrendingUp, Calendar, FolderKanban, ShieldAlert,
    Clock, CalendarClock, Users, Briefcase, Truck, DollarSign, Receipt,
    UserCog, Activity, Building2, LayoutDashboard, Download,
    ChevronDown,
    Check,
} from "lucide-react";
import { apiService } from "../../services/api";
import { showError } from "../../services/toast";
import Kpi from "../../components/reports/Kpi";
import ChartBlock, { ChartConfig } from "../reports/chartBlock";
import DataTable, { Column } from "../reports/DataTable";
import GanttChart from "../reports/GanttChart";
import RadialGauge from "../reports/RadialGauge";
import ExportModal from "../reports/ExportModal";

const fmtCurrency = (v: number) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "ZAR", maximumFractionDigits: 0 }).format(v || 0);
const fmtCompact = (v: number) =>
    new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(v || 0);
const fmtNum = (v: number) => new Intl.NumberFormat("en-IN").format(v || 0);

const safeArr = (res: unknown): Record<string, unknown>[] => {
    if (!res) return [];
    if (Array.isArray(res)) return res as Record<string, unknown>[];
    const r = res as { isSuccess?: boolean; data?: unknown };
    if (r.isSuccess && Array.isArray(r.data)) return r.data as Record<string, unknown>[];
    return [];
};
const safeObj = (res: unknown): Record<string, unknown> => {
    if (!res) return {};
    const r = res as { isSuccess?: boolean; data?: unknown };
    if (r.isSuccess && r.data) return r.data as Record<string, unknown>;
    if (res && typeof res === "object") return res as Record<string, unknown>;
    return {};
};




const STATUS_BADGE: Record<string, string> = {
    Active: "bg-blue-100 text-blue-700",
    Completed: "bg-green-100 text-green-700",
    Delayed: "bg-red-100 text-red-700",
    Pending: "bg-gray-100 text-gray-600",
    "In Progress": "bg-amber-100 text-amber-700",
    Cancelled: "bg-gray-200 text-gray-500",
    Paid: "bg-green-100 text-green-700",
    "Partially Paid": "bg-amber-100 text-amber-700",
    Overdue: "bg-red-100 text-red-700",
    Approved: "bg-green-100 text-green-700",
    Critical: "bg-red-100 text-red-700",
    "At Risk": "bg-amber-100 text-amber-700",
    Healthy: "bg-green-100 text-green-700",
    Excellent: "bg-green-100 text-green-700",
    Good: "bg-blue-100 text-blue-700",
    Average: "bg-amber-100 text-amber-700",
    Overloaded: "bg-red-100 text-red-700",
    Busy: "bg-blue-100 text-blue-700",
    Underloaded: "bg-amber-100 text-amber-700",
    "Over Budget": "bg-red-100 text-red-700",
    "Under Budget": "bg-green-100 text-green-700",
    "On Schedule": "bg-green-100 text-green-700",
};

const Badge = ({ value }: { value: string }) => {
    const cls = STATUS_BADGE[value] || "bg-gray-100 text-gray-600";
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${cls}`}>{value}</span>;
};

const PROGRESS_COLORS = ["#2563eb", "#16a34a", "#f59e0b", "#dc2626", "#7c3aed", "#0ea5a4", "#475569", "#0284c7", "#4b5563"];

type SubTab = { id: string; label: string; icon: typeof FileText };

const subTabs: SubTab[] = [
    { id: "summary", label: "Executive Summary", icon: LayoutDashboard },
    { id: "budget", label: "Budget", icon: BarChart3 },
    { id: "budget-variance", label: "Budget Variance", icon: DollarSign },
    { id: "progress", label: "Progress", icon: TrendingUp },
    { id: "timeline", label: "Timeline", icon: Calendar },
    { id: "phases", label: "Phases", icon: ShieldAlert },
    { id: "delayed", label: "Delayed Projects", icon: Clock },
    { id: "deadlines", label: "Upcoming Deadlines", icon: CalendarClock },
    { id: "project-managers", label: "Project Managers", icon: Users },
    { id: "jobs", label: "Jobs", icon: Briefcase },
    { id: "vendors", label: "Vendor Performance", icon: Truck },
    { id: "cost-analysis", label: "Cost Analysis", icon: DollarSign },
    { id: "invoices", label: "Invoices", icon: Receipt },
    { id: "resources", label: "Resource Utilization", icon: UserCog },
    { id: "workload", label: "Workload", icon: Activity },
    { id: "branches", label: "Branch Summary", icon: Building2 },
    { id: "kpi", label: "KPI Dashboard", icon: LayoutDashboard },
];

const ProjectReports = () => {
    const [activeSubTab, setActiveSubTab] = useState("summary");
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [kpis, setKpis] = useState<Record<string, unknown> | null>(null);
    const [charts, setCharts] = useState<ChartConfig[]>([]);
    const [gauge, setGauge] = useState<{ value: number; label: string } | null>(null);
    const [tableCols, setTableCols] = useState<Column[]>([]);
    const [tableRows, setTableRows] = useState<Record<string, unknown>[]>([]);
    const [ganttData, setGanttData] = useState<{ name: string; start: number; end: number; completed: number; status: string }[]>([]);
    const [reportTypes, setReportTypes] = useState<{ id: number; name: string }[]>([]);
    const [exportOpen, setExportOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        (async () => {
            try {
                const r = await apiService.getReportTypes();
                setReportTypes(r || []);
            } catch { /* ignore */ }
        })();
    }, []);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setLoading(true);
            setKpis(null); setCharts([]); setGauge(null); setTableCols([]); setTableRows([]); setGanttData([]);
            try {
                switch (activeSubTab) {
                    case "summary": {
                        const res = safeObj(await apiService.getProjectExecutiveSummaryReport());
                        if (cancelled) return;
                        setKpis({
                            totalProjects: res.totalProjects,
                            activeProjects: res.activeProjects,
                            completedProjects: res.completedProjects,
                            delayedProjects: res.delayedProjects,

                            totalBudget: res.totalBudget,
                            budgetUtilization: res.budgetUtilization,

                            totalPhases: res.totalPhases,
                            completedPhases: res.completedPhases,

                            totalJobs: res.totalJobs,
                            completedJobs: res.completedJobs,

                            actualCost: res.actualCost,
                            remainingBudget: res.remainingBudget,
                        });
                        const statusData = [
                            { name: "Active", value: Number(res.activeProjects) || 0 },
                            { name: "Completed", value: Number(res.completedProjects) || 0 },
                            { name: "Delayed", value: Number(res.delayedProjects) || 0 },
                        ];
                        setCharts([
                            { title: "Project Status Distribution", type: "donut", data: statusData },
                            //   { title: "Monthly Project Growth", type: "line", data: monthlyTrend.map((m) => ({ name: m.month, value: m.projects })) },
                            //   { title: "Monthly Cost Trend", type: "area", data: monthlyTrend.map((m) => ({ name: m.month, value: m.cost })) },
                        ]);
                        setTableCols([
                            { key: "metric", label: "KPI" },
                            { key: "value", label: "Value", align: "right" },
                        ]);

                        if (res?.isSuccess && res?.data) {
                            setTableRows(
                                Object.entries(res.data).map(([k, v]) => ({
                                    metric: k
                                        .replace(/([A-Z])/g, " $1")
                                        .replace(/^./, (c) => c.toUpperCase()),
                                    value:
                                        typeof v === "number" &&
                                            (k.toLowerCase().includes("budget") ||
                                                k.toLowerCase().includes("cost") ||
                                                k.toLowerCase().includes("outstanding"))
                                            ? fmtCurrency(v)
                                            : String(v),
                                }))
                            );
                        } else {
                            setTableRows([]);
                        }
                        break;
                    }
                    case "budget": {
                        const res = safeArr(await apiService.getProjectBudgetReport());
                        if (cancelled) return;
                        const totalBudget = res.reduce((s, r) => s + Number(r.allocatedBudget), 0);
                        const totalActual = res.reduce((s, r) => s + Number(r.totalBudget), 0);
                        setKpis({
                            totalBudget, allocatedBudget: totalBudget, actualCost: totalActual,
                            remainingBudget: totalBudget - totalActual,
                            budgetUtilization: totalBudget ? Math.round((totalActual / totalBudget) * 100) : 0,
                        });
                        setCharts([
                            { title: "Budget vs Actual Cost", type: "horizontalBar", data: res.map((r) => ({ name: String(r.projectName), value: Number(r.totalBudget), budget: Number(r.allocatedBudget) })) },
                            { title: "Budget Allocation by Project", type: "stackedBar", data: res.map((r) => ({ name: String(r.projectName), allocated: Number(r.allocatedBudget), actual: Number(r.totalBudget) })), series: [{ key: "allocated", name: "Allocated", color: "#2563eb" }, { key: "actual", name: "Actual", color: "#0ea5a4" }] },
                        ]);
                        setGauge({ value: totalBudget ? Math.round((totalActual / totalBudget) * 100) : 0, label: "Budget Utilization" });
                        setTableCols([
                            { key: "projectName", label: "Project", sortable: true },
                            { key: "allocatedBudget", label: "Allocated", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.allocatedBudget)) },
                            { key: "actualCost", label: "Actual Cost", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.actualCost)) },
                            { key: "remainingBudget", label: "Remaining", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.remainingBudget)) },
                            { key: "budgetUtilization", label: "Utilization", align: "right", sortable: true, render: (r) => `${r.utilizedBudget}%` },
                            { key: "completedPhases", label: "Phases Done", align: "center", sortable: true },
                            { key: "completedJobs", label: "Jobs Done", align: "center", sortable: true },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "budget-variance": {
                        const res = safeArr(await apiService.getProjectBudgetVarianceReport());
                        if (cancelled) return;
                        const over = res.filter((r) => Number(r.budgetVariance) < 0).length;
                        const under = res.filter((r) => Number(r.budgetVariance) >= 0).length;
                        const avgVar = res.length ? Math.round(res.reduce((s, r) => s + Number(r.budgetVariance), 0) / res.length) : 0;


                        const totalVar = res.reduce((s, r) => s + Number(r.budgetVariance), 0);
                        setKpis({ overBudgetProjects: over, underBudgetProjects: under, averageVariance: avgVar, totalBudgetVariance: totalVar });
                        setCharts([
                            { title: "Budget Variance by Project", type: "waterfall", data: res.map((r) => ({ name: String(r.projectName), value: Number(r.budgetVariance) })) },
                            { title: "Variance by Project", type: "horizontalBar", data: res.map((r) => ({ name: String(r.projectName), value: Number(r.budgetVariance) })) },
                            { title: "Budget Status Distribution", type: "donut", data: [{ name: "Over Budget", value: over }, { name: "Under Budget", value: under }] },
                        ]);
                        setTableCols([
                            { key: "projectName", label: "Project", sortable: true },
                            { key: "budget", label: "Budget", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.budget)) },
                            { key: "actualCost", label: "Actual Cost", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.actualCost)) },
                            { key: "budgetVariance", label: "Variance", align: "right", sortable: true, render: (r) => <span className={Number(r.budgetVariance) < 0 ? "text-red-600 font-medium" : "text-green-600 font-medium"}>{fmtCurrency(Number(r.budgetVariance))}</span> },
                            { key: "budgetUtilization", label: "Utilization", align: "right", sortable: true, render: (r) => `${r.budgetVariancePercentage}%` },
                            { key: "status", label: "Status", align: "center", render: (r) => <Badge value={String(r.statusName)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "progress": {
                        const res = safeArr(await apiService.getProjectProgressReport());
                        if (cancelled) return;
                        const total = res.length;
                        const completed = res.filter((r) => r.statusName === "Completed").length;
                        const running = res.filter((r) => r.statusName === "Active").length;
                        const delayed = res.filter((r) => r.statusName === "Delayed").length;
                        const avgProgress = total ? Math.round(res.reduce((s, r) => s + Number(r.overallProgressPercentage), 0) / total) : 0;
                        const avgBudget = total ? Math.round(res.reduce((s, r) => s + Number(r.budgetUtilizationPercentage), 0) / total) : 0;
                        const onTrack = res.filter((r) => r.healthStatus === "Healthy").length;
                        const critical = res.filter((r) => r.healthStatus === "Critical").length;
                        setKpis({ totalProjects: total, completedProjects: completed, runningProjects: running, delayedProjects: delayed, averageProgress: avgProgress, budgetUtilization: avgBudget, projectsOnTrack: onTrack, criticalProjects: critical });
                        const healthDist = ["Healthy", "At Risk", "Critical"].map((h) => ({ name: h, value: res.filter((r) => r.healthStatus === h).length }));
                        setCharts([
                            { title: "Project Status Distribution", type: "donut", data: [{ name: "Active", value: running }, { name: "Completed", value: completed }, { name: "Delayed", value: delayed }] },
                            { title: "Project Progress", type: "horizontalBar", data: res.map((r) => ({ name: String(r.projectName), value: Number(r.overallProgressPercentage) })) },
                            //   { title: "Monthly Progress Trend", type: "line", data: monthlyTrend.map((m) => ({ name: m.month, value: m.progress })) },
                            { title: "Project Health Distribution", type: "donut", data: healthDist },
                        ]);
                        setGauge({ value: avgProgress, label: "Overall Progress" });
                        setTableCols([
                            { key: "projectName", label: "Project", sortable: true },
                            { key: "progressPercentage", label: "Progress", align: "right", sortable: true, render: (r) => `${r.overallProgressPercentage}%` },
                            { key: "phaseCompletion", label: "Phase %", align: "right", sortable: true, render: (r) => `${r.phaseProgressPercentage}%` },
                            { key: "jobCompletion", label: "Job %", align: "right", sortable: true, render: (r) => `${r.jobProgressPercentage}%` },
                            { key: "overallProgress", label: "Overall", align: "right", sortable: true, render: (r) => `${r.overallProgressPercentage}%` },
                            { key: "budgetUtilization", label: "Budget Util", align: "right", sortable: true, render: (r) => `${r.budgetUtilizationPercentage}%` },
                            { key: "status", label: "Status", align: "center", render: (r) => <Badge value={String(r.statusName)} /> },
                            { key: "health", label: "Health", align: "center", render: (r) => <Badge value={String(r.healthStatus)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "timeline": {
                        const res = safeArr(await apiService.getProjectTimelineReport());
                        if (cancelled) return;
                        const total = res.length;
                        const running = res.filter((r) => r.status === "Active").length;
                        const completed = res.filter((r) => r.status === "Completed").length;
                        const delayed = res.filter((r) => r.status === "Delayed").length;
                        const avgDelay = total ? Math.round(res.reduce((s, r) => s + Number(r.delayDays), 0) / total) : 0;
                        const onSchedule = res.filter((r) => r.timelineHealth === "On Schedule").length;
                        const avgProgress = total ? Math.round(res.reduce((s, r) => s + Number(r.progressPercentage), 0) / total) : 0;
                        setKpis({ totalProjects: total, runningProjects: running, completedProjects: completed, delayedProjects: delayed, averageDelayDays: avgDelay, projectsOnSchedule: onSchedule, averageProgress: avgProgress });
                        setGanttData(res.map((r) => ({
                            name: String(r.projectName),
                            start: new Date(String(r.actualStartDate)).getTime(),
                            end: new Date(String(r.actualEndDate || r.plannedEndDate)).getTime(),
                            completed: Number(r.progressPercentage),
                            status: String(r.status),
                        })));
                        setCharts([
                            { title: "Timeline Status Distribution", type: "donut", data: [{ name: "On Schedule", value: onSchedule }, { name: "Delayed", value: delayed }, { name: "Completed", value: completed }] },
                            { title: "Delay Analysis", type: "horizontalBar", data: res.map((r) => ({ name: String(r.projectName), value: Number(r.delayDays) })) },
                        ]);
                        setTableCols([
                            { key: "projectName", label: "Project", sortable: true },
                            { key: "plannedStartDate", label: "Planned Start", sortable: true },
                            { key: "plannedEndDate", label: "Planned End", sortable: true },
                            { key: "actualStartDate", label: "Actual Start", sortable: true },
                            { key: "plannedDurationDays", label: "Planned (days)", align: "right", sortable: true },
                            { key: "actualDurationDays", label: "Actual (days)", align: "right", sortable: true },
                            { key: "delayDays", label: "Delay (days)", align: "right", sortable: true, render: (r) => <span className={Number(r.delayDays) > 0 ? "text-red-600 font-medium" : ""}>{String(r.delayDays)}</span> },
                            { key: "timelineHealth", label: "Timeline Health", align: "center", render: (r) => <Badge value={String(r.timelineStatus)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "phases": {
                        const res = safeArr(await apiService.getProjectPhaseReport());
                        if (cancelled) return;
                        const total = res.length;
                        const completed = res.filter((r) => r.status === "Completed").length;
                        const active = res.filter((r) => r.status === "Active").length;
                        const delayed = res.filter((r) => r.status === "Delayed").length;
                        const avgBudget = total ? Math.round(res.reduce((s, r) => s + Number(r.budgetUtilization), 0) / total) : 0;
                        const avgProgress = total ? Math.round(res.reduce((s, r) => s + Number(r.progressPercentage), 0) / total) : 0;
                        const overBudget = res.filter((r) => r.overBudget).length;
                        const critical = res.filter((r) => r.health === "Critical").length;
                        setKpis({ totalPhases: total, completedPhases: completed, activePhases: active, delayedPhases: delayed, budgetUtilization: avgBudget, averageProgress: avgProgress, overBudgetPhases: overBudget, criticalPhases: critical });
                        setCharts([
                            { title: "Phase Progress", type: "horizontalBar", data: res.map((r) => ({ name: String(r.phaseName), value: Number(r.progressPercentage) })) },
                            { title: "Phase Status Distribution", type: "donut", data: [{ name: "Completed", value: completed }, { name: "Active", value: active }, { name: "Delayed", value: delayed }, { name: "Pending", value: res.filter((r) => r.statusName === "Pending").length }] },
                            { title: "Budget vs Actual Cost", type: "stackedBar", data: res.map((r) => ({ name: String(r.phaseName), budget: Number(r.budget), actual: Number(r.actualCost) })), series: [{ key: "budget", name: "Budget", color: "#2563eb" }, { key: "actual", name: "Actual", color: "#f59e0b" }] },
                            { title: "Health Distribution", type: "donut", data: ["Healthy", "At Risk", "Critical", "Over Budget"].map((h) => ({ name: h, value: res.filter((r) => r.health === h).length })) },
                        ]);
                        setTableCols([
                            { key: "phaseName", label: "Phase", sortable: true },
                            { key: "projectName", label: "Project", sortable: true },
                            { key: "status", label: "Status", align: "center", render: (r) => <Badge value={String(r.statusName)} /> },
                            { key: "progressPercentage", label: "Progress", align: "right", sortable: true, render: (r) => `${r.progressPercentage}%` },
                            { key: "budget", label: "Budget", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.budget)) },
                            { key: "actualCost", label: "Actual", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.actualCost)) },
                            { key: "budgetUtilization", label: "Budget Util", align: "right", sortable: true, render: (r) => `${r.budgetUtilizationPercentage}%` },
                            { key: "actualStartDate", label: "Start", sortable: true },
                            { key: "actualEndDate", label: "End", sortable: true },
                            { key: "health", label: "Health", align: "center", render: (r) => <Badge value={String(r.healthStatus)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "delayed": {
                        const res = safeArr(await apiService.getProjectDelayedReport());
                        if (cancelled) return;
                        const total = res.length;
                        const avgDelay = total ? Math.round(res.reduce((s, r) => s + Number(r.delayDays), 0) / total) : 0;
                        const critical = res.filter((r) => r.severity === "Critical").length;
                        const totalBudget = res.reduce((s, r) => s + Number(r.budget), 0);
                        setKpis({ totalDelayedProjects: total, averageDelayDays: avgDelay, criticalDelayedProjects: critical, totalDelayedBudget: totalBudget });
                        setCharts([
                            { title: "Delay Days by Project", type: "horizontalBar", data: res.map((r) => ({ name: String(r.projectName), value: Number(r.delayDays) })) },
                            { title: "Delay Severity Distribution", type: "donut", data: ["Critical", "High", "Moderate"].map((s) => ({ name: s, value: res.filter((r) => r.severity === s).length })) },
                            { title: "Progress vs Delay", type: "bubble", data: res.map((r) => ({ name: String(r.projectName), value: Number(r.progressPercentage) })) },
                        ]);
                        setTableCols([
                            { key: "projectName", label: "Project", sortable: true },
                            { key: "delayDays", label: "Delay Days", align: "right", sortable: true, render: (r) => <span className="text-red-600 font-medium">{String(r.delayDays)}</span> },
                            { key: "progressPercentage", label: "Progress", align: "right", sortable: true, render: (r) => `${r.progressPercentage}%` },
                            { key: "budgetUtilization", label: "Budget Util", align: "right", sortable: true, render: (r) => `${r.budgetUtilization}%` },
                            { key: "severity", label: "Severity", align: "center", render: (r) => <Badge value={String(r.severity)} /> },
                            { key: "health", label: "Health", align: "center", render: (r) => <Badge value={String(r.health)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "deadlines": {
                        const res = safeArr(await apiService.getProjectUpcomingDeadlinesReport());
                        if (cancelled) return;
                        const total = res.length;
                        const week = res.filter((r) => Number(r.remainingDays) <= 7).length;
                        const month = res.filter((r) => Number(r.remainingDays) <= 30).length;
                        const critical = res.filter((r) => r.priority === "Critical").length;
                        setKpis({ upcomingDeadlines: total, dueThisWeek: week, dueThisMonth: month, criticalDeadlines: critical });
                        setCharts([
                            { title: "Remaining Days", type: "horizontalBar", data: res.map((r) => ({ name: String(r.projectName), value: Number(r.remainingDays) })) },
                            { title: "Priority Distribution", type: "donut", data: ["Critical", "High", "Normal"].map((p) => ({ name: p, value: res.filter((r) => r.priority === p).length })) },
                        ]);
                        setTableCols([
                            { key: "type", label: "Type", align: "center", render: (r) => <Badge value={String(r.type)} /> },
                            { key: "projectName", label: "Name", sortable: true },
                            { key: "plannedEndDate", label: "Deadline", sortable: true },
                            { key: "remainingDays", label: "Remaining Days", align: "right", sortable: true, render: (r) => <span className={Number(r.remainingDays) < 7 ? "text-red-600 font-medium" : Number(r.remainingDays) < 30 ? "text-amber-600 font-medium" : ""}>{String(r.remainingDays)}</span> },
                            { key: "progressPercentage", label: "Progress", align: "right", sortable: true, render: (r) => `${r.progressPercentage}%` },
                            { key: "priority", label: "Priority", align: "center", render: (r) => <Badge value={String(r.priority)} /> },
                            { key: "health", label: "Health", align: "center", render: (r) => <Badge value={String(r.healthStatus)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "project-managers": {
                        const res = safeArr(await apiService.getProjectManagersReport());
                        if (cancelled) return;
                        const total = res.length;
                        const active = res.filter((r) => r.completedProjects).length;
                        const avgCompletion = total ? Math.round(res.reduce((s, r) => s + Number(r.completionRate), 0) / total) : 0;
                        const avgOnTime = total ? Math.round(res.reduce((s, r) => s + Number(r.onTimeDeliveryRate), 0) / total) : 0;
                        setKpis({ totalProjectManagers: total, activeProjectManagers: active, averageCompletionRate: avgCompletion, averageOnTimeDelivery: avgOnTime });
                        setCharts([
                            { title: "Projects Managed", type: "horizontalBar", data: res.map((r) => ({ name: String(r.projectManagerName), value: Number(r.totalProjects) })) },
                            { title: "Completion Rate", type: "horizontalBar", data: res.map((r) => ({ name: String(r.projectManagerName), value: Number(r.completionRate) })) },
                            { title: "Performance Rating Distribution", type: "donut", data: ["Excellent", "Good", "Average"].map((rt) => ({ name: rt, value: res.filter((r) => r.rating === rt).length })) },
                        ]);
                        setTableCols([
                            { key: "projectManagerName", label: "Manager", sortable: true },
                            { key: "totalProjects", label: "Projects", align: "right", sortable: true },
                            { key: "completedProjects", label: "Completed", align: "right", sortable: true },
                            { key: "delayedProjects", label: "Delayed", align: "right", sortable: true },
                            { key: "completionRate", label: "Completion %", align: "right", sortable: true, render: (r) => `${r.completionRate}%` },
                            { key: "onTimeRate", label: "On-Time %", align: "right", sortable: true, render: (r) => `${r.onTimeDeliveryRate}%` },
                            { key: "avgProgress", label: "Avg Progress", align: "right", sortable: true, render: (r) => `${r.averageProjectProgress}%` },
                            { key: "totalBudget", label: "Total Budget", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.totalBudget)) },
                            { key: "rating", label: "Rating", align: "center", render: (r) => <Badge value={String(r.rating)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "jobs": {
                        const res = safeArr(await apiService.getProjectJobsReport());
                        if (cancelled) return;
                        const total = res.length;
                        const pending = res.filter((r) => r.status === "Pending").length;
                        const inProgress = res.filter((r) => r.status === "In Progress").length;
                        const completed = res.filter((r) => r.status === "Completed").length;
                        const delayed = res.filter((r) => r.status === "Delayed").length;
                        const avgProgress = total ? Math.round(res.reduce((s, r) => s + Number(r.progress), 0) / total) : 0;
                        const totalCost = res.reduce((s, r) => s + Number(r.actualCost), 0);
                        setKpis({ totalJobs: total, pendingJobs: pending, inProgressJobs: inProgress, completedJobs: completed, delayedJobs: delayed, averageProgress: avgProgress, totalJobCost: totalCost, averageCompletionTime: 48 });
                        setCharts([
                            { title: "Job Status Distribution", type: "donut", data: [{ name: "Pending", value: pending }, { name: "In Progress", value: inProgress }, { name: "Completed", value: completed }, { name: "Delayed", value: delayed }] },
                            { title: "Jobs by Project", type: "horizontalBar", data: Object.entries(res.reduce<Record<string, number>>((acc, r) => { const k = String(r.projectName); acc[k] = (acc[k] || 0) + 1; return acc; }, {})).map(([name, value]) => ({ name, value: Number(value) })) },
                            { title: "Jobs by Priority", type: "horizontalBar", data: ["Low", "Medium", "High", "Critical"].map((p) => ({ name: p, value: res.filter((r) => r.priority === p).length })) },
                            //   { title: "Monthly Job Completion Trend", type: "line", data: monthlyTrend.map((m) => ({ name: m.month, value: m.jobs })) },
                        ]);
                        setTableCols([
                            { key: "jobName", label: "Job", sortable: true },
                            { key: "projectName", label: "Project", sortable: true },
                            { key: "phaseName", label: "Phase", sortable: true },
                            { key: "vendorName", label: "Vendor", sortable: true },
                            { key: "priority", label: "Priority", align: "center", render: (r) => <Badge value={String(r.priority)} /> },
                            { key: "status", label: "Status", align: "center", render: (r) => <Badge value={String(r.status)} /> },
                            { key: "progress", label: "Progress", align: "right", sortable: true, render: (r) => `${r.progress}%` },
                            { key: "estimatedHours", label: "Est. Hrs", align: "right", sortable: true },
                            { key: "actualHours", label: "Act. Hrs", align: "right", sortable: true },
                            { key: "actualCost", label: "Cost", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.actualCost)) },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "vendors": {
                        const res = safeArr(await apiService.getProjectVendorPerformanceReport());
                        if (cancelled) return;
                        const total = res.length;
                        const active = res.filter((r) => Number(r.assignedJobs) > 0).length;
                        const avgCompletion = total ? Math.round(res.reduce((s, r) => s + Number(r.completionRate), 0) / total) : 0;
                        const totalInvoice = res.reduce((s, r) => s + Number(r.invoiceValue), 0);
                        const totalQuotation = res.reduce((s, r) => s + Number(r.quotationValue), 0);
                        const top = res.reduce((a, b) => (Number(a.completionRate) > Number(b.completionRate) ? a : b), res[0] || { name: "--" });
                        setKpis({ totalVendors: total, activeVendors: active, averageCompletionRate: avgCompletion, totalInvoiceAmount: totalInvoice, totalQuotationAmount: totalQuotation, topPerformingVendor: top.name });
                        setCharts([
                            { title: "Vendor Completion Rate", type: "horizontalBar", data: res.map((r) => ({ name: String(r.name), value: Number(r.completionRate) })) },
                            { title: "Jobs by Vendor", type: "horizontalBar", data: res.map((r) => ({ name: String(r.name), value: Number(r.assignedJobs) })) },
                            { title: "Vendor Performance Grade", type: "donut", data: ["A", "B", "C", "D"].map((g) => ({ name: g, value: res.filter((r) => r.rating === g).length })) },
                            { title: "Quotation vs Invoice Amount", type: "stackedBar", data: res.map((r) => ({ name: String(r.name), quotation: Number(r.quotationValue), invoice: Number(r.invoiceValue) })), series: [{ key: "quotation", name: "Quotation", color: "#2563eb" }, { key: "invoice", name: "Invoice", color: "#0ea5a4" }] },
                        ]);
                        setTableCols([
                            { key: "name", label: "Vendor", sortable: true },
                            { key: "category", label: "Category", sortable: true },
                            { key: "assignedJobs", label: "Assigned", align: "right", sortable: true },
                            { key: "completedJobs", label: "Completed", align: "right", sortable: true },
                            { key: "pendingJobs", label: "Pending", align: "right", sortable: true },
                            { key: "delayedJobs", label: "Delayed", align: "right", sortable: true },
                            { key: "completionRate", label: "Completion %", align: "right", sortable: true, render: (r) => `${r.completionRate}%` },
                            { key: "quotationValue", label: "Quotation", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.quotationValue)) },
                            { key: "invoiceValue", label: "Invoice", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.invoiceValue)) },
                            { key: "rating", label: "Rating", align: "center", render: (r) => <Badge value={String(r.rating)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "cost-analysis": {
                        const res = safeArr(await apiService.getProjectCostAnalysisReport());
                        if (cancelled) return;
                        const totalBudget = res.reduce((s, r) => s + Number(r.projectBudget), 0);
                        const totalActual = res.reduce((s, r) => s + Number(r.actualJobCost), 0);
                        const remaining = res.reduce((s, r) => s + Number(r.remainingBudget), 0);
                        const over = res.filter((r) => r.overBudget).length;
                        const avgBudget = totalBudget ? Math.round((totalActual / totalBudget) * 100) : 0;
                        const totalInvoice = res.reduce((s, r) => s + Number(r.invoicedAmount), 0);
                        setKpis({ totalBudget, totalActualCost: totalActual, remainingBudget: remaining, overBudgetProjects: over, budgetUtilization: avgBudget, totalInvoiceAmount: totalInvoice });
                        setCharts([
                            { title: "Budget vs Actual Cost", type: "stackedBar", data: res.map((r) => ({ name: String(r.projectName), budget: Number(r.projectBudget), actual: Number(r.actualJobCost) })), series: [{ key: "budget", name: "Budget", color: "#2563eb" }, { key: "actual", name: "Actual", color: "#dc2626" }] },
                            { title: "Budget Variance", type: "waterfall", data: res.map((r) => ({ name: String(r.projectName), value: Number(r.costVariance) })) },
                            { title: "Budget Health", type: "donut", data: [{ name: "Healthy", value: res.filter((r) => !r.overBudget).length }, { name: "Over Budget", value: over }] },
                            { title: "Top Cost Projects", type: "horizontalBar", data: [...res].sort((a, b) => Number(b.actualJobCost) - Number(a.actualJobCost)).slice(0, 6).map((r) => ({ name: String(r.projectName), value: Number(r.actualJobCost) })) },
                            //   { title: "Monthly Cost Trend", type: "line", data: monthlyTrend.map((m) => ({ name: m.month, value: m.cost })) },
                        ]);
                        setTableCols([
                            { key: "projectName", label: "Project", sortable: true },
                            { key: "projectBudget", label: "Budget", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.projectBudget)) },
                            { key: "phaseBudget", label: "Phase Budget", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.phaseBudget)) },
                            { key: "estimatedJobCost", label: "Est. Job Cost", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.estimatedJobCost)) },
                            { key: "actualJobCost", label: "Actual Job Cost", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.actualJobCost)) },
                            { key: "vendorCost", label: "Vendor Cost", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.vendorCost)) },
                            { key: "invoicedAmount", label: "Invoiced", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.invoicedAmount)) },
                            { key: "remainingBudget", label: "Remaining", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.remainingBudget)) },
                            { key: "budgetUtilization", label: "Util %", align: "right", sortable: true, render: (r) => `${r.budgetUtilizationPercentage}%` },
                            { key: "budgetHealth", label: "Health", align: "center", render: (r) => <Badge value={String(r.budgetHealth)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "invoices": {
                        const res = safeArr(await apiService.getProjectInvoicesReport());
                        if (cancelled) return;
                        const total = res.length;
                        const totalAmt = res.reduce((s, r) => s + Number(r.amount), 0);
                        const totalPaid = res.reduce((s, r) => s + Number(r.paidAmount), 0);
                        const outstanding = res.reduce((s, r) => s + Number(r.balanceAmount), 0);
                        const overdue = res.filter((r) => r.overdue).length;
                        const pendingApproval = res.filter((r) => r.approvalStatus === "Pending").length;
                        setKpis({ totalInvoices: total, totalInvoiceAmount: totalAmt, totalPaidAmount: totalPaid, outstandingBalance: outstanding, overdueInvoices: overdue, pendingApproval });
                        setCharts([
                            { title: "Invoice Status", type: "donut", data: ["Paid", "Partially Paid", "Pending"].map((s) => ({ name: s, value: res.filter((r) => r.status === s).length })) },
                            { title: "Approval Status", type: "donut", data: ["Approved", "Pending"].map((s) => ({ name: s, value: res.filter((r) => r.approvalStatus === s).length })) },
                            { title: "Invoice vs Paid Amount", type: "stackedBar", data: res.map((r) => ({ name: String(r.invoiceNumber), invoice: Number(r.amount), paid: Number(r.paidAmount) })), series: [{ key: "invoice", name: "Invoice", color: "#2563eb" }, { key: "paid", name: "Paid", color: "#16a34a" }] },
                            { title: "Outstanding Balance by Project", type: "horizontalBar", data: Object.entries(res.reduce<Record<string, number>>((acc, r) => { const k = String(r.projectName); acc[k] = (acc[k] || 0) + Number(r.balanceAmount); return acc; }, {})).map(([name, value]) => ({ name, value: Number(value) })) },
                        ]);
                        setTableCols([
                            { key: "invoiceNumber", label: "Invoice #", sortable: true },
                            { key: "projectName", label: "Project", sortable: true },
                            { key: "clientName", label: "Client", sortable: true },
                            { key: "vendorName", label: "Vendor", sortable: true },
                            { key: "amount", label: "Amount", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.amount)) },
                            { key: "paidAmount", label: "Paid", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.paidAmount)) },
                            { key: "balanceAmount", label: "Balance", align: "right", sortable: true, render: (r) => <span className={Number(r.balanceAmount) > 0 ? "text-amber-600 font-medium" : ""}>{fmtCurrency(Number(r.balanceAmount))}</span> },
                            { key: "overdueDays", label: "Overdue Days", align: "right", sortable: true, render: (r) => Number(r.overdueDays) > 0 ? <span className="text-red-600 font-medium">{String(r.overdueDays)}</span> : "0" },
                            { key: "status", label: "Status", align: "center", render: (r) => <Badge value={String(r.status)} /> },
                            { key: "approvalStatus", label: "Approval", align: "center", render: (r) => <Badge value={String(r.approvalStatus)} /> },
                            { key: "paymentHealth", label: "Payment Health", align: "center", render: (r) => <Badge value={String(r.paymentHealth)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "resources": {
                        const res = safeArr(await apiService.getProjectResourcesReport());
                        if (cancelled) return;
                        const total = res.length;
                        const active = res.filter((r) => Number(r.assignedJobs) > 0).length;
                        const avgUtil = total ? Math.round(res.reduce((s, r) => s + Number(r.utilization), 0) / total) : 0;
                        const overloaded = res.filter((r) => r.overloaded).length;
                        const under = res.filter((r) => Number(r.utilization) < 50).length;
                        const avgProd = total ? Math.round(res.reduce((s, r) => s + Number(r.productivity), 0) / total) : 0;
                        setKpis({ totalResources: total, activeResources: active, averageUtilization: avgUtil, overloadedResources: overloaded, underUtilizedResources: under, averageProductivity: avgProd });
                        setCharts([
                            { title: "Resource Utilization", type: "horizontalBar", data: res.map((r) => ({ name: String(r.resourceName), value: Number(r.utilizationPercentage) })) },
                            //   { title: "Utilization Status", type: "donut", data: [{ name: "Overloaded", value: overloaded }, { name: "Optimal", value: res.filter((r) => !r.overloaded && Number(r.utilizationPercentage) >= 50).length }, { name: "Under Utilized", value: under }] },
                            //   { title: "Monthly Utilization Trend", type: "line", data: monthlyTrend.map((m) => ({ name: m.month, value: 40 + m.progress / 2 })) },
                            { title: "Estimated vs Actual Hours", type: "stackedBar", data: res.map((r) => ({ name: String(r.resourceName), estimated: Number(r.estimatedHours), actual: Number(r.actualHours) })), series: [{ key: "estimated", name: "Estimated", color: "#2563eb" }, { key: "actual", name: "Actual", color: "#f59e0b" }] },
                        ]);
                        setTableCols([
                            { key: "resourceName", label: "Resource", sortable: true },
                            { key: "role", label: "Role", sortable: true },
                            { key: "teamName", label: "Team", sortable: true },
                            { key: "assignedJobs", label: "Assigned", align: "right", sortable: true },
                            { key: "completedJobs", label: "Completed", align: "right", sortable: true },
                            { key: "pendingJobs", label: "Pending", align: "right", sortable: true },
                            { key: "delayedJobs", label: "Delayed", align: "right", sortable: true },
                            { key: "estimatedHours", label: "Est. Hrs", align: "right", sortable: true },
                            { key: "actualHours", label: "Act. Hrs", align: "right", sortable: true },
                            { key: "utilization", label: "Utilization", align: "right", sortable: true, render: (r) => <span className={Number(r.utilization) > 90 ? "text-red-600 font-medium" : ""}>{String(r.utilizationPercentage)}%</span> },
                            { key: "productivity", label: "Productivity", align: "right", sortable: true, render: (r) => `${r.productivityPercentage}%` },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "workload": {
                        const res = safeArr(await apiService.getProjectWorkloadReport());
                        if (cancelled) return;
                        const total = res.length;
                        const busy = res.filter((r) => r.status === "Busy").length;
                        const overloaded = res.filter((r) => r.overloaded).length;
                        const underloaded = res.filter((r) => r.underloaded).length;
                        const avgUtil = total ? Math.round(res.reduce((s, r) => s + Number(r.capacityUtilization), 0) / total) : 0;
                        const remainingCap = res.reduce((s, r) => s + Math.max(0, Number(r.capacity) - Number(r.actualHours)), 0);
                        setKpis({ totalResources: total, busyResources: busy, overloadedResources: overloaded, underloadedResources: underloaded, averageCapacityUtilization: avgUtil, remainingCapacity: remainingCap });
                        setCharts([
                            { title: "Workload by Resource", type: "horizontalBar", data: res.map((r) => ({ name: String(r.resourceName), value: Number(r.capacityUtilization) })) },
                            //   { title: "Workload Status", type: "donut", data: [{ name: "Overloaded", value: overloaded }, { name: "Busy", value: busy }, { name: "Underloaded", value: underloaded }] },
                            { title: "Pending vs Active Jobs", type: "stackedBar", data: res.map((r) => ({ name: String(r.resourceName), direct: Number(r.directJobs), led: Number(r.ledJobs) })), series: [{ key: "direct", name: "Direct", color: "#2563eb" }, { key: "led", name: "Team Lead", color: "#0ea5a4" }] },
                            //   { title: "Weekly Workload Trend", type: "line", data: monthlyTrend.slice(0, 8).map((m) => ({ name: m.month, value: 50 + m.progress / 3 })) },
                        ]);
                        setTableCols([
                            { key: "name", label: "Resource", sortable: true },
                            { key: "role", label: "Role", sortable: true },
                            { key: "directJobs", label: "Direct Jobs", align: "right", sortable: true },
                            { key: "ledJobs", label: "Led Jobs", align: "right", sortable: true },
                            { key: "estimatedHours", label: "Est. Hrs", align: "right", sortable: true },
                            { key: "actualHours", label: "Act. Hrs", align: "right", sortable: true },
                            { key: "remainingHours", label: "Remaining Hrs", align: "right", sortable: true },
                            { key: "capacity", label: "Capacity", align: "right", sortable: true },
                            { key: "capacityUtilization", label: "Capacity Util %", align: "right", sortable: true, render: (r) => <span className={Number(r.capacityUtilization) > 90 ? "text-red-600 font-medium" : ""}>{String(r.capacityUtilization)}%</span> },
                            { key: "status", label: "Status", align: "center", render: (r) => <Badge value={String(r.status)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "branches": {
                        const res = safeArr(await apiService.getProjectBranchSummaryReport());
                        if (cancelled) return;
                        const total = res.length;
                        const active = res.filter((r) => r.status === "Active").length;
                        const totalBudget = res.reduce((s, r) => s + Number(r.totalBudget), 0);
                        const revenue = res.reduce((s, r) => s + Number(r.revenue), 0);
                        const outstanding = res.reduce((s, r) => s + Number(r.outstanding), 0);
                        const delayedJobs = res.reduce((s, r) => s + Number(r.delayedJobs), 0);
                        setKpis({ totalBranches: total, activeBranches: active, totalBudget, totalRevenue: revenue, outstandingAmount: outstanding, delayedJobs });
                        setCharts([
                            { title: "Revenue by Branch", type: "bar", data: res.map((r) => ({ name: String(r.name), value: Number(r.revenue) })) },
                            { title: "Branch Health", type: "donut", data: ["Healthy", "At Risk", "Critical"].map((h) => ({ name: h, value: res.filter((r) => r.health === h).length })) },
                            { title: "Projects by Branch", type: "bar", data: res.map((r) => ({ name: String(r.name), value: Number(r.projectCount) })) },
                            { title: "Job Status by Branch", type: "stackedBar", data: res.map((r) => ({ name: String(r.name), delayed: Number(r.delayedJobs), total: Number(r.jobCount) })), series: [{ key: "delayed", name: "Delayed", color: "#dc2626" }, { key: "total", name: "Total", color: "#2563eb" }] },
                        ]);
                        setTableCols([
                            { key: "name", label: "Branch", sortable: true },
                            { key: "code", label: "Code", align: "center" },
                            { key: "projectCount", label: "Projects", align: "right", sortable: true },
                            { key: "jobCount", label: "Jobs", align: "right", sortable: true },
                            { key: "totalBudget", label: "Budget", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.totalBudget)) },
                            { key: "revenue", label: "Revenue", align: "right", sortable: true, render: (r) => fmtCurrency(Number(r.revenue)) },
                            { key: "outstanding", label: "Outstanding", align: "right", sortable: true, render: (r) => <span className="text-amber-600 font-medium">{fmtCurrency(Number(r.outstanding))}</span> },
                            { key: "delayedJobs", label: "Delayed Jobs", align: "right", sortable: true },
                            { key: "avgJobProgress", label: "Avg Progress", align: "right", sortable: true, render: (r) => `${r.avgJobProgress}%` },
                            { key: "health", label: "Health", align: "center", render: (r) => <Badge value={String(r.health)} /> },
                        ]);
                        setTableRows(res);
                        break;
                    }
                    case "kpi": {
                        const res = safeObj(await apiService.getProjectKPIReport());
                        if (cancelled) return;
                        setKpis(res);
                        setCharts([
                            { title: "Budget vs Cost", type: "stackedBar", data: [{ name: "Total", budget: Number(res.totalBudget), cost: Number(res.totalCost) }], series: [{ key: "budget", name: "Budget", color: "#2563eb" }, { key: "cost", name: "Cost", color: "#dc2626" }] },
                            { title: "Project Status", type: "donut", data: [{ name: "Active", value: Number(res.activeProjects) }, { name: "Delayed", value: Number(res.delayedProjects) }, { name: "Other", value: Number(res.totalProjects) - Number(res.activeProjects) - Number(res.delayedProjects) }] },
                            //   { title: "Invoice Trend", type: "line", data: monthlyTrend.map((m) => ({ name: m.month, value: m.cost })) },
                            //   { title: "Progress Trend", type: "area", data: monthlyTrend.map((m) => ({ name: m.month, value: m.progress })) },
                        ]);
                        setGauge({ value: Number(res.overallProgress) || 0, label: "Overall Progress" });
                        setTableCols([
                            { key: "metric", label: "KPI" },
                            { key: "value", label: "Value", align: "right" },
                        ]);
                        setTableRows(Object.entries(res).map(([k, v]) => ({ metric: k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()), value: typeof v === "number" && (k.toLowerCase().includes("budget") || k.toLowerCase().includes("cost") || k.toLowerCase().includes("outstanding")) ? fmtCurrency(Number(v)) : String(v) })));
                        break;
                    }
                }
            } catch (e) {
                console.error("Report Error", e);
                showError("Failed to load report data.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();
        return () => { cancelled = true; };
    }, [activeSubTab]);

    const kpiEntries = useMemo(() => {
        if (!kpis) return [];
        return Object.entries(kpis);
    }, [kpis]);

    const formatKpiValue = (key: string, val: unknown): string => {
        const n = Number(val) || 0;
        const k = key.toLowerCase();
        if (k.includes("budget") || k.includes("cost") || k.includes("amount") || k.includes("outstanding") || k.includes("revenue") || k.includes("invoice") || k.includes("paid") || k.includes("balance") || k.includes("quotation")) {
            return fmtCompact(n);
        }
        if (k.includes("utilization") || k.includes("progress") || k.includes("rate") || k.includes("completion") || k.includes("delivery")) return `${n}%`;
        return fmtNum(n);
    };

    const activeTabLabel = subTabs.find((t) => t.id === activeSubTab)?.label || "Report";

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(e.target as Node)
            ) {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const activeTab = subTabs.find((t) => t.id === activeSubTab);
    const ActiveIcon = activeTab?.icon;

    
    return (
        <div>
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        Project Reports
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                        View, analyze, and generate comprehensive reports across all
                        modules.
                    </p>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 mt-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5 p-4">

                    {/* Left - Report Type */}
                    <div className="relative w-full md:w-80">
                        <button
                            onClick={() => setOpen(!open)}
                            className="w-full flex items-center justify-between rounded-xl
                 border border-gray-300 dark:border-slate-700
                 bg-white dark:bg-slate-900
                 px-4 py-2.5
                 hover:border-blue-500 dark:hover:border-blue-500
                 shadow-sm dark:shadow-none
                 transition
                 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-500/30"
                        >
                            <div className="flex items-center gap-3">
                                {ActiveIcon && (
                                    <ActiveIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                )}

                                <div className="text-left">
                                    <p className="text-xs text-gray-500 dark:text-slate-400">
                                        Report Type
                                    </p>

                                    <p className="text-sm font-semibold text-gray-800 dark:text-slate-100">
                                        {activeTab?.label}
                                    </p>
                                </div>
                            </div>

                            <ChevronDown
                                className={`w-5 h-5 text-gray-500 dark:text-slate-400 transition-transform ${open ? "rotate-180" : ""
                                    }`}
                            />
                        </button>

                        {open && (
                            <div className="absolute left-0 top-full mt-2 w-full overflow-hidden rounded-xl
                      border border-gray-200 dark:border-slate-700
                      bg-white dark:bg-slate-900
                      shadow-xl dark:shadow-2xl z-50">
                                {subTabs.map((tab) => {
                                    const Icon = tab.icon;
                                    const active = activeSubTab === tab.id;

                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() => {
                                                setActiveSubTab(tab.id);
                                                setOpen(false);
                                            }}
                                            className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition
                ${active
                                                    ? "bg-blue-50 dark:bg-blue-600/20 text-blue-600 dark:text-blue-400 font-medium"
                                                    : "text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                                                }`}
                                        >
                                            <Icon className="w-4 h-4" />
                                            <span>{tab.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>

                    {/* Right - Export */}
                    <button
                        onClick={() => setExportOpen(true)}
                        className="inline-flex items-center justify-center gap-2 rounded-xl
               bg-blue-600 hover:bg-blue-700
               dark:bg-blue-500 dark:hover:bg-blue-600
               px-4 py-2.5 text-white
               shadow-sm hover:shadow-md transition"
                    >
                        <Download className="w-4 h-4" />
                        Export Report
                    </button>
                </div>

                {/* KPI Cards */}
                {kpiEntries.length > 0 && (
                    <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4 mb-5 p-4">
                        {loading
                            ? Array.from({ length: 6 }).map((_, i) => <Kpi key={i} title="" value="" loading />)
                            : kpiEntries.map(([key, val], i) => (
                                <Kpi key={key} title={key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase())} value={formatKpiValue(key, val)} accent={PROGRESS_COLORS[i % PROGRESS_COLORS.length]} />
                            ))}
                    </div>
                )}

               
                {/* Charts */}
                {charts.length > 0 && (
                    <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-5 mb-5 p-4">
                        {loading
                            ? Array.from({ length: Math.min(charts.length, 6) }).map((_, i) => <ChartBlock key={i} config={{ title: "", type: "bar", data: [] }} loading />)
                            : charts.map((c, i) => <ChartBlock key={i} config={c} loading={loading} />)}
                    </div>
                )}
                 {/* Gauge + Gantt row */}
                {(gauge || ganttData.length > 0) && (
                    <div className="grid lg:grid-cols-3 gap-5 mb-5 p-4">
                        {gauge && (
                            <div className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
                                <h3 className="font-semibold text-gray-800 mb-2">{gauge.label}</h3>
                                <RadialGauge value={gauge.value} label={gauge.label} color="#2563eb" />
                            </div>
                        )}
                        {ganttData.length > 0 && (
                            <div className={`border border-gray-200 rounded-xl p-4 bg-white shadow-sm ${gauge ? "lg:col-span-2" : "lg:col-span-3"}`}>
                                <h3 className="font-semibold text-gray-800 mb-3">Project Timeline</h3>
                                <GanttChart data={ganttData} height={300} />
                            </div>
                        )}
                    </div>
                )}


                {/* Table */}
                {tableCols.length > 0 && (
                    <div className="mb-5 p-4">
                        <h3 className="text-base font-semibold text-gray-800 mb-3">{activeTabLabel} Details</h3>
                        <DataTable columns={tableCols} rows={tableRows} loading={loading} />
                    </div>
                )}

                {loading && (
                    <div className="space-y-6 animate-pulse p-4">
                        {/* KPI Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {Array.from({ length: 8 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="h-28 rounded-xl border border-gray-200 bg-gray-100"
                                >
                                    <div className="p-4 space-y-3">
                                        <div className="h-4 w-24 bg-gray-300 rounded" />
                                        <div className="h-8 w-16 bg-gray-300 rounded" />
                                    </div>
                                </div>
                            ))}
                        </div>


                        {/* Charts */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div className="h-80 rounded-xl border bg-gray-100" />
                            <div className="h-80 rounded-xl border bg-gray-100" />
                        </div>

                        {/* Table */}
                        <div className="rounded-xl border bg-white p-4">
                            <div className="space-y-3">
                                {Array.from({ length: 6 }).map((_, i) => (
                                    <div key={i} className="h-10 rounded bg-gray-100" />
                                ))}
                            </div>
                        </div>
                    </div>

                )}


                <ExportModal
                    open={exportOpen}
                    onClose={() => setExportOpen(false)}
                    reportTypes={reportTypes}
                    rows={tableRows}
                    defaultTitle={activeTabLabel}
                />
            </div>
        </div>
    );
};

export default ProjectReports;
