import { Minus, Plus } from "lucide-react";
import { cn } from "../../lib/cn";

export default function QtyStepper({
  qty = 1,
  onIncrement,
  onDecrement,
  disabled = false,
  size = "md",
  light = false,
  className,
  label = "quantity",
}) {
  const compact = size === "sm";
  return (
    <div
      className={cn(
        "inline-flex items-center justify-between rounded-xl font-extrabold",
        compact ? "h-9 min-w-[84px] px-1 text-xs" : "h-11 min-w-[112px] px-1.5 text-sm",
        light
          ? "bg-brand-600 text-white shadow-sm"
          : "border border-ink-200 bg-white text-ink-900",
        className
      )}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={disabled}
        aria-label={`Decrease ${label}`}
        className={cn(
          "grid place-items-center rounded-lg transition disabled:opacity-40",
          compact ? "h-7 w-7" : "h-8 w-8",
          light ? "hover:bg-brand-700" : "hover:bg-ink-100"
        )}
      >
        <Minus className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={3} />
      </button>
      <span aria-live="polite" className="min-w-5 text-center tabular-nums">
        {qty}
      </span>
      <button
        type="button"
        onClick={onIncrement}
        disabled={disabled}
        aria-label={`Increase ${label}`}
        className={cn(
          "grid place-items-center rounded-lg transition disabled:opacity-40",
          compact ? "h-7 w-7" : "h-8 w-8",
          light ? "hover:bg-brand-700" : "hover:bg-ink-100"
        )}
      >
        <Plus className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={3} />
      </button>
    </div>
  );
}
