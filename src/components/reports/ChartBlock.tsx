import { useEffect, useRef, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, ResponsiveContainer, Line, LineChart, Area, AreaChart,
  Legend, RadialBarChart, RadialBar,
} from "recharts";
import { DatabaseZap } from "lucide-react";

export type ChartItem = { name: string; value?: number; [k: string]: unknown };

export type ChartConfig = {
  title: string;
  type:
    | "bar" | "horizontalBar" | "line" | "area" | "pie" | "donut"
    | "waterfall" | "stackedBar" | "radialGauge" | "bubble";
  data: ChartItem[];
  series?: { key: string; name: string; color?: string }[];
  gaugeValue?: number;
  gaugeLabel?: string;
};

const COLORS = [
  "#2563eb", "#4b5563", "#0ea5a4", "#16a34a", "#f59e0b",
  "#dc2626", "#7c3aed", "#0284c7", "#475569",
];

const tooltipStyle = {
  backgroundColor: "#1f2937",
  border: "1px solid #374151",
  borderRadius: 8,
};
const labelStyle = { color: "#fff", fontWeight: 600 };
const itemStyle = { color: "#e5e7eb" };

const ChartSkeleton = () => (
  <div className="h-[280px] flex flex-col justify-between animate-pulse">
    <div className="flex items-end gap-3 h-full px-4">
      {[35, 60, 45, 80, 55, 95].map((h, i) => (
        <div key={i} style={{ height: `${h}%` }} className="flex-1 bg-gray-200 rounded-t-lg" />
      ))}
    </div>
    <div className="mt-4 space-y-2 px-2">
      <div className="h-2 bg-gray-200 rounded" />
      <div className="h-2 w-3/4 bg-gray-200 rounded" />
    </div>
  </div>
);

const PieSkeleton = () => (
  <div className="h-[280px] flex items-center justify-center animate-pulse">
    <div className="relative">
      <div className="w-40 h-40 rounded-full border-[18px] border-gray-200" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-white" />
      </div>
    </div>
  </div>
);

const EmptyState = ({ message = "No data available" }: { message?: string }) => (
  <div className="h-[280px] flex flex-col items-center justify-center text-gray-500">
    <DatabaseZap size={48} className="text-gray-300 mb-3" />
    <h4 className="font-medium">{message}</h4>
    <p className="text-sm text-gray-400 mt-1">Data will appear here once available.</p>
  </div>
);

const prepareWaterfall = (data: ChartItem[]) => {
  let running = 0;
  return data.map((item) => {
    const value = Number(item.value) || 0;
    const isTotal = (item as { isTotal?: boolean }).isTotal || (item as { type?: string }).type === "total";
    if (isTotal) {
      return { ...item, base: 0, displayValue: running, actualValue: running, type: "total" };
    }
    const prev = running;
    running += value;
    return {
      ...item,
      base: value >= 0 ? prev : running,
      displayValue: Math.abs(value),
      actualValue: value,
      type: value >= 0 ? "increase" : "decrease",
    };
  });
};

