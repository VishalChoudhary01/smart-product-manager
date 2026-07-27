"use client";

export default function Card({
  children,
  className = "",
  onClick,
  hoverable = false,
  ...props
}) {
  const cardStyles = `bg-card border border-border rounded-2xl p-5 shadow-xs transition-all duration-200 ${
    hoverable
      ? "hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer select-none"
      : ""
  } ${className}`;

  if (onClick) {
    return (
      <div
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onClick(e);
          }
        }}
        tabIndex={0}
        role="button"
        className={`${cardStyles} text-left w-full block`}
        {...props}
      >
        {children}
      </div>
    );
  }

  return (
    <div className={cardStyles} {...props}>
      {children}
    </div>
  );
}
