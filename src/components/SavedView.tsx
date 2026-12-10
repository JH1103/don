"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { CarListing } from "@/lib/types";
import { CarCard } from "./CarCard";
import { useMarketplace } from "./MarketplaceProvider";

export function SavedView({ allListings }: { allListings: CarListing[] }) {
  const { favorites } = useMarketplace();

  const savedCars = useMemo(
    () => allListings.filter((car) => favorites.includes(car.id)),
    [allListings, favorites]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
            Saved Vehicles
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your bookmarked cars synced with live marketplace availability and
            pricing.
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
        >
          Browse More Cars
        </Link>
      </div>

      {savedCars.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-lg font-bold text-slate-900">
            You haven&apos;t saved any vehicles yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Tap the heart icon on any car listing to track it here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Explore Marketplace
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedCars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </div>
  );
}
