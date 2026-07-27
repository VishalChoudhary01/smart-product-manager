import { configureStore } from "@reduxjs/toolkit";
import listsReducer from "./listsSlice";
import itemsReducer from "./itemsSlice";
import settingsReducer from "./settingsSlice";
import searchReducer from "./searchSlice";

export const store = configureStore({
  reducer: {
    lists: listsReducer,
    items: itemsReducer,
    settings: settingsReducer,
    search: searchReducer,
  },
});

// Subscribe to store updates to persist in localStorage
if (typeof window !== "undefined") {
  store.subscribe(() => {
    const state = store.getState();
    try {
      localStorage.setItem("smart_todo_lists", JSON.stringify(state.lists));
      localStorage.setItem("smart_todo_items", JSON.stringify(state.items));
      localStorage.setItem("smart_todo_settings", JSON.stringify(state.settings));
    } catch (err) {
      console.error("Failed to save state to localStorage:", err);
    }
  });
}
