"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setLists } from "../../store/listsSlice";
import { setItems } from "../../store/itemsSlice";
import { setSettings } from "../../store/settingsSlice";

export default function ClientWrapper({ children }) {
  const [mounted, setMounted] = useState(false);
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.settings.theme);

  useEffect(() => {
    try {
      const savedLists = localStorage.getItem("smart_todo_lists");
      const savedItems = localStorage.getItem("smart_todo_items");
      const savedSettings = localStorage.getItem("smart_todo_settings");

      if (savedLists) {
        dispatch(setLists(JSON.parse(savedLists)));
      }
      if (savedItems) {
        dispatch(setItems(JSON.parse(savedItems)));
      }
      if (savedSettings) {
        const parsedSettings = JSON.parse(savedSettings);
        dispatch(setSettings(parsedSettings));
        if (parsedSettings.theme === "dark") {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
    } catch (err) {
      console.error("Failed to hydrate state from localStorage:", err);
    }
    setMounted(true);
  }, [dispatch]);

  useEffect(() => {
    if (mounted) {
      if (theme === "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [theme, mounted]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#090d16] flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
            <div className="w-6 h-6 rounded-md bg-indigo-600 animate-spin"></div>
          </div>
          <span className="text-sm font-medium text-slate-400">Loading Smart Manager...</span>
        </div>
      </div>
    );
  }

  return children;
}
