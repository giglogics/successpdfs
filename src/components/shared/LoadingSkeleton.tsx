export function CardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="h-44 bg-cream-200" />
      <div className="p-5 space-y-3">
        <div className="h-3 bg-cream-200 rounded w-1/3" />
        <div className="h-4 bg-cream-200 rounded w-4/5" />
        <div className="h-4 bg-cream-200 rounded w-3/5" />
        <div className="h-3 bg-cream-200 rounded w-full" />
        <div className="h-3 bg-cream-200 rounded w-2/3" />
        <div className="flex justify-between items-center pt-2">
          <div className="h-6 bg-cream-200 rounded w-16" />
          <div className="h-8 bg-cream-200 rounded w-24" />
        </div>
      </div>
    </div>
  );
}

export function BlogCardSkeleton() {
  return (
    <div className="card animate-pulse">
      <div className="h-48 bg-cream-200" />
      <div className="p-6 space-y-3">
        <div className="h-3 bg-cream-200 rounded w-1/4" />
        <div className="h-5 bg-cream-200 rounded w-5/6" />
        <div className="h-5 bg-cream-200 rounded w-4/6" />
        <div className="h-3 bg-cream-200 rounded w-full" />
        <div className="h-3 bg-cream-200 rounded w-3/4" />
      </div>
    </div>
  );
}
