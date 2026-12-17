import { LucideIcon } from "lucide-react";

type Props = {
  title: string;
  value: string | number;
  loading?: boolean;
  icon?: LucideIcon;
  accent?: string;
};

const Kpi = ({
  title,
  value,
  loading,
  icon: Icon,
  accent = "#2563eb",
}: Props) => {
  if (loading) {
    return (
      <div className="rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="animate-pulse">
          <div className="mb-3 h-3 w-20 rounded bg-gray-200 dark:bg-slate-700" />
          <div className="h-8 w-16 rounded bg-gray-300 dark:bg-slate-600" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="
        group
        rounded-xl
        border border-gray-200 dark:border-slate-700
        bg-white dark:bg-slate-900
        p-4
        shadow-sm
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-lg
        dark:hover:border-slate-600
      "
    >
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <div className="flex-1 min-w-0">
          <p className="truncate text-xs font-medium text-gray-500 dark:text-slate-400">
            {title || "--"}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-gray-800 dark:text-slate-100">
            {value ?? 0}
          </h3>
        </div>

        {Icon && (
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl shrink-0 transition-transform duration-300 group-hover:scale-110"
            style={{
              backgroundColor: `${accent}20`,
            }}
          >
            <Icon
              className="h-5 w-5"
              style={{
                color: accent,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Kpi;