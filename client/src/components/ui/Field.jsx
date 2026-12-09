import { cn } from "../../lib/cn";

export function Field({ label, htmlFor, error, hint, required, className, children }) {
  return (
    <div className={cn("min-w-0", className)}>
      {label ? (
        <label htmlFor={htmlFor} className="field-label">
          {label}
          {required ? <span className="ml-1 text-rose-500">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-semibold text-rose-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-ink-400">{hint}</p>
      ) : null}
    </div>
  );
}

export function Input({ invalid, className, ...props }) {
  return (
    <input
      className={cn(
        "field",
        invalid && "border-rose-300 focus:border-rose-400 focus:ring-rose-100",
        className
      )}
      {...props}
    />
  );
}

export function Select({ invalid, className, children, ...props }) {
  return (
    <select
      className={cn(
        "field appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2366776a%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%2F%3E%3C%2Fsvg%3E')] bg-[right_0.9rem_center] bg-no-repeat pr-10",
        invalid && "border-rose-300 focus:border-rose-400 focus:ring-rose-100",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ invalid, className, ...props }) {
  return (
    <textarea
      className={cn(
        "field min-h-[92px] resize-y",
        invalid && "border-rose-300 focus:border-rose-400 focus:ring-rose-100",
        className
      )}
      {...props}
    />
  );
}
