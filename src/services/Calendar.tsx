const CalendarSkeleton = () => (
  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700 animate-pulse">
    <div className="h-5 w-56 bg-gray-200 dark:bg-gray-700 rounded mb-4" />
    <div className="grid grid-cols-7 gap-3 h-[500px]">
      {Array.from({ length: 35 }).map((_, i) => (
        <div key={i} className="bg-gray-200 dark:bg-gray-700 rounded-md" />
      ))}
    </div>
  </div>
);

export default CalendarSkeleton;