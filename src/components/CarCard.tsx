"use client";

import Link from "next/link";
import {
  calculateFinancing,
  formatCurrency,
  formatMileage,
} from "@/lib/format";
import type { CarListing } from "@/lib/types";
import { useMarketplace } from "./MarketplaceProvider";

export function CarCard({ car }: { car: CarListing }) {
  const { isFavorite, isCompared, toggleFavorite, toggleCompare } =
    useMarketplace();

  const favorited = isFavorite(car.id);
  const compared = isCompared(car.id);

  const estMonthly = calculateFinancing({
    vehiclePrice: car.price,
    downPayment: Math.round(car.price * 0.1),
    tradeInValue: 0,
    apr: 6.2,
    termMonths: 60,
    salesTaxPercent: 0,
  }).monthlyPayment;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-950">
        <Link href={`/cars/${car.id}`} className="block h-full w-full">
          <img
            src={car.images[0] ?? "/cars/porsche-911.svg"}
            alt={car.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top Badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-md ${
              car.sellerType === "dealer"
                ? "bg-sky-500/90 text-white"
                : "bg-slate-900/85 text-slate-100"
            }`}
          >
            {car.sellerType === "dealer" ? "Verified Dealer" : "Private Seller"}
          </span>
          {car.status !== "available" && (
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-sm ${
                car.status === "reserved"
                  ? "bg-amber-500 text-slate-950"
                  : "bg-rose-600 text-white"
              }`}
            >
              {car.status}
            </span>
          )}
        </div>

        {/* Save / Compare Quick Actions */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavorite(car.id, car.title)}
            aria-label={favorited ? "Remove from saved" : "Save vehicle"}
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
              favorited
                ? "border-rose-400 bg-rose-500 text-white"
                : "border-white/20 bg-slate-950/70 text-white hover:bg-slate-900"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill={favorited ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 21s-7-4.35-9.33-8.6C.8 9.02 2.4 5 6.2 5c2.1 0 3.7 1.15 4.8 2.65C12.1 6.15 13.7 5 15.8 5c3.8 0 5.4 4.02 3.53 7.4C19 16.65 12 21 12 21Z"
              />
            </svg>
          </button>
        </div>

        {/* Bottom Fuel Tag */}
        <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5">
          <span className="rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-sm">
            {car.fuelType}
          </span>
          <span className="rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-medium text-slate-200 backdrop-blur-sm">
            {car.bodyType}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <Link
              href={`/cars/${car.id}`}
              className="text-base font-bold text-slate-950 transition hover:text-sky-700"
            >
              {car.title}
            </Link>
            <p className="text-xs font-medium text-slate-500">{car.trim}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-extrabold tracking-tight text-slate-950">
              {formatCurrency(car.price)}
            </p>
            <p className="text-[11px] font-medium text-slate-500">
              Est. {formatCurrency(estMonthly)}/mo
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center text-xs">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-slate-400">
              Mileage
            </span>
            <span className="font-semibold text-slate-800">
              {formatMileage(car.mileage)}
            </span>
          </div>
          <div className="border-x border-slate-200/80">
            <span className="block text-[10px] uppercase tracking-wider text-slate-400">
              Trans.
            </span>
            <span className="font-semibold text-slate-800">
              {car.transmission}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-slate-400">
              Power
            </span>
            <span className="font-semibold text-slate-800">
              {car.horsepower} hp
            </span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span className="truncate font-medium text-slate-700">
            {car.sellerName}
          </span>
          <span className="shrink-0">{car.location}</span>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
          <Link
            href={`/cars/${car.id}`}
            className="flex-1 rounded-xl bg-slate-950 px-3.5 py-2 text-center text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            View Details
          </Link>
          <button
            type="button"
            onClick={() => toggleCompare(car.id, car.title)}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              compared
                ? "border-sky-600 bg-sky-50 text-sky-700"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {compared ? "✓ Comparing" : "+ Compare"}
          </button>
        </div>
      </div>
    </article>
  );
}
