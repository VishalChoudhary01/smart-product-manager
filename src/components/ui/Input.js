"use client";

export default function Input({
  label,
  error,
  type = "text",
  id,
  className = "",
  icon: Icon,
  ...props
}) {
  return (
    <div className={`flex flex-col gap-1.5 w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="text-xs font-semibold text-text-secondary select-none">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3.5 text-text-secondary/60 pointer-events-none">
            <Icon className="w-4.5 h-4.5" />
          </div>
        )}
        <input
          id={id}
          type={type}
          className={`w-full px-3.5 py-2.5 text-sm bg-surface border rounded-xl text-text-primary placeholder:text-text-secondary/50 focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all duration-200 shadow-2xs ${
            Icon ? "pl-10" : ""
          } ${
            error
              ? "border-danger focus:border-danger focus:ring-danger/20"
              : "border-border hover:border-slate-300 dark:hover:border-slate-700"
          }`}
          {...props}
        />
      </div>
      {error && <span className="text-xs font-semibold text-danger">{error}</span>}
    </div>
  );
}
