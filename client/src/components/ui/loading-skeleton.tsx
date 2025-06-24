import { Skeleton } from "@/components/ui/skeleton";

export const PropertyGridSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {Array.from({ length: 12 }).map((_, index) => (
        <div key={index} className="rounded-xl overflow-hidden">
          <Skeleton className="aspect-[3/2] w-full" />
          <div className="p-4 space-y-2">
            <div className="flex justify-between items-start">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-10" />
            </div>
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-5 w-1/4" />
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