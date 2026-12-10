"use client";

import { useMarketplace } from "./MarketplaceProvider";

export function CarDetailActions({
  carId,
  carTitle,
}: {
  carId: string;
  carTitle: string;
}) {
  const { isFavorite, isCompared, toggleFavorite, toggleCompare, notify } =
    useMarketplace();

  const fav = isFavorite(carId);
  const comp = isCompared(carId);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      notify("Listing link copied to clipboard");
    } catch {
      notify("Copy URL from your browser address bar");
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => toggleFavorite(carId, carTitle)}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
          fav
            ? "border-rose-500 bg-rose-50 text-rose-700"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        }`}
      >
        <span>{fav ? "♥ Saved" : "♡ Save"}</span>
      </button>

      <button
        type="button"
        onClick={() => toggleCompare(carId, carTitle)}
        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
          comp
            ? "border-sky-600 bg-sky-50 text-sky-700"
            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
        }`}
      >
        <span>{comp ? "✓ In Compare" : "+ Compare"}</span>
      </button>

      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        Share
      </button>
    </div>
  );
}
