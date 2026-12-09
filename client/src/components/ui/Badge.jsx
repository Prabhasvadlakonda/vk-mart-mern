import { cn } from "../../lib/cn";

const TONES = {
  neutral: "bg-ink-100 text-ink-700 ring-ink-200",
  green: "bg-brand-50 text-brand-800 ring-brand-200",
  lime: "bg-lime-50 text-lime-700 ring-lime-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  sky: "bg-sky-50 text-sky-700 ring-sky-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  dark: "bg-ink-900 text-white ring-ink-800",
  white: "bg-white/90 text-ink-800 ring-white/60 backdrop-blur",
};

export default function Badge({ tone = "neutral", dot = false, className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.07em] ring-1 ring-inset",
        TONES[tone] || TONES.neutral,
        className
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
