
const PieChartSkeleton = () => {
  return (
   <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 animate-pulse">
      {/* Title */}
      <div className="h-5 w-36 bg-gray-200 dark:bg-gray-700 rounded mb-6" />

      {/* Pie */}
      <div className="flex justify-center items-center h-[300px]">
        <div className="relative w-40 h-40">
          <div className="absolute inset-0 rounded-full bg-gray-200 dark:bg-gray-700" />
          <div className="absolute inset-6 rounded-full bg-white dark:bg-gray-800" />
        </div>
      </div>

      {/* Legend */}
      <div className="flex justify-center gap-4 mt-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-300 dark:bg-gray-600" />
            <div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
};
  

export default PieChartSkeleton;