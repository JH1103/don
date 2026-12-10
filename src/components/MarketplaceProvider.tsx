"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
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
const EMPTY_LIST: string[] = [];

const cachedSnapshots = new Map<string, { raw: string | null; parsed: string[] }>();

function readStorageList(key: string, maxItems: number): string[] {
  if (typeof window === "undefined") return EMPTY_LIST;
  try {
    const raw = window.localStorage.getItem(key);
    const prev = cachedSnapshots.get(key);
    if (prev && prev.raw === raw) {
      return prev.parsed;
    }
    const parsedRaw = raw ? JSON.parse(raw) : null;
    const parsed = Array.isArray(parsedRaw)
      ? parsedRaw.filter((x): x is string => typeof x === "string").slice(0, maxItems)
      : EMPTY_LIST;
    cachedSnapshots.set(key, { raw, parsed });
    return parsed;
  } catch {
    return EMPTY_LIST;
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

function subscribeStorage(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const favorites = useSyncExternalStore(
    subscribeStorage,
    () => readStorageList(FAVORITES_KEY, 50),
    () => EMPTY_LIST
  );

  const compareIds = useSyncExternalStore(
    subscribeStorage,
    () => readStorageList(COMPARE_KEY, 3),
    () => EMPTY_LIST
  );

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2800);
  }, []);

  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites]
  );

  const isCompared = useCallback(
    (id: string) => compareIds.includes(id),
    [compareIds]
  );

  const toggleFavorite = useCallback(
    (id: string, title?: string) => {
      const current = readStorageList(FAVORITES_KEY, 50);
      const exists = current.includes(id);
      const next = exists
        ? current.filter((item) => item !== id)
        : [id, ...current].slice(0, 50);
      writeStorageList(FAVORITES_KEY, next);
      notify(
        exists
          ? `Removed ${title ?? "vehicle"} from Saved`
          : `Saved ${title ?? "vehicle"} to Favorites`
      );
    },
    [notify]
  );

  const toggleCompare = useCallback(
    (id: string, title?: string) => {
      const current = readStorageList(COMPARE_KEY, 3);
      if (current.includes(id)) {
        writeStorageList(
          COMPARE_KEY,
          current.filter((item) => item !== id)
        );
        notify(`Removed ${title ?? "vehicle"} from Compare`);
        return;
      }
      if (current.length >= 3) {
        notify("Compare tray is full (max 3 vehicles). Remove one first.");
        return;
      }
      const next = [...current, id];
      writeStorageList(COMPARE_KEY, next);
      notify(`Added ${title ?? "vehicle"} to Compare (${next.length}/3)`);
    },
    [notify]
  );

  const removeCompare = useCallback((id: string) => {
    const current = readStorageList(COMPARE_KEY, 3);
    writeStorageList(
      COMPARE_KEY,
      current.filter((item) => item !== id)
    );
  }, []);

  const clearCompare = useCallback(() => {
    writeStorageList(COMPARE_KEY, []);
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
    [
      favorites,
      compareIds,
      isFavorite,
      isCompared,
      toggleFavorite,
      toggleCompare,
      removeCompare,
      clearCompare,
      notify,
    ]
  );

  return (
    <MarketplaceContext.Provider value={value}>
      {children}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed right-4 top-20 z-50 flex flex-col gap-2"
        >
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
