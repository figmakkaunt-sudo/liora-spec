import { useCallback } from 'react';
import { create } from 'zustand';

/** Выезжающие панели витрины: одновременно открыта не больше одной. */
export type UiPanel = 'cart' | 'search' | 'menu';

type UiState = {
  openPanel: UiPanel | null;
  setPanelOpen: (panel: UiPanel, open: boolean) => void;
};

/** Открытость мини-корзины, поиска и мобильного меню (TECH.md §5.3.7); без persist. */
export const useUiStore = create<UiState>()((set, get) => ({
  openPanel: null,
  setPanelOpen: (panel, open) => {
    if (open) {
      set({ openPanel: panel });
    } else if (get().openPanel === panel) {
      // закрываем, только если открыта именно эта панель, а не уже другая
      set({ openPanel: null });
    }
  },
}));

/** [открыта ли панель, setOpen] — для управляемого Sheet. */
export function usePanel(panel: UiPanel): readonly [boolean, (open: boolean) => void] {
  const open = useUiStore((state) => state.openPanel === panel);
  const setOpen = useCallback(
    (next: boolean) => {
      useUiStore.getState().setPanelOpen(panel, next);
    },
    [panel],
  );
  return [open, setOpen] as const;
}
