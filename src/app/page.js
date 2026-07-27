"use client";

import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { FiPlus, FiList, FiCheckSquare, FiClock, FiDollarSign, FiSliders, FiShoppingBag, FiPlusCircle } from "react-icons/fi";
import { addList, editList, deleteList } from "../store/listsSlice";
import { toggleGlobalDuplicate } from "../store/settingsSlice";
import { getItemTotal } from "../utils/priceEngine";
import StatsCard from "../components/layout/StatsCard";
import ListCard from "../components/layout/ListCard";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import ToggleSwitch from "../components/ui/ToggleSwitch";
import EmptyState from "../components/ui/EmptyState";
import ConfirmDialog from "../components/ui/ConfirmDialog";
import ListForm from "../components/forms/ListForm";

export default function Dashboard() {
  const dispatch = useDispatch();

  // Selectors
  const listsById = useSelector((state) => state.lists.byId);
  const listIds = useSelector((state) => state.lists.allIds);
  const itemsById = useSelector((state) => state.items.byId);
  const itemIds = useSelector((state) => state.items.allIds);
  const globalDuplicateToggle = useSelector((state) => state.settings.globalDuplicateToggle);

  // Modal & Dialog States
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editListObj, setEditListObj] = useState(null);
  const [deleteListId, setDeleteListId] = useState(null);

  // Core Math Metrics
  const totalLists = listIds.length;
  const totalItems = itemIds.length;

  const itemsArray = itemIds.map((id) => itemsById[id]).filter(Boolean);
  const purchasedItems = itemsArray.filter((item) => item.isPurchased).length;
  const pendingItems = totalItems - purchasedItems;

  const totalEstimatedCost = itemsArray.reduce((sum, item) => sum + getItemTotal(item), 0);

  // List Handlers
  const handleCreateList = ({ name, duplicateToggle }) => {
    const newList = {
      id: `list-${Date.now()}`,
      name,
      duplicateToggle,
    };
    dispatch(addList(newList));
    setIsCreateOpen(false);
  };

  const handleEditListSubmit = ({ name, duplicateToggle }) => {
    if (editListObj) {
      dispatch(
        editList({
          id: editListObj.id,
          name,
          duplicateToggle,
        })
      );
      setEditListObj(null);
    }
  };

  const handleDeleteListConfirm = () => {
    if (deleteListId) {
      dispatch(deleteList(deleteListId));
      setDeleteListId(null);
    }
  };

  const handleToggleLocalDuplicate = (listId, checked) => {
    const list = listsById[listId];
    if (list) {
      dispatch(
        editList({
          ...list,
          duplicateToggle: checked,
        })
      );
    }
  };

  // Pre-calculate per-list stats for grid display
  const getListStats = (listId) => {
    const listItems = itemsArray.filter((item) => item.listId === listId);
    const count = listItems.length;
    const purchased = listItems.filter((item) => item.isPurchased).length;
    const pending = count - purchased;
    const cost = listItems.reduce((sum, item) => sum + getItemTotal(item), 0);
    return { count, purchased, pending, cost };
  };

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Welcome & Dashboard Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-text-primary">
            Product Manager Dashboard
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            A Smart Todo List & Price Engine for Product Managers
          </p>
        </div>
        <Button onClick={() => setIsCreateOpen(true)} className="shrink-0 self-start md:self-auto" icon={FiPlus}>
          Create Shopping List
        </Button>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Lists"
          value={totalLists}
          description="Active shopping lists"
          icon={FiList}
          iconBgColor="bg-blue-50 dark:bg-blue-950/40"
          iconTextColor="text-blue-600 dark:text-blue-400"
        />
        <StatsCard
          title="Total Products"
          value={totalItems}
          description="Items across all lists"
          icon={FiCheckSquare}
          iconBgColor="bg-indigo-50 dark:bg-indigo-950/40"
          iconTextColor="text-indigo-600 dark:text-indigo-400"
        />
        <StatsCard
          title="Pending Items"
          value={pendingItems}
          description={`${purchasedItems} items purchased`}
          icon={FiClock}
          iconBgColor="bg-amber-50 dark:bg-amber-950/40"
          iconTextColor="text-amber-600 dark:text-amber-400"
        />
        <StatsCard
          title="Total Est. Cost"
          value={`₹${totalEstimatedCost.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`}
          description="Combined estimated budget"
          icon={FiDollarSign}
          iconBgColor="bg-emerald-50 dark:bg-emerald-950/40"
          iconTextColor="text-emerald-600 dark:text-emerald-400"
        />
      </div>

      {/* Controls & Rules */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border border-border bg-surface rounded-2xl">
        <div className="flex items-center gap-3 select-none">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-text-secondary">
            <FiSliders className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold text-text-primary">Global Safeguard</span>
            <span className="text-xs text-text-secondary">
              Prevent duplicate product names across all lists
            </span>
          </div>
        </div>
        <ToggleSwitch
          checked={globalDuplicateToggle}
          onChange={() => dispatch(toggleGlobalDuplicate())}
        />
      </div>

      {/* Shopping Lists Grid Section */}
      <div>
        <div className="flex items-center justify-between mb-4 select-none">
          <div className="flex items-center gap-2">
            <FiShoppingBag className="w-5 h-5 text-primary dark:text-indigo-400" />
            <h2 className="text-base font-extrabold text-text-primary uppercase tracking-wider">
              Shopping Buckets & Lists
            </h2>
            <span className="text-xs font-bold text-text-secondary bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full">
              {totalLists}
            </span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCreateOpen(true)}
            icon={FiPlusCircle}
            className="text-xs border-dashed hover:border-primary"
          >
            Add Bucket List
          </Button>
        </div>

        {listIds.length === 0 ? (
          <EmptyState
            icon={FiShoppingBag}
            title="No shopping bucket lists found"
            description="Create your first shopping bucket list to start organizing items and comparing store prices."
            actionLabel="Create Bucket List"
            onAction={() => setIsCreateOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {listIds.map((listId) => {
              const list = listsById[listId];
              const stats = getListStats(listId);
              return (
                <ListCard
                  key={listId}
                  list={list}
                  itemsCount={stats.count}
                  pendingCount={stats.pending}
                  purchasedCount={stats.purchased}
                  estimatedCost={stats.cost}
                  onToggleDuplicate={handleToggleLocalDuplicate}
                  onEdit={setEditListObj}
                  onDelete={setDeleteListId}
                />
              );
            })}

            {/* Quick Add New Bucket List Card */}
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="flex flex-col items-center justify-center gap-3 p-6 border-2 border-dashed border-border hover:border-primary/60 dark:hover:border-indigo-500/60 rounded-2xl bg-surface/40 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-all duration-200 min-h-[220px] group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 text-primary dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xs">
                <FiPlusCircle className="w-6 h-6" />
              </div>
              <div className="flex flex-col text-center">
                <span className="text-sm font-extrabold text-text-primary group-hover:text-primary transition-colors">
                  Create New Bucket
                </span>
                <span className="text-xs text-text-secondary mt-1">
                  Add a list to start tracking items & prices
                </span>
              </div>
            </button>
          </div>
        )}
      </div>

      {/* Modals & Dialogs */}
      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Create New Shopping List">
        <ListForm onSubmit={handleCreateList} onCancel={() => setIsCreateOpen(false)} submitLabel="Create List" />
      </Modal>

      <Modal isOpen={!!editListObj} onClose={() => setEditListObj(null)} title="Edit Shopping List">
        {editListObj && (
          <ListForm
            initialValues={editListObj}
            onSubmit={handleEditListSubmit}
            onCancel={() => setEditListObj(null)}
            submitLabel="Save Changes"
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteListId}
        onClose={() => setDeleteListId(null)}
        onConfirm={handleDeleteListConfirm}
        title="Delete Shopping List?"
        message="Are you sure you want to delete this shopping list? All items inside this list will be permanently removed."
      />
    </div>
  );
}
