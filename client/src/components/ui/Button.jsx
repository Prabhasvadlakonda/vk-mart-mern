import { Loader2 } from "lucide-react";
import { cn } from "../../lib/cn";

const VARIANTS = {
  primary:
    "bg-brand-700 text-white shadow-soft hover:bg-brand-800 active:bg-brand-900 focus-visible:ring-brand-300",
  secondary:
    "bg-brand-100 text-brand-900 hover:bg-brand-200 active:bg-brand-300 focus-visible:ring-brand-300",
  outline:
    "border border-ink-200 bg-white text-ink-800 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900 focus-visible:ring-brand-200",
  ghost:
    "bg-transparent text-ink-700 hover:bg-ink-100 active:bg-ink-200 focus-visible:ring-ink-200",
  dark: "bg-ink-900 text-white hover:bg-ink-800 active:bg-black focus-visible:ring-ink-300",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 focus-visible:ring-rose-300",
  "danger-soft":
    "bg-rose-50 text-rose-700 hover:bg-rose-100 focus-visible:ring-rose-200",
};

const SIZES = {
  xs: "h-8 gap-1.5 rounded-xl px-2.5 text-xs",
  sm: "h-9 gap-2 rounded-xl px-3.5 text-xs",
  md: "h-11 gap-2 rounded-2xl px-5 text-sm",
  lg: "h-12 gap-2.5 rounded-2xl px-7 text-sm sm:text-base",
  icon: "h-10 w-10 rounded-xl",
};

export default function Button({
  as: Tag = "button",
  variant = "primary",
  size = "md",
  loading = false,
  className,
  children,
  disabled,
  ...props
}) {
  return (
    <Tag
      className={cn(
        "inline-flex select-none items-center justify-center font-bold transition focus:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-55",
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      disabled={Tag === "button" ? disabled || loading : undefined}
      {...props}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
      {children}
    </Tag>
  );
}
