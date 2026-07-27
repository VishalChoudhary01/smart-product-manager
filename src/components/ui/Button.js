"use client";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  className = "",
  icon: Icon,
  ...props
}) {
  const baseStyles =
    "inline-flex items-center justify-center font-bold tracking-tight transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none rounded-xl select-none cursor-pointer";

  const variants = {
    primary:
      "bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 dark:from-indigo-500 dark:to-purple-500 text-white hover:opacity-95 shadow-md shadow-indigo-500/20 border border-indigo-400/20",
    secondary:
      "bg-surface text-text-primary border border-border hover:bg-slate-100/70 dark:hover:bg-slate-800/60 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700",
    danger:
      "bg-gradient-to-r from-red-600 to-rose-600 text-white hover:opacity-95 shadow-md shadow-red-500/20 border border-red-400/20",
    outline:
      "bg-transparent text-text-primary border border-border hover:bg-slate-100/60 dark:hover:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-700",
    ghost:
      "bg-transparent text-text-secondary hover:text-text-primary hover:bg-slate-100/80 dark:hover:bg-slate-800/50",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs gap-1.5",
    md: "px-4 py-2 text-sm gap-2",
    lg: "px-5 py-2.5 text-base gap-2.5",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <svg
          className="animate-spin h-4 w-4 text-current"
          fill="none"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        Icon && <Icon className="w-4 h-4 shrink-0" />
      )}
      {children}
    </button>
  );
}