const ChartBlock = ({ config, loading }: { config: ChartConfig; loading?: boolean }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const { title, type, data = [], series, gaugeValue, gaugeLabel } = config;

  useEffect(() => {
    if (loading) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.2 }
    );
    const el = ref.current;
    if (el) observer.observe(el);
    return () => { if (el) observer.unobserve(el); };
  }, [loading]);

  const renderChart = () => {
    if (!visible) return null;
    const fmtCompact = (v: number) =>
      new Intl.NumberFormat("en-IN", { notation: "compact" }).format(v);

    switch (type) {
      case "bar":
        return (
          <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" interval={0} angle={-25} textAnchor="end" height={60} stroke="#6b7280" tick={{ fontSize: 11 }} />
            <YAxis stroke="#6b7280" tickFormatter={fmtCompact} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} itemStyle={itemStyle} formatter={(v: number) => [fmtCompact(v), "Value"]} />
            <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
          </BarChart>
        );
      case "horizontalBar":
        return (
          <BarChart layout="vertical" data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis type="number" stroke="#6b7280" tickFormatter={fmtCompact} tick={{ fontSize: 11 }} />
            <YAxis type="category" dataKey="name" width={120} stroke="#6b7280" tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} itemStyle={itemStyle} formatter={(v: number) => [fmtCompact(v), "Value"]} />
            <Bar dataKey="value" fill="#2563eb" radius={[0, 6, 6, 0]} />
          </BarChart>
        );
      case "waterfall": {
        const wd = prepareWaterfall(data);
        return (
          <BarChart data={wd} margin={{ top: 10, right: 20, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" interval={0} angle={-25} textAnchor="end" height={70} stroke="#6b7280" tick={{ fontSize: 11 }} />
            <YAxis stroke="#6b7280" tickFormatter={fmtCompact} tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={tooltipStyle}
              labelStyle={labelStyle}
              formatter={(_v: number, name: string, props: { payload?: { actualValue?: number } }) => {
                if (name === "base") return null;
                return [new Intl.NumberFormat("en-IN").format(props?.payload?.actualValue || 0), "Value"];
              }}
            />
            <Bar dataKey="base" stackId="wf" fill="transparent" />
            <Bar dataKey="displayValue" stackId="wf" radius={[5, 5, 0, 0]}>
              {wd.map((item, i) => (
                <Cell key={i} fill={item.type === "increase" ? "#22c55e" : item.type === "decrease" ? "#ef4444" : "#2563eb"} />
              ))}
            </Bar>
          </BarChart>
        );
      }
      case "stackedBar": {
        const s = series && series.length ? series : [{ key: "value", name: "Value" }];
        return (
          <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" interval={0} angle={-25} textAnchor="end" height={70} stroke="#6b7280" tick={{ fontSize: 11 }} />
            <YAxis stroke="#6b7280" tickFormatter={fmtCompact} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} itemStyle={itemStyle} formatter={(v: number) => fmtCompact(v)} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {s.map((sr, i) => (
              <Bar key={sr.key} dataKey={sr.key} name={sr.name} stackId="a" fill={sr.color || COLORS[i % COLORS.length]} radius={i === s.length - 1 ? [6, 6, 0, 0] : [0, 0, 0, 0]} />
            ))}
          </BarChart>
        );
      }
      case "line":
        return (
          <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 11 }} />
            <YAxis stroke="#6b7280" tickFormatter={fmtCompact} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} itemStyle={itemStyle} formatter={(v: number) => [fmtCompact(v), "Value"]} />
            <Line type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3} activeDot={{ r: 6 }} />
          </LineChart>
        );
      case "area":
        return (
          <AreaChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 11 }} />
            <YAxis stroke="#6b7280" tickFormatter={fmtCompact} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} itemStyle={itemStyle} formatter={(v: number) => [fmtCompact(v), "Value"]} />
            <Area type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={2} fill="url(#areaFill)" />
          </AreaChart>
        );
      case "pie":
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
              innerRadius={type === "donut" ? 50 : 0}
              paddingAngle={type === "donut" ? 2 : 0}
              label={(e: { name?: string }) => e.name || ""}
              labelLine={false}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} itemStyle={itemStyle} formatter={(v: number) => [fmtCompact(v), "Value"]} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        );
      case "radialGauge": {
        const pct = Math.max(0, Math.min(100, Math.round(gaugeValue || 0)));
        const gdata = [{ name: "g", value: pct, fill: "#2563eb" }];
        return (
          <RadialBarChart innerRadius="65%" outerRadius="100%" data={gdata} startAngle={90} endAngle={-270}>
            <RadialBar background={{ fill: "#e5e7eb" }} dataKey="value" cornerRadius={10} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} itemStyle={itemStyle} formatter={() => [`${pct}%`, gaugeLabel || "Value"]} />
          </RadialBarChart>
        );
      }
      case "bubble": {
        return (
          <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 11 }} />
            <YAxis stroke="#6b7280" tickFormatter={fmtCompact} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={labelStyle} itemStyle={itemStyle} formatter={(v: number) => [fmtCompact(v), "Value"]} />
            <Bar dataKey="value" fill="#0ea5a4" radius={[6, 6, 0, 0]} />
          </BarChart>
        );
      }
      default:
        return null;
    }
  };

  return (
    <div ref={ref} className="border border-gray-200 rounded-xl p-4 min-h-[320px] bg-white shadow-sm hover:shadow-md transition">
      <h3 className="font-semibold text-gray-800 mb-4">{title}</h3>
      {loading ? (
        type === "pie" || type === "donut" || type === "radialGauge" ? <PieSkeleton /> : <ChartSkeleton />
      ) : !data.length && type !== "radialGauge" ? (
        <EmptyState message="No chart data available" />
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          {renderChart() ?? <div />}
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default ChartBlock;
export { EmptyState };
