import React from 'react';

interface TabSkeletonProps {
  tabCount?: number;
  showContent?: boolean;
  contentHeight?: number;
  className?: string;
}

const TabSkeleton: React.FC<TabSkeletonProps> = ({
  tabCount = 3,
  showContent = true,
  contentHeight = 200,
  className = '',
}) => {
  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 ${className}`}>
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 px-4">
        {Array.from({ length: tabCount }).map((_, i) => (
          <div key={i} className="px-4 py-4">
            <div 
              className={`h-5 bg-gray-200 dark:bg-gray-700 rounded animate-pulse ${
                i === 0 ? 'w-24' : i === 1 ? 'w-20' : 'w-28'
              }`}
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          </div>
        ))}
      </div>

      {/* Tab Content */}
      {showContent && (
        <div className="p-6">
          <div className="space-y-4">
            {/* Content lines */}
            {Array.from({ length: 4 }).map((_, i) => (
              <div 
                key={i}
                className={`h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse ${
                  i === 0 ? 'w-3/4' : i === 1 ? 'w-full' : i === 2 ? 'w-5/6' : 'w-2/3'
                }`}
                style={{ animationDelay: `${i * 0.1 + 0.3}s` }}
              />
            ))}
            
            {/* Content blocks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              {Array.from({ length: 2 }).map((_, i) => (
                <div 
                  key={i}
                  className="h-32 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse"
                  style={{ animationDelay: `${i * 0.2 + 0.6}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TabSkeleton;
