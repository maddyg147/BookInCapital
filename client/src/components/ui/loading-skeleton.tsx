import { Skeleton } from "@/components/ui/skeleton";

export const PropertyGridSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 12 }).map((_, index) => (
        <div key={index} className="rounded-xl overflow-hidden animate-pulse">
          <div className="aspect-[3/2] w-full bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 dark:from-gray-800 dark:via-gray-700 dark:to-gray-800 animate-shimmer" 
               style={{
                 backgroundSize: '200% 200%',
                 animation: 'shimmer 2s ease-in-out infinite'
               }} />
          <div className="p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div className="h-5 w-3/4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-md animate-pulse" />
              <div className="h-4 w-10 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-md animate-pulse" />
            </div>
            <div className="h-4 w-1/2 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-md animate-pulse" />
            <div className="h-4 w-1/3 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-md animate-pulse" />
            <div className="h-5 w-1/4 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-md animate-pulse" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const CategoryFilterSkeleton = () => {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2 mb-6">
      {Array.from({ length: 8 }).map((_, index) => (
        <div key={index} className="flex flex-col items-center min-w-0 shrink-0">
          <Skeleton className="h-6 w-6 mb-2" />
          <Skeleton className="h-3 w-12" />
        </div>
      ))}
    </div>
  );
};