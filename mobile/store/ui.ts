import { create } from "zustand";

// Lets the "Categories" tab bar button (a different component tree than the
// Home screen) trigger Home's categories modal without routing params —
// the Categories tab just flips this flag and bounces back to Home.
interface UIState {
  categoriesModalOpen: boolean;
  openCategoriesModal: () => void;
  closeCategoriesModal: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  categoriesModalOpen: false,
  openCategoriesModal: () => set({ categoriesModalOpen: true }),
  closeCategoriesModal: () => set({ categoriesModalOpen: false }),
}));
