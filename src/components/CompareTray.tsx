"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMarketplace } from "./MarketplaceProvider";

export function CompareTray() {
  const pathname = usePathname();
  const { compareIds, clearCompare } = useMarketplace();

  if (compareIds.length === 0 || pathname === "/compare") {
    return null;
  }

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-2xl border border-slate-700/80 bg-slate-950/95 px-4 py-3 text-white shadow-2xl backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/20 text-xs font-bold text-sky-300">
            {compareIds.length}/3
          </span>
          <div>
            <p className="text-sm font-semibold">
              {compareIds.length}{" "}
              {compareIds.length === 1 ? "vehicle" : "vehicles"} ready to
              compare
            </p>
            <p className="text-xs text-slate-400">
              Select up to 3 listings to inspect specs side-by-side
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            Clear
          </button>
          <Link
            href="/compare"
            className="rounded-lg bg-sky-500 px-4 py-1.5 text-xs font-semibold text-slate-950 transition hover:bg-sky-400"
          >
            Compare Now
          </Link>
        </div>
      </div>
    </div>
  );
}
