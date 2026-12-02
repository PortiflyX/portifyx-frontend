import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Currency = 'THB' | 'USD';
export type Theme = 'light' | 'dark';

interface PortfolioUIState {
  isBalanceMasked: boolean;
  toggleBalanceMasking: () => void;
  activeCurrency: Currency;
  setCurrency: (currency: Currency) => void;
  activeExchangeFilter: string;
  setExchangeFilter: (filter: string) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  dateFormat: 'BE' | 'CE';
  setDateFormat: (f: 'BE' | 'CE') => void;
  language: 'th' | 'en'; // stored only; UI strings are Thai for now
  setLanguage: (l: 'th' | 'en') => void;
  hideSmallBalances: boolean;
  setHideSmallBalances: (v: boolean) => void;
}

// Persisted in localStorage. `skipHydration` avoids SSR mismatches; Providers calls persist.rehydrate() on mount.
export const usePortfolioStore = create<PortfolioUIState>()(
  persist(
    (set) => ({
      isBalanceMasked: false,
      toggleBalanceMasking: () => set((s) => ({ isBalanceMasked: !s.isBalanceMasked })),
      activeCurrency: 'THB',
      setCurrency: (activeCurrency) => set({ activeCurrency }),
      activeExchangeFilter: 'All',
      setExchangeFilter: (activeExchangeFilter) => set({ activeExchangeFilter }),
      theme: 'light',
      setTheme: (theme) => set({ theme }),
      dateFormat: 'BE',
      setDateFormat: (dateFormat) => set({ dateFormat }),
      language: 'th',
      setLanguage: (language) => set({ language }),
      hideSmallBalances: true,
      setHideSmallBalances: (hideSmallBalances) => set({ hideSmallBalances }),
    }),
    {
      name: 'portifyx-ui',
      skipHydration: true,
      partialize: (s) => ({
        isBalanceMasked: s.isBalanceMasked, activeCurrency: s.activeCurrency, theme: s.theme,
        dateFormat: s.dateFormat, language: s.language, hideSmallBalances: s.hideSmallBalances,
      }),
    },
  ),
);
