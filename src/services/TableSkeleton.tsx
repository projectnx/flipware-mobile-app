const TableSkeleton = () => {
  return (
    <div className="mt-4 lg:hidden space-y-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="
            rounded-3xl
            border border-gray-200/70 dark:border-gray-800/60
            bg-white/80 dark:bg-gray-950/60
            backdrop-blur-xl
            shadow-[0_15px_45px_rgba(0,0,0,0.10)]
            p-4
            animate-pulse
          "
        >
          {/* Top row */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* Icon */}
              <div className="w-12 h-12 rounded-2xl bg-gray-200 dark:bg-gray-800" />

              <div className="space-y-2">
                {/* Title */}
                <div className="h-4 w-40 rounded bg-gray-200 dark:bg-gray-800" />
                {/* Sub */}
                <div className="h-3 w-28 rounded bg-gray-200 dark:bg-gray-800" />
              </div>
            </div>

            {/* Status pill */}
            <div className="h-7 w-16 rounded-full bg-gray-200 dark:bg-gray-800" />
          </div>

          {/* Divider */}
          <div className="my-4 h-px bg-gray-200/70 dark:bg-gray-800/60" />

          {/* 2 Column Info */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 w-28 rounded bg-gray-300 dark:bg-gray-700" />
            </div>

            <div className="space-y-2">
              <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 w-24 rounded bg-gray-300 dark:bg-gray-700" />
            </div>

            <div className="space-y-2">
              <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 w-32 rounded bg-gray-300 dark:bg-gray-700" />
            </div>

            <div className="space-y-2">
              <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-800" />
              <div className="h-4 w-24 rounded bg-gray-300 dark:bg-gray-700" />
            </div>
          </div>

          {/* Button row */}
          <div className="mt-5 flex gap-3">
            <div className="h-10 flex-1 rounded-2xl bg-gray-200 dark:bg-gray-800" />
            <div className="h-10 w-12 rounded-2xl bg-gray-200 dark:bg-gray-800" />
          </div>
        </div>
      ))}
    </div>
  );
};

export default TableSkeleton;
