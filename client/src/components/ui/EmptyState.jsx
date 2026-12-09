import { cn } from "../../lib/cn";

export default function EmptyState({
  emoji = "🧺",
  title,
  description,
  action,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-4xl border border-dashed border-ink-200 bg-white/70 px-6 py-14 text-center",
        className
      )}
    >
      <div className="relative mb-5 grid h-24 w-24 place-items-center rounded-full bg-brand-50 text-5xl">
        <span aria-hidden>{emoji}</span>
        <span className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-sun-300" />
        <span className="absolute -bottom-2 -left-2 h-4 w-4 rounded-full bg-brand-200" />
      </div>
      <h3 className="text-xl font-extrabold text-ink-900">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-sm text-sm leading-6 text-ink-500">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
