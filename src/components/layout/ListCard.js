"use client";

import { FiEdit2, FiTrash2, FiShoppingBag, FiArrowRight } from "react-icons/fi";
import { useRouter } from "next/navigation";
import Card from "../ui/Card";
import ToggleSwitch from "../ui/ToggleSwitch";

export default function ListCard({
  list,
  itemsCount = 0,
  pendingCount = 0,
  purchasedCount = 0,
  estimatedCost = 0,
  onToggleDuplicate,
  onEdit,
  onDelete,
}) {
  const router = useRouter();

  const handleCardClick = (e) => {
    if (
      e.target.closest("button") ||
      e.target.closest("a") ||
      e.target.closest("input") ||
      e.target.closest("label")
    ) {
      return;
    }
    router.push(`/list/${list.id}`);
  };

  return (
    <Card onClick={handleCardClick} hoverable className="group flex flex-col h-full justify-between">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          {/* Icon + name */}
          <div className="flex items-center gap-3 overflow-hidden flex-1 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/30 group-hover:scale-105 transition-transform duration-200">
              <FiShoppingBag className="w-5 h-5" />
            </div>
            <div className="flex flex-col overflow-hidden min-w-0">
              <h4
                className="font-extrabold text-text-primary text-base truncate select-none group-hover:text-primary dark:group-hover:text-indigo-400 transition-colors"
                title={list.name}
              >
                {list.name}
              </h4>
              <span className="text-[10px] font-bold text-primary dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5 mt-0.5">
                Open Bucket <FiArrowRight className="w-2.5 h-2.5" />
              </span>
            </div>
          </div>

          {/* Action buttons — always visible */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Edit */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(list);
              }}
              title="Edit bucket"
              className="flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-150 cursor-pointer"
            >
              <FiEdit2 className="w-3.5 h-3.5" />
            </button>

            {/* Delete */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(list.id);
              }}
              title="Delete bucket"
              className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-200 dark:border-red-800/60 text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-all duration-150 cursor-pointer"
            >
              <FiTrash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="flex flex-col p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 rounded-xl select-none">
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
              Est. Total Cost
            </span>
            <span className="text-sm font-black text-text-primary mt-1 truncate">
              ₹
              {estimatedCost.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
          <div className="flex flex-col p-3 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/60 rounded-xl select-none">
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">
              Items (Pend/Purch)
            </span>
            <span className="text-sm font-black text-text-primary mt-1 truncate">
              {itemsCount}{" "}
              <span className="text-xs font-medium text-text-secondary">
                ({pendingCount}/{purchasedCount})
              </span>
            </span>
          </div>
        </div>
      </div>

      {/* Duplicate toggle */}
      <div className="mt-4 pt-3.5 border-t border-slate-200 dark:border-slate-700/60 flex items-center justify-between">
        <div className="flex flex-col select-none">
          <span className="text-xs font-bold text-text-primary leading-tight">List Duplicates</span>
          <span className="text-[9.5px] text-text-secondary leading-normal mt-0.5">
            Prevent matching names inside this list
          </span>
        </div>
        <ToggleSwitch
          checked={!!list.duplicateToggle}
          onChange={(checked) => onToggleDuplicate(list.id, checked)}
        />
      </div>
    </Card>
  );
}
