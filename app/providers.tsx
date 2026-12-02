'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { usePortfolioStore } from '@/lib/store';

function UiSync() {
  const theme = usePortfolioStore((s) => s.theme);
  // Load persisted UI settings after mount (store uses skipHydration).
  useEffect(() => { usePortfolioStore.persist.rehydrate(); }, []);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', usePortfolioStore.getState().theme === 'dark');
  }, [theme]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      <UiSync />
      {children}
    </QueryClientProvider>
  );
}
