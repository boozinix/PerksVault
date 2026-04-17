import React, { createContext, useContext, useState, useCallback } from 'react';

type BreakpointOverride = 'auto' | 'mobile' | 'desktop';

interface BreakpointCtx {
  override: BreakpointOverride;
  setOverride: (v: BreakpointOverride) => void;
  toggle: () => void;
}

export const BreakpointContext = createContext<BreakpointCtx>({
  override: 'auto',
  setOverride: () => {},
  toggle: () => {},
});

export function BreakpointProvider({ children }: { children: React.ReactNode }) {
  const [override, setOverride] = useState<BreakpointOverride>('auto');

  const toggle = useCallback(() => {
    setOverride(prev => {
      if (prev === 'auto') return 'mobile';
      if (prev === 'mobile') return 'desktop';
      return 'auto';
    });
  }, []);

  return (
    <BreakpointContext.Provider value={{ override, setOverride, toggle }}>
      {children}
    </BreakpointContext.Provider>
  );
}

export function useBreakpointOverride() {
  return useContext(BreakpointContext);
}
