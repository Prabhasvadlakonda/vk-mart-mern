import { Link } from "react-router-dom";
import { Sprout } from "lucide-react";
import { cn } from "../lib/cn";

export default function Brand({ light = false, compact = false, to = "/" }) {
  return (
    <Link
      to={to}
      className={cn("group inline-flex shrink-0 items-center gap-2.5", compact && "gap-2")}
    >
      <span
        className={cn(
          "relative grid place-items-center rounded-2xl shadow-soft transition duration-300 group-hover:-rotate-6",
          compact ? "h-9 w-9" : "h-10 w-10 sm:h-11 sm:w-11",
          light ? "bg-brand-300 text-brand-950" : "bg-brand-700 text-brand-100"
        )}
      >
        <Sprout className={compact ? "h-4 w-4" : "h-5 w-5"} strokeWidth={2.4} />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-sun-400" />
      </span>
      <span className="leading-none">
        <span
          className={cn(
            "block font-extrabold tracking-[-0.045em]",
            compact ? "text-lg" : "text-xl sm:text-[22px]",
            light ? "text-white" : "text-ink-900"
          )}
        >
          VK MART
        </span>
        {!compact ? (
          <span
            className={cn(
              "mt-1 block text-[8px] font-extrabold uppercase tracking-[0.22em]",
              light ? "text-brand-300" : "text-brand-700"
            )}
          >
            Fresh in 10 min
          </span>
        ) : null}
      </span>
    </Link>
  );
}
