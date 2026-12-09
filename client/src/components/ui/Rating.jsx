import { Star } from "lucide-react";
import { cn } from "../../lib/cn";

export default function Rating({ value = 0, count, className, showCount = false }) {
  const rounded = Number(value || 0).toFixed(1);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-brand-700 px-2 py-1 text-[10px] font-extrabold leading-none text-white shadow-sm",
        className
      )}
    >
      <span>{rounded}</span>
      <Star className="h-2.5 w-2.5 fill-sun-400 text-sun-400" />
      {showCount && count ? (
        <span className="ml-0.5 font-semibold text-brand-100">
          ({count > 999 ? `${(count / 1000).toFixed(1)}k` : count})
        </span>
      ) : null}
    </span>
  );
}
