"use client";

export default function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
  id,
  className = "",
}) {
  return (
    <div className={`flex items-center justify-between gap-4 ${className}`}>
      {(label || description) && (
        <div className="flex flex-col select-none">
          {label && <span className="text-sm font-semibold text-text-primary">{label}</span>}
          {description && (
            <span className="text-xs text-text-secondary mt-0.5">{description}</span>
          )}
        </div>
      )}
      <button
        id={id}
        type="button"
        onClick={() => onChange && onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-250 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary/20 ${
          checked ? "bg-primary" : "bg-slate-200 dark:bg-slate-700"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-250 ease-in-out ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
