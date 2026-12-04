export const InvoiceViewSkeleton = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="max-h-[92dvh] w-full max-w-4xl animate-pulse overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-3xl">

        {/* Header Skeleton */}
        <div className="px-6 py-4 border-b bg-gray-50 flex justify-between">
          <div className="space-y-2">
            <div className="h-5 w-24 bg-gray-300 rounded"></div>
            <div className="h-3 w-40 bg-gray-200 rounded"></div>
          </div>
          <div className="flex gap-2">
            <div className="h-9 w-9 bg-gray-200 rounded-lg"></div>
            <div className="h-9 w-9 bg-gray-200 rounded-lg"></div>
          </div>
        </div>

        {/* Body Skeleton */}
        <div className="p-8 space-y-6">
          {/* Invoice Info */}
          <div className="space-y-2">
            <div className="h-6 w-32 bg-gray-300 rounded"></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
          </div>

          {/* Vendor & Job */}
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-3">
              <div className="h-4 w-32 bg-gray-300 rounded"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </div>
            <div className="space-y-3">
              <div className="h-4 w-32 bg-gray-300 rounded"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </div>
          </div>

          {/* Status */}
          <div className="space-y-3">
            <div className="h-4 w-40 bg-gray-300 rounded"></div>
            <div className="grid grid-cols-2 gap-4 border rounded-lg p-4">
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
            </div>
          </div>

          {/* Amount */}
          <div className="space-y-3">
            <div className="h-4 w-40 bg-gray-300 rounded"></div>
            <div className="space-y-2 border rounded-lg p-4">
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
              <div className="h-3 bg-gray-300 rounded"></div>
              <div className="h-3 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
