"use client";

import { motion } from "motion/react";
import { FiEdit, FiTrash2, FiExternalLink } from "react-icons/fi";
import { getCheapestSource, getItemTotal } from "../../utils/priceEngine";
import Button from "../ui/Button";
import Badge from "../ui/Badge";

export default function ItemCard({ item, onTogglePurchased, onEdit, onDelete }) {
  const cheapest = getCheapestSource(item.priceSources);
  const total = getItemTotal(item);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border rounded-2xl bg-card transition-all duration-200 ${
        item.isPurchased
          ? "opacity-60 border-border/60 bg-slate-50/40 dark:bg-slate-900/30"
          : "border-border/80 shadow-2xs hover:shadow-md hover:border-indigo-400/40 dark:hover:border-indigo-500/30"
      }`}
    >
      <div className="flex items-start gap-3.5 flex-1 min-w-0">
        {/* Custom Styled Checkbox Button */}
        <button
          type="button"
          onClick={() => onTogglePurchased(item.id)}
          className={`mt-0.5 h-5 w-5 shrink-0 rounded-lg border transition-all duration-200 flex items-center justify-center cursor-pointer ${
            item.isPurchased
              ? "bg-primary border-primary text-white shadow-xs scale-105"
              : "border-border hover:border-primary/50 bg-slate-100/70 dark:bg-slate-800/80 text-transparent"
          }`}
          aria-label={item.isPurchased ? "Mark as pending" : "Mark as purchased"}
        >
          <svg className="w-3.5 h-3.5 stroke-[3]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </button>

        {/* Content Details */}
        <div className="flex flex-col flex-1 min-w-0 select-none">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`font-bold text-text-primary text-sm sm:text-base break-all ${
                item.isPurchased ? "line-through text-text-secondary/70 font-medium" : ""
              }`}
            >
              {item.name}
            </span>
            <Badge variant="indigo" size="sm" className="shrink-0">
              {item.quantity} {item.unit}(s)
            </Badge>
          </div>

          {/* Pricing detail */}
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {item.priceSources && item.priceSources.length > 0 ? (
              <>
                <span className="text-xs text-text-secondary">
                  Cheapest Source:{" "}
                  <span className="font-bold text-text-primary">{cheapest.store}</span> ($
                  {Number(cheapest.price || 0).toFixed(2)})
                </span>
                {cheapest.url && (
                  <a
                    href={cheapest.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-primary dark:text-indigo-400 font-bold hover:underline bg-indigo-50/80 dark:bg-indigo-950/60 border border-indigo-100 dark:border-indigo-900/40 px-2 py-0.5 rounded-md"
                  >
                    Link <FiExternalLink className="w-3 h-3" />
                  </a>
                )}
              </>
            ) : (
              <span className="text-xs text-text-secondary/60 italic">No pricing details</span>
            )}
          </div>
        </div>
      </div>

      {/* Math Total Pricing and Actions */}
      <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0 border-t sm:border-t-0 border-border/50 pt-3 sm:pt-0">
        <div className="flex flex-col sm:items-end select-none">
          <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
            Est. Subtotal
          </span>
          <span
            className={`text-base font-black tracking-tight mt-0.5 ${
              item.isPurchased ? "text-text-secondary/70 font-semibold" : "text-primary dark:text-indigo-300"
            }`}
          >
            $
            {total.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 h-9 w-9 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-border/50"
            onClick={() => onEdit(item)}
            title="Edit item details"
          >
            <FiEdit className="w-4 h-4 text-text-secondary hover:text-primary dark:hover:text-indigo-400 transition-colors" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="p-2 h-9 w-9 rounded-xl bg-red-50/80 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-100/50 dark:border-red-900/30"
            onClick={() => onDelete(item.id)}
            title="Delete item"
          >
            <FiTrash2 className="w-4 h-4 text-red-500 dark:text-red-400 hover:text-red-600 transition-colors" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
