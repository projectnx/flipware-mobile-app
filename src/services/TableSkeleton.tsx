const TableSkeleton = ({
  rows = 6,
  cols = 7,
  showFilter = true,
}) => {
  return (
    <div className="bg-white mt-6 dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 animate-pulse overflow-hidden">
      
      {/* Table Header */}
      <div
        className="grid gap-4 px-4 py-3  border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {Array.from({ length: cols }).map((_, i) => (
          <div
            key={i}
            className="h-4 w-3/4 bg-gray-300 dark:bg-gray-700 rounded"
          />
        ))}
      </div>

      {/* Filter Row */}
      {showFilter && (
        <div
          className="grid gap-4 px-4 py-3 border-b border-gray-200 dark:border-gray-700"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {Array.from({ length: cols }).map((_, i) => (
            <div
              key={i}
              className="h-8 bg-gray-200 dark:bg-gray-700 rounded-md"
            />
          ))}
        </div>
      )}

      {/* Table Body */}
      <div className="p-4 space-y-4">
        {Array.from({ length: rows }).map((_, r) => (
          <div
            key={r}
            className="grid gap-4"
            style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
          >
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className="h-4 bg-gray-200 dark:bg-gray-700 rounded"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TableSkeleton;
