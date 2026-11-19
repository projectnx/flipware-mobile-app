import React from "react";

interface PhaseSkeletonProps {
  projectCount?: number;
  cardsPerProject?: number;
}

const PhaseSkeleton: React.FC<PhaseSkeletonProps> = ({
  projectCount = 2,
  cardsPerProject = 3,
}) => {
  return (
    <div className="space-y-6">
      {Array.from({ length: projectCount }).map((_, projectIdx) => (
        <div
          key={projectIdx}
          className="space-y-3 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/80 dark:bg-gray-900/50 p-4 sm:p-5 animate-pulse"
        >
          {/* Project Header Skeleton */}
          <div className="flex flex-wrap items-center gap-2.5 border-b border-gray-200 dark:border-gray-700 pb-3">
            <div className="h-9 w-9 rounded-lg bg-gray-200 dark:bg-gray-700" />

            <div className="mr-auto h-5 w-44 rounded-md bg-gray-300 dark:bg-gray-600" />

            <div className="h-5 w-16 rounded-md bg-gray-200 dark:bg-gray-700" />

            <div className="h-6 w-20 rounded-full bg-gray-200 dark:bg-gray-700" />
          </div>

          {/* Phase Cards Skeleton Grid */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: cardsPerProject }).map((_, cardIdx) => (
              <div
                key={cardIdx}
                className="flex h-full flex-col rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm"
              >
                {/* Title & Action Buttons */}
                <div className="mb-2 flex items-start justify-between gap-3">
                  <div className="h-5 w-3/5 rounded bg-gray-300 dark:bg-gray-600" />

                  <div className="flex shrink-0 gap-1">
                    <div className="h-7 w-7 rounded-lg bg-gray-100 dark:bg-gray-700" />
                    <div className="h-7 w-7 rounded-lg bg-gray-100 dark:bg-gray-700" />
                    <div className="h-7 w-7 rounded-lg bg-gray-100 dark:bg-gray-700" />
                  </div>
                </div>

                {/* Status Pill */}
                <div className="h-5 w-20 rounded-full bg-gray-100 dark:bg-gray-700" />

                {/* Metrics Box (Budget, Spent, Start Date, End Date) */}
                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-gray-50 dark:bg-gray-900 p-3">
                  <div className="space-y-1.5">
                    <div className="h-3 w-12 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-4 w-16 rounded bg-gray-300 dark:bg-gray-600" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-3 w-12 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-4 w-16 rounded bg-gray-300 dark:bg-gray-600" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-3 w-14 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-4 w-20 rounded bg-gray-300 dark:bg-gray-600" />
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-3 w-14 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-4 w-20 rounded bg-gray-300 dark:bg-gray-600" />
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-auto pt-4">
                  <div className="flex justify-between mb-1.5">
                    <div className="h-3 w-14 rounded bg-gray-200 dark:bg-gray-700" />
                    <div className="h-3 w-8 rounded bg-gray-200 dark:bg-gray-700" />
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-gray-700" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default PhaseSkeleton;
