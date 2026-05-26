import React from "react";

interface StatsSkeletonProps {
  count?: number;
}

const StatsSkeleton: React.FC<StatsSkeletonProps> = ({ count = 6 }) => {
  return (
    <div
      className="
        mt-4
        grid gap-4
        grid-cols-2
        sm:grid-cols-3
        lg:grid-cols-4
        xl:grid-cols-5
      "
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="
            rounded-2xl p-4 sm:p-5
            border border-gray-200/70 dark:border-gray-800/60
            bg-white/80 dark:bg-gray-950/60
            backdrop-blur-xl
            shadow-[0_10px_25px_rgba(0,0,0,0.08)]
            animate-pulse
          "
        >
          {/* Top Row */}
          <div className="flex items-start justify-between gap-3">
            {/* Icon */}
            <div className="w-11 h-11 rounded-2xl bg-gray-200 dark:bg-gray-800" />

            {/* Value */}
            <div className="h-6 w-14 rounded-lg bg-gray-300 dark:bg-gray-700" />
          </div>

          {/* Label */}
          <div className="mt-4 space-y-2">
            <div className="h-3 w-4/5 rounded bg-gray-200 dark:bg-gray-800" />
            <div className="h-3 w-2/3 rounded bg-gray-200 dark:bg-gray-800" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsSkeleton;
