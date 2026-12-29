import { create } from "zustand";
import { useCartStore } from "@/stores/cartStore";

interface NotifyStore {
  isOpen: boolean;
  openNotify: () => void;
  setOpen: (open: boolean) => void;
}

export const useNotifyStore = create<NotifyStore>((set) => ({
  isOpen: false,
  openNotify: () => {
    // The cart is a dialog too; close it so only one is open at a time.
    useCartStore.getState().closeDrawer();
    set({ isOpen: true });
  },
  setOpen: (isOpen) => set({ isOpen }),
}));
