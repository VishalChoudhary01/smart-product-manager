"use client";

import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { FiPlus, FiTrash2, FiLink } from "react-icons/fi";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { UNIT_OPTIONS, COMMON_STORES } from "../../constants";

export default function ItemForm({
  listId,
  itemId = null, // null for add, string for edit
  initialValues = {
    name: "",
    quantity: 1,
    unit: "piece",
    priceSources: [],
  },
  onSubmit,
  onCancel,
  submitLabel = "Save Item",
}) {
  const [name, setName] = useState(initialValues.name);
  const [quantity, setQuantity] = useState(initialValues.quantity);
  const [unit, setUnit] = useState(initialValues.unit);
  const [priceSources, setPriceSources] = useState(
    initialValues.priceSources && initialValues.priceSources.length > 0
      ? initialValues.priceSources.map((src) => ({
          store: src.store || "Amazon",
          price: src.price !== undefined ? String(src.price) : "",
          url: src.url || "",
        }))
      : [{ store: "Amazon", price: "", url: "" }]
  );

  const [nameError, setNameError] = useState("");
  const [sourcesErrors, setSourcesErrors] = useState([]);

  // Redux settings for duplicate verification
  const globalDuplicateToggle = useSelector((state) => state.settings.globalDuplicateToggle);
  const parentList = useSelector((state) => state.lists.byId[listId]);
  const allItems = useSelector((state) => state.items.allIds.map((id) => state.items.byId[id]));

  useEffect(() => {
    setName(initialValues.name);
    setQuantity(initialValues.quantity);
    setUnit(initialValues.unit);
    if (initialValues.priceSources && initialValues.priceSources.length > 0) {
      setPriceSources(
        initialValues.priceSources.map((src) => ({
          store: src.store || "Amazon",
          price: src.price !== undefined ? String(src.price) : "",
          url: src.url || "",
        }))
      );
    } else {
      setPriceSources([{ store: "Amazon", price: "", url: "" }]);
    }
    setNameError("");
    setSourcesErrors([]);
  }, [initialValues]);

  const handleAddSource = () => {
    setPriceSources([...priceSources, { store: "Amazon", price: "", url: "" }]);
  };

  const handleRemoveSource = (index) => {
    const updated = [...priceSources];
    updated.splice(index, 1);
    setPriceSources(updated);
  };

  const handleSourceChange = (index, field, value) => {
    const updated = [...priceSources];
    updated[index][field] = value;
    setPriceSources(updated);
  };

  const validate = () => {
    let isValid = true;
    setNameError("");
    const newSourceErrors = [];

    // 1. Validate Item Name
    const cleanName = name.trim();
    if (!cleanName) {
      setNameError("Item name is required.");
      isValid = false;
    } else {
      // 2. Duplicate Prevention Rules
      const normalizedNewName = cleanName.toLowerCase();

      if (globalDuplicateToggle) {
        // Global Check: across the entire app
        const isDuplicate = allItems.some(
          (item) =>
            item.id !== itemId && item.name.trim().toLowerCase() === normalizedNewName
        );
        if (isDuplicate) {
          setNameError("Duplicate detected. Global duplicate filter is active.");
          isValid = false;
        }
      } else if (parentList && parentList.duplicateToggle) {
        // Local Check: only in this list
        const isDuplicate = allItems.some(
          (item) =>
            item.listId === listId &&
            item.id !== itemId &&
            item.name.trim().toLowerCase() === normalizedNewName
        );
        if (isDuplicate) {
          setNameError(`Duplicate detected. '${parentList.name}' is set to block duplicates.`);
          isValid = false;
        }
      }
    }

    // 3. Validate Price Sources
    priceSources.forEach((src, idx) => {
      const errors = {};
      if (src.price !== "" && isNaN(Number(src.price))) {
        errors.price = "Must be a valid number.";
        isValid = false;
      } else if (src.price !== "" && Number(src.price) < 0) {
        errors.price = "Cannot be negative.";
        isValid = false;
      }
      newSourceErrors[idx] = errors;
    });

    setSourcesErrors(newSourceErrors);
    return isValid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Convert values to correct structures before submitting
    const cleanedSources = priceSources
      .filter((src) => src.price !== "" || src.url !== "")
      .map((src) => ({
        store: src.store.trim(),
        price: src.price !== "" ? Number(src.price) : 0,
        url: src.url.trim(),
      }));

    onSubmit({
      name: name.trim(),
      quantity: Number(quantity) || 1,
      unit,
      priceSources: cleanedSources,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* Name and Basic Attributes */}
      <Input
        label="Product Name"
        id="item-name-input"
        placeholder="e.g. Milk, Apples, USB Cable..."
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          if (nameError) setNameError("");
        }}
        error={nameError}
        autoFocus
      />

      <div className="grid grid-cols-2 gap-4">
        {/* Quantity */}
        <Input
          label="Quantity"
          id="item-quantity-input"
          type="number"
          min="1"
          step="any"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />

        {/* Unit Select */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="item-unit-select" className="text-xs font-semibold text-text-secondary select-none">
            Unit Type
          </label>
          <select
            id="item-unit-select"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-surface border border-border rounded-xl text-text-primary focus:border-primary focus:ring-2 focus:ring-primary/10 focus:outline-none transition-all duration-200"
          >
            {UNIT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Price Sources comparison */}
      <div className="mt-2">
        <div className="flex items-center justify-between mb-3 select-none">
          <span className="text-xs font-bold text-text-primary uppercase tracking-wider">
            Price Comparison Sources
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddSource}
            className="text-xs py-1 px-2.5 rounded-lg border-dashed"
            icon={FiPlus}
          >
            Add Store
          </Button>
        </div>

        {priceSources.length === 0 ? (
          <p className="text-xs text-text-secondary text-center py-4 bg-slate-50 dark:bg-slate-800/25 rounded-xl border border-dashed border-border select-none">
            No stores added yet. Default price will be ₹0.00.
          </p>
        ) : (
          <div className="flex flex-col gap-3 max-h-[220px] overflow-y-auto pr-1">
            {priceSources.map((src, index) => (
              <div
                key={index}
                className="flex items-start gap-2.5 p-3.5 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-border animate-in fade-in duration-200"
              >
                <div className="grid grid-cols-3 gap-2 flex-1">
                  {/* Store Name Dropdown / Custom Text */}
                  <div className="flex flex-col gap-1">
                    <select
                      value={COMMON_STORES.includes(src.store) ? src.store : "Custom"}
                      onChange={(e) => {
                        const val = e.target.value;
                        handleSourceChange(index, "store", val === "Custom" ? "" : val);
                      }}
                      className="px-2.5 py-1.5 text-xs bg-surface border border-border rounded-lg text-text-primary focus:outline-none"
                    >
                      {COMMON_STORES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                      <option value="Custom">Custom...</option>
                    </select>
                    {!COMMON_STORES.includes(src.store) && (
                      <input
                        type="text"
                        placeholder="Store name"
                        value={src.store}
                        onChange={(e) => handleSourceChange(index, "store", e.target.value)}
                        className="px-2.5 py-1 text-[11px] bg-surface border border-border rounded-md text-text-primary focus:outline-none mt-1"
                      />
                    )}
                  </div>

                  {/* Price */}
                  <div className="flex flex-col">
                    <input
                      type="text"
                      placeholder="Price (₹)"
                      value={src.price}
                      onChange={(e) => handleSourceChange(index, "price", e.target.value)}
                      className={`px-2.5 py-1.5 text-xs bg-surface border rounded-lg text-text-primary focus:outline-none ${
                        sourcesErrors[index]?.price ? "border-danger" : "border-border"
                      }`}
                    />
                    {sourcesErrors[index]?.price && (
                      <span className="text-[10px] text-danger mt-1">
                        {sourcesErrors[index].price}
                      </span>
                    )}
                  </div>

                  {/* Product URL */}
                  <div className="flex items-center bg-surface border border-border rounded-lg px-2.5 py-1.5 focus-within:border-primary">
                    <FiLink className="w-3.5 h-3.5 text-text-secondary/50 shrink-0 mr-1.5" />
                    <input
                      type="text"
                      placeholder="URL"
                      value={src.url}
                      onChange={(e) => handleSourceChange(index, "url", e.target.value)}
                      className="w-full text-xs text-text-primary bg-transparent focus:outline-none"
                    />
                  </div>
                </div>

                <Button
                  variant="ghost"
                  onClick={() => handleRemoveSource(index)}
                  className="p-1 text-danger hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg self-center"
                >
                  <FiTrash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-end gap-2.5 pt-2.5 border-t border-border mt-1">
        <Button variant="secondary" onClick={onCancel} size="sm">
          Cancel
        </Button>
        <Button type="submit" size="sm">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
