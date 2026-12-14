"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

interface ToastMessage {
  id: number;
  text: string;
}

interface MarketplaceContextValue {
  favorites: string[];
  compareIds: string[];
  isFavorite: (id: string) => boolean;
  isCompared: (id: string) => boolean;
  toggleFavorite: (id: string, title?: string) => void;
  toggleCompare: (id: string, title?: string) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
  notify: (text: string) => void;
}

const FAVORITES_KEY = "apexlane_favorites_v1";
const COMPARE_KEY = "apexlane_compare_v1";
const STORE_EVENT = "apexlane-storage-update";

function readStorageList(key: string, maxItems: number): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsedRaw = raw ? JSON.parse(raw) : null;
    return Array.isArray(parsedRaw)
      ? parsedRaw.filter((x): x is string => typeof x === "string").slice(0, maxItems)
      : [];
  } catch {
    return [];
  }
}

function writeStorageList(key: string, items: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // Ignore storage errors
  }
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const syncFromStorage = useCallback(() => {
    setFavorites(readStorageList(FAVORITES_KEY, 50));
    setCompareIds(readStorageList(COMPARE_KEY, 3));
  }, []);

  useEffect(() => {
    syncFromStorage();
    const handler = () => syncFromStorage();
    window.addEventListener("storage", handler);
    window.addEventListener(STORE_EVENT, handler);
    return () => {
      window.removeEventListener("storage", handler);
      window.removeEventListener(STORE_EVENT, handler);
    };
  }, [syncFromStorage]);

  const notify = useCallback((text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2800);
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);
  const isCompared = useCallback((id: string) => compareIds.includes(id), [compareIds]);

  const toggleFavorite = useCallback(
    (id: string, title?: string) => {
      const current = readStorageList(FAVORITES_KEY, 50);
      const exists = current.includes(id);
      const next = exists ? current.filter((item) => item !== id) : [id, ...current].slice(0, 50);
      writeStorageList(FAVORITES_KEY, next);
      setFavorites(next);
      notify(exists ? `Removed ${title ?? "vehicle"} from Saved` : `Saved ${title ?? "vehicle"} to Favorites`);
    },
    [notify]
  );

  const toggleCompare = useCallback(
    (id: string, title?: string) => {
      const current = readStorageList(COMPARE_KEY, 3);
      if (current.includes(id)) {
        const next = current.filter((item) => item !== id);
        writeStorageList(COMPARE_KEY, next);
        setCompareIds(next);
        notify(`Removed ${title ?? "vehicle"} from Compare`);
        return;
      }
      if (current.length >= 3) {
        notify("Compare tray is full (max 3 vehicles). Remove one first.");
        return;
      }
      const next = [...current, id];
      writeStorageList(COMPARE_KEY, next);
      setCompareIds(next);
      notify(`Added ${title ?? "vehicle"} to Compare (${next.length}/3)`);
    },
    [notify]
  );

  const removeCompare = useCallback((id: string) => {
    const current = readStorageList(COMPARE_KEY, 3);
    const next = current.filter((item) => item !== id);
    writeStorageList(COMPARE_KEY, next);
    setCompareIds(next);
  }, []);

  const clearCompare = useCallback(() => {
    writeStorageList(COMPARE_KEY, []);
    setCompareIds([]);
  }, []);

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      favorites,
      compareIds,
      isFavorite,
      isCompared,
      toggleFavorite,
      toggleCompare,
      removeCompare,
      clearCompare,
      notify,
    }),
    [favorites, compareIds, isFavorite, isCompared, toggleFavorite, toggleCompare, removeCompare, clearCompare, notify]
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div aria-live="polite" className="pointer-events-none fixed right-4 top-20 z-50 flex flex-col gap-2">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="rounded-xl border border-slate-700/80 bg-slate-900/95 px-4 py-2.5 text-sm font-medium text-white shadow-xl backdrop-blur-md"
            >
              {toast.text}
            </div>
          ))}
        </div>
      )}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used inside MarketplaceProvider");
  }
  return ctx;
}
