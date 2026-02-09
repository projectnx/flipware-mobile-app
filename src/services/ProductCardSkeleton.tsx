export const ProductCardSkeleton = () => {
  return (
    
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden animate-pulse">
      {/* Image Skeleton */}
      <div className="w-full h-60 bg-gray-200 dark:bg-gray-700" />

      <div className="p-5 space-y-3">
        {/* Product Name */}
        <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded" />

        {/* Product Code */}
        <div className="h-3 w-1/2 bg-gray-200 dark:bg-gray-700 rounded" />

        {/* Price */}
        <div className="h-5 w-1/3 bg-gray-300 dark:bg-gray-600 rounded mt-2" />

        {/* Stock */}
        <div className="h-3 w-1/4 bg-gray-200 dark:bg-gray-700 rounded" />

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-5">
          <div className="w-11 h-11 bg-gray-300 dark:bg-gray-600 rounded-full" />
          <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-full" />
        </div>
      </div>
    </div>
  );
};
