import { useEffect } from "react";
import { router } from "expo-router";
import { useUIStore } from "../../store/ui";

// No standalone "Categories" screen — the tab just opens Home's categories
// modal (same one behind "View All") and bounces straight back.
export default function CategoriesTab() {
  const openCategoriesModal = useUIStore((s) => s.openCategoriesModal);

  useEffect(() => {
    openCategoriesModal();
    router.replace("/");
  }, []);

  return null;
}
