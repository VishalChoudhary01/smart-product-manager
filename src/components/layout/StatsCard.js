"use client";

export default function StatsCard({
  title,
  value,
  icon: Icon,
  description,
  iconBgColor = "bg-indigo-50 dark:bg-indigo-950/40",
  iconTextColor = "text-primary",
  className = "",
}) {
  return (
    <div
      className={`group bg-card border border-border/80 rounded-2xl p-5 shadow-2xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700/80 flex items-center justify-between gap-4 transition-all duration-250 hover:-translate-y-0.5 ${className}`}
    >
      <div className="flex flex-col select-none overflow-hidden">
        <span className="text-[11px] font-bold text-text-secondary uppercase tracking-wider truncate">
          {title}
        </span>
        <span className="text-2xl font-black text-text-primary mt-1 tracking-tight truncate">
          {value}
        </span>
        {description && (
          <span className="text-[11px] font-medium text-text-secondary mt-1 truncate">{description}</span>
        )}
      </div>
      {Icon && (
        <div
          className={`w-12 h-12 rounded-2xl ${iconBgColor} ${iconTextColor} flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-110 transition-transform duration-250`}
        >
          <Icon className="w-5.5 h-5.5" />
        </div>
      )}
    </div>
  );
}
