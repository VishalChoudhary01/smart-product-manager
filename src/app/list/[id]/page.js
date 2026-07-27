"use client";

import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { FiArrowLeft, FiPlus, FiSearch, FiSliders, FiShoppingCart } from "react-icons/fi";
import { addItem, editItem, deleteItem, toggleItemPurchased } from "../../../store/itemsSlice";
import { editList } from "../../../store/listsSlice";
import { getCheapestSource, getItemTotal, getListTotal } from "../../../utils/priceEngine";
import Button from "../../../components/ui/Button";
import Modal from "../../../components/ui/Modal";
import ToggleSwitch from "../../../components/ui/ToggleSwitch";
import EmptyState from "../../../components/ui/EmptyState";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";
import ItemForm from "../../../components/forms/ItemForm";
import ItemCard from "../../../components/layout/ItemCard";

export default function ListDetails() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  const listId = params.id;
  const highlightId = searchParams.get("highlight");

  // Redux Slices
  const list = useSelector((state) => state.lists.byId[listId]);
  const itemsById = useSelector((state) => state.items.byId);
  const itemIds = useSelector((state) => state.items.allIds);

  // Component States
  const [localSearch, setLocalSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // 'all' | 'pending' | 'purchased'
  const [sortBy, setSortBy] = useState("name"); // 'name' | 'price' | 'quantity'
  const [sortOrder, setSortOrder] = useState("asc"); // 'asc' | 'desc'

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editItemObj, setEditItemObj] = useState(null);
  const [deleteItemId, setDeleteItemId] = useState(null);

  // If list doesn't exist, redirect or show error
  if (!list) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center select-none animate-in fade-in duration-300">
        <div className="w-14 h-14 bg-red-50 dark:bg-red-950/20 text-danger rounded-2xl flex items-center justify-center mb-4">
          <FiShoppingCart className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-text-primary mb-1">List Not Found</h2>
        <p className="text-sm text-text-secondary mb-6 max-w-xs">
          The shopping list you are trying to view does not exist or has been deleted.
        </p>
        <Button onClick={() => router.push("/")} size="sm">
          Return to Dashboard
        </Button>
      </div>
    );
  }

  // Get items belonging to this list
  const listItems = itemIds
    .map((id) => itemsById[id])
    .filter((item) => item && item.listId === listId);

  // Totals calculations
  const totalCost = getListTotal(listItems);
  const totalCount = listItems.length;
  const purchasedCount = listItems.filter((i) => i.isPurchased).length;
  const pendingCount = totalCount - purchasedCount;

  // Filter & Search
  const filteredItems = listItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(localSearch.toLowerCase().trim());
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "pending" && !item.isPurchased) ||
      (filterStatus === "purchased" && item.isPurchased);
    return matchesSearch && matchesStatus;
  });

  // Sorting helper
  const sortedItems = [...filteredItems].sort((a, b) => {
    let comparison = 0;
    if (sortBy === "name") {
      comparison = a.name.localeCompare(b.name);
    } else if (sortBy === "price") {
      comparison = getItemTotal(a) - getItemTotal(b);
    } else if (sortBy === "quantity") {
      comparison = a.quantity - b.quantity;
    }

    return sortOrder === "asc" ? comparison : -comparison;
  });

  // Reorder: Pending Items first, Purchased Items second
  const pendingItemsGroup = sortedItems.filter((i) => !i.isPurchased);
  const purchasedItemsGroup = sortedItems.filter((i) => i.isPurchased);
  const finalOrderedItems = [...pendingItemsGroup, ...purchasedItemsGroup];

  // Handlers
  const handleAddItem = (itemValues) => {
    const newItem = {
      id: `item-${Date.now()}`,
      listId,
      isPurchased: false,
      ...itemValues,
    };
    dispatch(addItem(newItem));
    setIsAddOpen(false);
  };

  const handleEditItemSubmit = (itemValues) => {
    if (editItemObj) {
      dispatch(
        editItem({
          id: editItemObj.id,
          ...itemValues,
        })
      );
      setEditItemObj(null);
    }
  };

  const handleDeleteItemConfirm = () => {
    if (deleteItemId) {
      dispatch(deleteItem(deleteItemId));
      setDeleteItemId(null);
    }
  };

  const handleTogglePurchased = (id) => {
    dispatch(toggleItemPurchased(id));
  };

  const handleToggleDuplicatePrevention = (checked) => {
    dispatch(
      editList({
        ...list,
        duplicateToggle: checked,
      })
    );
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Header section with back navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 select-none pb-4 border-b border-border">
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push("/")}
            className="p-2 h-9 w-9 hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl"
            title="Go back to Dashboard"
          >
            <FiArrowLeft className="w-5 h-5 shrink-0" />
          </Button>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-text-primary">
              {list.name}
            </h1>
            <p className="text-xs sm:text-sm text-text-secondary mt-1">
              Estimated Total: <span className="font-extrabold text-primary">${totalCost.toFixed(2)}</span>
              {" • "}
              Items: {totalCount} ({pendingCount} pending, {purchasedCount} purchased)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          {/* List duplicate toggle */}
          <div className="bg-surface border border-border px-3.5 py-1.5 rounded-xl flex items-center gap-3 text-xs font-semibold">
            <span>List Duplicates</span>
            <ToggleSwitch
              checked={!!list.duplicateToggle}
              onChange={handleToggleDuplicatePrevention}
            />
          </div>
          <Button onClick={() => setIsAddOpen(true)} size="sm" icon={FiPlus}>
            Add Item
          </Button>
        </div>
      </div>

      {/* Control panel: Search, filters, sorting */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 border border-border/80 bg-surface rounded-2xl shadow-2xs">
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary/70 w-4 h-4" />
          <input
            type="text"
            placeholder="Search items in this list..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            className="w-full bg-slate-100/80 dark:bg-slate-900/80 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl pl-10 pr-4 py-2 text-xs font-medium text-text-primary placeholder:text-text-secondary/60 outline-none transition-all duration-200 shadow-2xs"
          />
        </div>

        {/* Filters and Sorting */}
        <div className="flex flex-wrap items-center gap-3 select-none">
          {/* Filter Status Selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-text-secondary font-bold">Status:</span>
            <div className="flex bg-slate-100 dark:bg-slate-900/90 p-1 rounded-xl border border-border/80">
              {["all", "pending", "purchased"].map((st) => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-3 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer capitalize ${
                    filterStatus === st
                      ? "bg-primary text-white shadow-xs"
                      : "text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Sort By Selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-text-secondary font-bold">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-2.5 py-1.5 bg-slate-100/80 dark:bg-slate-900/80 border border-border rounded-xl text-text-primary font-bold text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
            >
              <option value="name">Name</option>
              <option value="price">Est. Price</option>
              <option value="quantity">Quantity</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="px-2.5 py-1.5 border border-border bg-slate-100/80 dark:bg-slate-900/80 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl text-text-secondary hover:text-text-primary font-extrabold text-[10px] text-center cursor-pointer uppercase transition-colors"
              title={`Sort order: ${sortOrder === "asc" ? "Ascending" : "Descending"}`}
            >
              {sortOrder}
            </button>
          </div>
        </div>
      </div>

      {/* Items List Section */}
      <div className="flex flex-col gap-3 min-h-[250px]">
        {finalOrderedItems.length === 0 ? (
          <EmptyState
            icon={FiShoppingCart}
            title={localSearch ? "No matching products" : "Your shopping list is empty"}
            description={
              localSearch
                ? "Try searching for another item or clear your search term."
                : "Add some items to get live cheapest price comparisons from popular stores."
            }
            actionLabel={localSearch ? null : "Add Product"}
            onAction={localSearch ? null : () => setIsAddOpen(true)}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {finalOrderedItems.map((item) => {
              const isHighlighted = item.id === highlightId;
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl transition-all duration-305 ${
                    isHighlighted
                      ? "ring-2 ring-primary ring-offset-2 dark:ring-offset-slate-900 shadow-md scale-[1.01]"
                      : ""
                  }`}
                >
                  <ItemCard
                    item={item}
                    onTogglePurchased={handleTogglePurchased}
                    onEdit={setEditItemObj}
                    onDelete={setDeleteItemId}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals & Dialogs */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add Product Item">
        <ItemForm
          listId={listId}
          onSubmit={handleAddItem}
          onCancel={() => setIsAddOpen(false)}
          submitLabel="Add Item"
        />
      </Modal>

      <Modal isOpen={!!editItemObj} onClose={() => setEditItemObj(null)} title="Edit Product Item">
        {editItemObj && (
          <ItemForm
            listId={listId}
            itemId={editItemObj.id}
            initialValues={editItemObj}
            onSubmit={handleEditItemSubmit}
            onCancel={() => setEditItemObj(null)}
            submitLabel="Save Changes"
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteItemId}
        onClose={() => setDeleteItemId(null)}
        onConfirm={handleDeleteItemConfirm}
        title="Delete Product Item?"
        message="Are you sure you want to delete this item? This product will be permanently removed from this shopping list."
      />
    </div>
  );
}
