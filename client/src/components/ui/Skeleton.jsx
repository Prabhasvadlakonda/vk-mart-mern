export function ProductCardSkeleton() {
  return (
    <div className="rounded-4xl border border-ink-100 bg-white p-2.5 sm:p-3">
      <div className="skeleton aspect-square rounded-3xl" />
      <div className="space-y-2 px-1 pt-3">
        <div className="skeleton h-2.5 w-14 rounded-full" />
        <div className="skeleton h-3.5 w-4/5 rounded-full" />
        <div className="skeleton h-3.5 w-3/5 rounded-full" />
      </div>
      <div className="flex items-center justify-between px-1 py-3">
        <div className="skeleton h-4 w-16 rounded-full" />
        <div className="skeleton h-9 w-16 rounded-xl" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function PageSpinner({ label = "Loading fresh produce..." }) {
  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-4">
      <span className="relative flex h-14 w-14">
        <span className="absolute inset-0 animate-ping rounded-full bg-brand-200 opacity-70" />
        <span className="relative grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-2xl text-white">
          🥕
        </span>
      </span>
      <p className="text-sm font-semibold text-ink-500">{label}</p>
    </div>
  );
}
