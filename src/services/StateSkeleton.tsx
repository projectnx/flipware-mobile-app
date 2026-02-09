import React from "react";

interface StatsSkeletonProps {
  count?: number;
}

const StatsSkeleton: React.FC<StatsSkeletonProps> = ({ count = 4 }) => {
   const dynamicCols = count <= 2
    ? "grid-cols-1 sm:grid-cols-2"
    : count <= 4
      ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
      : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5";

  return (
        <div className={`grid ${dynamicCols} gap-6 mt-4`}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-xl shadow-sm p-6 border border-gray-200 animate-pulse"
        >
          <div className="flex items-center">
            {/* Icon skeleton */}
            <div className="flex-shrink-0">
              <div className="bg-gray-200 p-3 rounded-lg w-12 h-12" />
            </div>

            <div className="ml-4 flex-1">
              {/* Title skeleton */}
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />

              {/* Value skeleton */}
              <div className="h-7 bg-gray-300 rounded w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default StatsSkeleton;
