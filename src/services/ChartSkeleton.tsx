const ChartSkeleton = ({ height = 300 }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 animate-pulse">
      {/* Title */}
      <div className="h-5 w-40 bg-gray-200 dark:bg-gray-700 rounded mb-6" />

      {/* Chart Area */}
      <div
        className="flex items-end gap-3"
        style={{ height }}
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 bg-gray-200 dark:bg-gray-700 rounded"
            style={{ height: `${30 + i * 8}%` }}
          />
        ))}
      </div>
    </div>
  );
};

export default ChartSkeleton;
