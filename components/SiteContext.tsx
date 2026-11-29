"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

interface SiteContextValue {
  registerClearAction: (action: (() => void) | null) => () => void;
  quickExit: () => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const clearActionRef = useRef<(() => void) | null>(null);
  const lastEscapeRef = useRef<number | null>(null);

  const registerClearAction = useCallback(
    (action: (() => void) | null) => {
      clearActionRef.current = action;
      return () => {
        if (clearActionRef.current === action) clearActionRef.current = null;
      };
    },
    [],
  );

  const quickExit = useCallback(() => {
    clearActionRef.current?.();
    window.location.replace("https://google.com");
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      const now = Date.now();
      if (lastEscapeRef.current !== null && now - lastEscapeRef.current <= 1200) {
        quickExit();
      } else {
        lastEscapeRef.current = now;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [quickExit]);

  return (
    <SiteContext.Provider
      value={{ registerClearAction, quickExit }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSiteContext() {
  const context = useContext(SiteContext);
  if (!context) {
    throw new Error("useSiteContext must be used inside SiteProvider");
  }
  return context;
}
