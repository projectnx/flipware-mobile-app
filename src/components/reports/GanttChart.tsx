import { useMemo } from "react";

export type GanttItem = {
  name: string;
  start: number;
  end: number;
  completed?: number;
  status?: string;
};

type Props = {
  data: GanttItem[];
  height?: number;
};

const STATUS_COLORS: Record<string, string> = {
  Completed: "#16a34a",
  Active: "#2563eb",
  Delayed: "#dc2626",
  Pending: "#9ca3af",
  "On Schedule": "#16a34a",
  Critical: "#dc2626",
  Healthy: "#16a34a",
  "At Risk": "#f59e0b",
};

const GanttChart = ({ data, height = 320 }: Props) => {
  const { minTs, maxTs, span } = useMemo(() => {
    if (!data.length) return { minTs: 0, maxTs: 0, span: 1 };
    const starts = data.map((d) => d.start);
    const ends = data.map((d) => d.end);
    const minTs = Math.min(...starts);
    const maxTs = Math.max(...ends);
    return { minTs, maxTs, span: Math.max(1, maxTs - minTs) };
  }, [data]);

  const monthTicks = useMemo(() => {
    if (!data.length) return [];
    const ticks: { ts: number; label: string }[] = [];
    const d = new Date(minTs);
    d.setDate(1);
    while (d.getTime() <= maxTs) {
      ticks.push({
        ts: d.getTime(),
        label: d.toLocaleString("en-US", { month: "short", year: "2-digit" }),
      });
      d.setMonth(d.getMonth() + 1);
    }
    return ticks;
  }, [minTs, maxTs, data.length]);

  if (!data.length) {
    return (
      <div className="h-[280px] flex items-center justify-center text-gray-400 text-sm">
        No timeline data available
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <div style={{ minWidth: 720 }}>
        {/* Header months */}
        <div className="relative h-8 ml-44 border-b border-gray-200">
          {monthTicks.map((t, i) => {
            const left = ((t.ts - minTs) / span) * 100;
            return (
              <div
                key={i}
                className="absolute top-1 text-[10px] text-gray-500 -translate-x-1/2"
                style={{ left: `${left}%` }}
              >
                {t.label}
              </div>
            );
          })}
        </div>

        {/* Rows */}
        <div style={{ height }} className="relative overflow-y-auto">
          {data.map((item, i) => {
            const left = ((item.start - minTs) / span) * 100;
            const width = Math.max(1.5, ((item.end - item.start) / span) * 100);
            const completed = Math.max(0, Math.min(100, item.completed || 0));
            const color = STATUS_COLORS[item.status || ""] || "#2563eb";
            return (
              <div
                key={i}
                className="flex items-center border-b border-gray-50 hover:bg-blue-50/30"
                style={{ height: Math.max(34, height / data.length) }}
              >
                <div className="w-32 sm:w-44 pr-2 sm:pr-3 truncate text-xs text-gray-600 dark:text-gray-300 font-medium" title={item.name}>
                  {item.name}
                </div>
                <div className="relative flex-1 h-5">
                  <div
                    className="absolute top-0.5 h-4 rounded-md overflow-hidden bg-gray-200 dark:bg-gray-700"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  >
                    <div
                      className="h-full rounded-l-md"
                      style={{ width: `${completed}%`, background: color }}
                    />
                  </div>
                  <span
                    className="absolute top-0.5 text-[10px] font-semibold text-gray-700 dark:text-gray-200 whitespace-nowrap"
                    style={{ left: `${Math.min(left + width + 1, 90)}%` }}
                  >
                    {completed}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GanttChart;
