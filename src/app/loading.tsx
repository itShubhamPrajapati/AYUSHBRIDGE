import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 space-y-8" aria-busy="true" aria-label="Loading page content">
      <div className="flex flex-col items-center space-y-4 text-center">
        <Skeleton className="h-6 w-48 rounded-full" />
        <Skeleton className="h-12 w-3/4 max-w-lg" />
        <Skeleton className="h-6 w-1/2 max-w-md" />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 pt-8">
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-16 w-full" />
        </div>
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-16 w-full" />
        </div>
        <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-16 w-full" />
        </div>
      </div>
    </div>
  );
}
