"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  calculateFinancing,
  formatCurrency,
  formatMileage,
} from "@/lib/format";
import type { CarListing } from "@/lib/types";
import { useMarketplace } from "./MarketplaceProvider";

export function CompareView({
  allListings,
}: {
  allListings: CarListing[];
}) {
  const { compareIds, toggleCompare, removeCompare, clearCompare } =
    useMarketplace();
  const [highlightDiffs, setHighlightDiffs] = useState(true);

  const selectedCars = useMemo(
    () =>
      compareIds
        .map((id) => allListings.find((car) => car.id === id))
        .filter((car): car is CarListing => Boolean(car)),
    [compareIds, allListings]
  );

  const availableToAdd = useMemo(
    () => allListings.filter((car) => !compareIds.includes(car.id)),
    [allListings, compareIds]
  );

  const rows: Array<{
    label: string;
    getValue: (car: CarListing) => string;
  }> = [
    { label: "Asking Price", getValue: (c) => formatCurrency(c.price) },
    {
      label: "Est. Monthly (60m / 10% down)",
      getValue: (c) =>
        `${formatCurrency(
          calculateFinancing({
            vehiclePrice: c.price,
            downPayment: Math.round(c.price * 0.1),
            tradeInValue: 0,
            apr: 6.2,
            termMonths: 60,
            salesTaxPercent: 0,
          }).monthlyPayment
        )}/mo`,
    },
    { label: "Year", getValue: (c) => String(c.year) },
    { label: "Mileage", getValue: (c) => formatMileage(c.mileage) },
    {
      label: "Seller Type",
      getValue: (c) =>
        c.sellerType === "dealer"
          ? `Dealer (${c.sellerName})`
          : `Private (${c.sellerName})`,
    },
    { label: "Body Style", getValue: (c) => c.bodyType },
    { label: "Fuel / Powertrain", getValue: (c) => c.fuelType },
    { label: "Engine", getValue: (c) => c.engine },
    { label: "Horsepower", getValue: (c) => `${c.horsepower} hp` },
    { label: "0–60 mph", getValue: (c) => c.zeroToSixty },
    { label: "Range / Economy", getValue: (c) => c.rangeOrMpg },
    { label: "Transmission", getValue: (c) => c.transmission },
    { label: "Drivetrain", getValue: (c) => c.drivetrain },
    { label: "Location", getValue: (c) => c.location },
    {
      label: "Top Highlight",
      getValue: (c) => c.highlights[0] ?? "Inspected",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
            Side-by-Side Vehicle Comparison
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare up to 3 vehicles across pricing, performance, powertrain,
            and seller type.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {selectedCars.length > 1 && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={highlightDiffs}
                onChange={(e) => setHighlightDiffs(e.target.checked)}
                className="accent-sky-600"
              />
              Highlight differences
            </label>
          )}
          {selectedCars.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {selectedCars.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-lg font-bold text-slate-900">
            No vehicles selected for comparison yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Pick up to 3 cars below or click &ldquo;+ Compare&rdquo; on any
            marketplace card.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Browse Inventory
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70">
                <th className="w-48 p-4 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Specification
                </th>
                {selectedCars.map((car) => (
                  <th key={car.id} className="p-4 align-top">
                    <div className="space-y-2.5">
                      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-950">
                        <img
                          src={car.images[0] ?? "/cars/porsche-911.svg"}
                          alt={car.title}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeCompare(car.id)}
                          aria-label={`Remove ${car.title}`}
                          className="absolute right-2 top-2 rounded-full bg-slate-950/80 px-2 py-0.5 text-xs font-semibold text-white hover:bg-rose-600"
                        >
                          Remove
                        </button>
                      </div>
                      <div>
                        <Link
                          href={`/cars/${car.id}`}
                          className="text-sm font-bold text-slate-950 hover:text-sky-700"
                        >
                          {car.title}
                        </Link>
                        <p className="text-xs font-normal text-slate-500">
                          {car.trim}
                        </p>
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.map((row) => {
                const values = selectedCars.map((c) => row.getValue(c));
                const allSame =
                  values.length > 1 && values.every((v) => v === values[0]);
                const rowHighlight =
                  highlightDiffs && values.length > 1 && !allSame;

                return (
                  <tr
                    key={row.label}
                    className={rowHighlight ? "bg-sky-50/40" : "bg-white"}
                  >
                    <td className="p-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {row.label}
                    </td>
                    {selectedCars.map((car) => (
                      <td
                        key={`${car.id}-${row.label}`}
                        className="p-4 font-semibold text-slate-900"
                      >
                        {row.getValue(car)}
                      </td>
                    ))}
                  </tr>
                );
              })}
              <tr className="bg-slate-50/50">
                <td className="p-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Next Step
                </td>
                {selectedCars.map((car) => (
                  <td key={`${car.id}-cta`} className="p-4">
                    <Link
                      href={`/cars/${car.id}`}
                      className="inline-block rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      Book Test Drive / Details
                    </Link>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Quick Add More Vehicles */}
      {selectedCars.length < 3 && availableToAdd.length > 0 && (
        <section className="mt-10">
          <h2 className="text-base font-bold text-slate-950">
            Add Another Vehicle ({selectedCars.length}/3 selected)
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {availableToAdd.slice(0, 4).map((car) => (
              <div
                key={car.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {car.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatCurrency(car.price)} · {formatMileage(car.mileage)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleCompare(car.id, car.title)}
                  className="shrink-0 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  + Add
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
