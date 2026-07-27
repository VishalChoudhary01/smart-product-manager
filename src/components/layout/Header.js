"use client";

import { useState, useRef, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FiShoppingCart, FiSun, FiMoon, FiSearch, FiX } from "react-icons/fi";
import { setTheme } from "../../store/settingsSlice";
import { setGlobalSearchQuery } from "../../store/searchSlice";

export default function Header() {
  const dispatch = useDispatch();
  const router = useRouter();
  const theme = useSelector((state) => state.settings.theme);
  const globalSearchQuery = useSelector((state) => state.search.globalSearchQuery);

  const listsById = useSelector((state) => state.lists.byId);
  const listAllIds = useSelector((state) => state.lists.allIds);
  const itemsById = useSelector((state) => state.items.byId);
  const itemAllIds = useSelector((state) => state.items.allIds);

  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef(null);

  // Close search dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleThemeSetting = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    dispatch(setTheme(nextTheme));
  };

  // Grouped search logic
  const query = globalSearchQuery.trim().toLowerCase();
  const matchedLists = [];
  const matchedItems = [];

  if (query.length > 0) {
    // Search list names
    for (const listId of listAllIds) {
      const list = listsById[listId];
      if (list && list.name.toLowerCase().includes(query)) {
        matchedLists.push(list);
      }
    }
    // Search item names
    for (const itemId of itemAllIds) {
      const item = itemsById[itemId];
      if (item && item.name.toLowerCase().includes(query)) {
        const parentList = listsById[item.listId];
        matchedItems.push({
          ...item,
          listName: parentList ? parentList.name : "Unknown List",
        });
      }
    }
  }

  const hasResults = matchedLists.length > 0 || matchedItems.length > 0;

  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-xl border-b border-border/80 transition-colors duration-250 shadow-2xs">
      {/* Main header row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Logo and Brand */}
        <Link href="/" className="flex items-center gap-3 shrink-0 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25 group-hover:scale-105 transition-transform duration-200">
            <FiShoppingCart className="w-5 h-5" />
          </div>
          <div className="flex flex-col select-none">
            <span className="text-sm font-extrabold text-text-primary tracking-tight leading-tight group-hover:text-primary transition-colors">
              Smart Product Manager
            </span>
            <span className="text-[10px] font-bold text-primary dark:text-indigo-400 tracking-wider uppercase leading-none mt-0.5">
              Todo & Price SaaS
            </span>
          </div>
        </Link>

        {/* Global Search Bar — hidden on mobile, visible on sm+ */}
        <div ref={searchRef} className="relative flex-1 max-w-md mx-auto hidden sm:block">
          <div className="relative">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary/70 w-4 h-4" />
            <input
              type="text"
              placeholder="Search lists or items..."
              value={globalSearchQuery}
              onChange={(e) => {
                dispatch(setGlobalSearchQuery(e.target.value));
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              className="w-full bg-slate-100/80 dark:bg-slate-800/60 border border-transparent focus:border-primary/50 focus:bg-surface rounded-xl pl-10 pr-10 py-2 text-sm text-text-primary placeholder:text-text-secondary/60 outline-none focus:ring-2 focus:ring-primary/20 shadow-2xs transition-all duration-200"
            />
            {globalSearchQuery && (
              <button
                onClick={() => {
                  dispatch(setGlobalSearchQuery(""));
                  setIsOpen(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              >
                <FiX className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Dropdown — desktop */}
          {isOpen && globalSearchQuery.trim() !== "" && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-lg max-h-[350px] overflow-y-auto z-50 p-2 animate-in fade-in slide-in-from-top-2 duration-150">
              {!hasResults ? (
                <div className="py-6 text-center text-sm text-text-secondary">
                  No matching lists or items found.
                </div>
              ) : (
                <div className="flex flex-col gap-3 p-1">
                  {matchedLists.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[11px] font-bold text-primary tracking-wider uppercase select-none">
                        Shopping Lists
                      </div>
                      <div className="mt-1 flex flex-col gap-0.5">
                        {matchedLists.map((list) => (
                          <button
                            key={list.id}
                            onClick={() => {
                              router.push(`/list/${list.id}`);
                              setIsOpen(false);
                              dispatch(setGlobalSearchQuery(""));
                            }}
                            className="w-full text-left px-3 py-2 rounded-lg text-sm text-text-primary hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between"
                          >
                            <span className="font-semibold">{list.name}</span>
                            <span className="text-[10px] text-text-secondary">Navigate →</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {matchedItems.length > 0 && (
                    <div>
                      <div className="px-2 py-1 text-[11px] font-bold text-primary tracking-wider uppercase select-none">
                        Products & Items
                      </div>
                      <div className="mt-1 flex flex-col gap-0.5">
                        {matchedItems.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              router.push(`/list/${item.listId}?highlight=${item.id}`);
                              setIsOpen(false);
                              dispatch(setGlobalSearchQuery(""));
                            }}
                            className="w-full text-left px-3 py-2 rounded-lg text-sm text-text-primary hover:bg-slate-50 dark:hover:bg-slate-800/40 flex flex-col gap-0.5"
                          >
                            <div className="flex justify-between items-center w-full">
                              <span className="font-semibold">{item.name}</span>
                              <span className="text-[10px] text-text-secondary bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                                in {item.listName}
                              </span>
                            </div>
                            <span className="text-xs text-text-secondary">
                              Qty: {item.quantity} {item.unit}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleThemeSetting}
            className="w-10 h-10 rounded-xl border border-border hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-center transition-all duration-200 cursor-pointer shadow-2xs"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? (
              <FiSun className="w-4.5 h-4.5 text-amber-400 transition-transform duration-200 hover:rotate-45" />
            ) : (
              <FiMoon className="w-4.5 h-4.5 text-indigo-600 transition-transform duration-200 hover:-rotate-12" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile search bar — full width row, only on small screens */}
      <div className="block sm:hidden border-t border-border/60 bg-surface/90 backdrop-blur-xl px-4 py-2.5" ref={searchRef}>
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary/60 w-4 h-4" />
          <input
            type="text"
            placeholder="Search lists or items..."
            value={globalSearchQuery}
            onChange={(e) => {
              dispatch(setGlobalSearchQuery(e.target.value));
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            className="w-full bg-slate-100/80 dark:bg-slate-800/60 border border-transparent focus:border-primary/50 focus:bg-surface rounded-xl pl-10 pr-10 py-2.5 text-sm text-text-primary placeholder:text-text-secondary/60 outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-200"
          />
          {globalSearchQuery && (
            <button
              onClick={() => {
                dispatch(setGlobalSearchQuery(""));
                setIsOpen(false);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <FiX className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Search Dropdown — mobile */}
        {isOpen && globalSearchQuery.trim() !== "" && (
          <div className="absolute left-4 right-4 mt-2 bg-card border border-border rounded-xl shadow-xl max-h-[60vh] overflow-y-auto z-50 p-2 animate-in fade-in slide-in-from-top-2 duration-150">
            {!hasResults ? (
              <div className="py-6 text-center text-sm text-text-secondary">
                No matching lists or items found.
              </div>
            ) : (
              <div className="flex flex-col gap-3 p-1">
                {matchedLists.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[11px] font-bold text-primary tracking-wider uppercase select-none">
                      Shopping Lists
                    </div>
                    <div className="mt-1 flex flex-col gap-0.5">
                      {matchedLists.map((list) => (
                        <button
                          key={list.id}
                          onClick={() => {
                            router.push(`/list/${list.id}`);
                            setIsOpen(false);
                            dispatch(setGlobalSearchQuery(""));
                          }}
                          className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-text-primary hover:bg-slate-50 dark:hover:bg-slate-800/40 flex items-center justify-between"
                        >
                          <span className="font-semibold">{list.name}</span>
                          <span className="text-[10px] text-text-secondary">Navigate →</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {matchedItems.length > 0 && (
                  <div>
                    <div className="px-2 py-1 text-[11px] font-bold text-primary tracking-wider uppercase select-none">
                      Products & Items
                    </div>
                    <div className="mt-1 flex flex-col gap-0.5">
                      {matchedItems.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            router.push(`/list/${item.listId}?highlight=${item.id}`);
                            setIsOpen(false);
                            dispatch(setGlobalSearchQuery(""));
                          }}
                          className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-text-primary hover:bg-slate-50 dark:hover:bg-slate-800/40 flex flex-col gap-0.5"
                        >
                          <div className="flex justify-between items-center w-full">
                            <span className="font-semibold">{item.name}</span>
                            <span className="text-[10px] text-text-secondary bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">
                              in {item.listName}
                            </span>
                          </div>
                          <span className="text-xs text-text-secondary">
                            Qty: {item.quantity} {item.unit}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
