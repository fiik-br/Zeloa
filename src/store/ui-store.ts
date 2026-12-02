import { create } from 'zustand';

import type { ThemeMode } from '@/theme/tokens';

interface UiState {
  themeMode: ThemeMode;
  setThemeMode: (themeMode: ThemeMode) => void;
}

export const useUiStore = create<UiState>((set) => ({
  themeMode: 'system',
  setThemeMode: (themeMode) => set({ themeMode }),
}));
