"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatCurrency } from "@/lib/format";
import type {
  BodyType,
  CarListing,
  FuelType,
  ListingStatus,
  SellerType,
  SortOption,
  TransmissionType,
} from "@/lib/types";
import { CarCard } from "./CarCard";

const BODY_TYPES: Array<BodyType | "all"> = [
  "all",
  "Sedan",
  "SUV",
  "Coupe",
  "Wagon",
  "Truck",
  "Convertible",
];

const FUEL_TYPES: Array<FuelType | "all"> = [
  "all",
  "Electric",
  "Hybrid",
  "Petrol",
  "Diesel",
];

const TRANSMISSIONS: Array<TransmissionType | "all"> = [
  "all",
  "Automatic",
  "Manual",
];

export function MarketplaceBrowser({
  initialListings,
}: {
  initialListings: CarListing[];
}) {
  const [query, setQuery] = useState("");
  const [make, setMake] = useState("all");
  const [bodyType, setBodyType] = useState<BodyType | "all">("all");
  const [fuelType, setFuelType] = useState<FuelType | "all">("all");
  const [transmission, setTransmission] = useState<TransmissionType | "all">(
    "all"
  );
  const [sellerType, setSellerType] = useState<SellerType | "all">("all");
  const [statusFilter, setStatusFilter] = useState<ListingStatus | "all">(
    "all"
  );
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [minYear, setMinYear] = useState<string>("");
  const [maxMileage, setMaxMileage] = useState<string>("");
  const [sort, setSort] = useState<SortOption>("featured");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const uniqueMakes = useMemo(() => {
    const set = new Set(initialListings.map((car) => car.make));
    return ["all", ...Array.from(set).sort()];
  }, [initialListings]);

  const filteredListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    const maxP = maxPrice ? Number(maxPrice) : undefined;
    const minY = minYear ? Number(minYear) : undefined;
    const maxM = maxMileage ? Number(maxMileage) : undefined;

    const matching = initialListings.filter((car) => {
      if (statusFilter !== "all" && car.status !== statusFilter) return false;
      if (make !== "all" && car.make !== make) return false;
      if (bodyType !== "all" && car.bodyType !== bodyType) return false;
      if (fuelType !== "all" && car.fuelType !== fuelType) return false;
      if (transmission !== "all" && car.transmission !== transmission)
        return false;
      if (sellerType !== "all" && car.sellerType !== sellerType) return false;
      if (maxP !== undefined && !Number.isNaN(maxP) && car.price > maxP)
        return false;
      if (minY !== undefined && !Number.isNaN(minY) && car.year < minY)
        return false;
      if (maxM !== undefined && !Number.isNaN(maxM) && car.mileage > maxM)
        return false;

      if (q) {
        const text = [
          car.title,
          car.make,
          car.model,
          car.trim,
          car.location,
          car.sellerName,
          car.fuelType,
          car.bodyType,
          String(car.year),
        ]
          .join(" ")
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });

    return [...matching].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "mileage-asc":
          return a.mileage - b.mileage;
        case "year-desc":
          return b.year - a.year || a.price - b.price;
        case "newest":
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case "featured":
        default:
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [
    initialListings,
    query,
    make,
    bodyType,
    fuelType,
    transmission,
    sellerType,
    statusFilter,
    maxPrice,
    minYear,
    maxMileage,
    sort,
  ]);

  const activeFilterCount =
    (make !== "all" ? 1 : 0) +
    (bodyType !== "all" ? 1 : 0) +
    (fuelType !== "all" ? 1 : 0) +
    (transmission !== "all" ? 1 : 0) +
    (sellerType !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (minYear ? 1 : 0) +
    (maxMileage ? 1 : 0);

  const resetAllFilters = () => {
    setQuery("");
    setMake("all");
    setBodyType("all");
    setFuelType("all");
    setTransmission("all");
    setSellerType("all");
    setStatusFilter("all");
    setMaxPrice("");
    setMinYear("");
    setMaxMileage("");
    setSort("featured");
  };

  const dealerCount = initialListings.filter(
    (c) => c.sellerType === "dealer"
  ).length;
  const privateCount = initialListings.filter(
    (c) => c.sellerType === "private"
  ).length;

  return (
    <div>
      {/* Hero Showroom Search Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(56,189,248,0.18),_transparent_50%),radial-gradient(circle_at_bottom_left,_rgba(14,165,233,0.12),_transparent_45%)]"
        />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
                <span>Verified Dealerships &amp; Private Owners</span>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Find your next drive,{" "}
                <span className="text-sky-400">priced transparently.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
                Browse inspected vehicles from certified dealerships and vetted
                private sellers. Compare specs side-by-side, estimate monthly
                payments, and book a test drive in minutes.
              </p>

              {/* Hero Search Input */}
              <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path
                      strokeLinecap="round"
                      d="m20 20-3.5-3.5"
                    />
                  </svg>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search make, model, city, EV, or trim (e.g. Porsche, Austin, Manual)..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-900/90 py-3.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-400 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
                  />
                </div>
                <Link
                  href="/sell"
                  className="inline-flex items-center justify-center rounded-xl bg-sky-500 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400"
                >
                  List Your Car
                </Link>
              </div>

              {/* Quick Filter Pills */}
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSellerType("all")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    sellerType === "all"
                      ? "bg-white text-slate-950"
                      : "border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  All Sellers ({initialListings.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSellerType("dealer")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    sellerType === "dealer"
                      ? "bg-sky-500 text-slate-950"
                      : "border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  Certified Dealers ({dealerCount})
                </button>
                <button
                  type="button"
                  onClick={() => setSellerType("private")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    sellerType === "private"
                      ? "bg-emerald-400 text-slate-950"
                      : "border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  Private Owners ({privateCount})
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFuelType((prev) =>
                      prev === "Electric" ? "all" : "Electric"
                    )
                  }
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    fuelType === "Electric"
                      ? "bg-amber-400 text-slate-950"
                      : "border border-slate-700 bg-slate-900/80 text-slate-300 hover:border-slate-500"
                  }`}
                >
                  ⚡ Electric Only
                </button>
              </div>
            </div>

            {/* Hero Spotlight Card */}
            <div className="hidden lg:col-span-5 lg:block">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 backdrop-blur-md">
                <div className="overflow-hidden rounded-xl bg-slate-950">
                  <img
                    src="/cars/porsche-911.svg"
                    alt="Featured Showroom Vehicle"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                      Marketplace Spotlight
                    </p>
                    <p className="text-base font-bold text-white">
                      Instant Financing &amp; Test Drives
                    </p>
                  </div>
                  <Link
                    href="/compare"
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
                  >
                    Compare Tool →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Inventory Section */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Body Style Quick Bar + Sort Controls */}
        <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {BODY_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setBodyType(type)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  bodyType === type
                    ? "bg-slate-950 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {type === "all" ? "All Body Styles" : type}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 lg:hidden"
            >
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-sky-600 px-1.5 py-0.5 text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
              <span>Sort:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-900 focus:border-sky-500 focus:outline-none"
              >
                <option value="featured">Featured First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="mileage-asc">Lowest Mileage</option>
                <option value="year-desc">Newest Year</option>
                <option value="newest">Recently Listed</option>
              </select>
            </label>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Filters Sidebar */}
          <aside
            className={`lg:col-span-3 ${
              mobileFiltersOpen ? "block" : "hidden lg:block"
            }`}
          >
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-sm font-bold text-slate-950">
                  Filter Inventory
                </h2>
                {(activeFilterCount > 0 || query) && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-xs font-semibold text-sky-600 hover:text-sky-700"
                  >
                    Reset all
                  </button>
                )}
              </div>

              <div className="mt-4 space-y-4">
                {/* Make */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Make
                  </label>
                  <select
                    value={make}
                    onChange={(e) => setMake(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                  >
                    {uniqueMakes.map((m) => (
                      <option key={m} value={m}>
                        {m === "all" ? "All Makes" : m}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Seller Type */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Seller Type
                  </label>
                  <select
                    value={sellerType}
                    onChange={(e) =>
                      setSellerType(e.target.value as SellerType | "all")
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                  >
                    <option value="all">Dealers &amp; Private Sellers</option>
                    <option value="dealer">Verified Dealers Only</option>
                    <option value="private">Private Sellers Only</option>
                  </select>
                </div>

                {/* Fuel Type */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Fuel / Powertrain
                  </label>
                  <select
                    value={fuelType}
                    onChange={(e) =>
                      setFuelType(e.target.value as FuelType | "all")
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                  >
                    {FUEL_TYPES.map((fuel) => (
                      <option key={fuel} value={fuel}>
                        {fuel === "all" ? "Any Powertrain" : fuel}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Transmission */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Transmission
                  </label>
                  <select
                    value={transmission}
                    onChange={(e) =>
                      setTransmission(
                        e.target.value as TransmissionType | "all"
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                  >
                    {TRANSMISSIONS.map((t) => (
                      <option key={t} value={t}>
                        {t === "all" ? "Any Transmission" : t}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Max Price */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Max Price
                  </label>
                  <select
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                  >
                    <option value="">No Price Limit</option>
                    <option value="40000">Up to $40,000</option>
                    <option value="60000">Up to $60,000</option>
                    <option value="85000">Up to $85,000</option>
                    <option value="120000">Up to $120,000</option>
                    <option value="160000">Up to $160,000</option>
                  </select>
                </div>

                {/* Min Year & Max Mileage */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Min Year
                    </label>
                    <select
                      value={minYear}
                      onChange={(e) => setMinYear(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                    >
                      <option value="">Any</option>
                      <option value="2025">2025+</option>
                      <option value="2024">2024+</option>
                      <option value="2023">2023+</option>
                      <option value="2022">2022+</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      Max Miles
                    </label>
                    <select
                      value={maxMileage}
                      onChange={(e) => setMaxMileage(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                    >
                      <option value="">Any</option>
                      <option value="5000">&lt; 5,000</option>
                      <option value="10000">&lt; 10,000</option>
                      <option value="20000">&lt; 20,000</option>
                      <option value="50000">&lt; 50,000</option>
                    </select>
                  </div>
                </div>

                {/* Listing Status */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Availability
                  </label>
                  <select
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as ListingStatus | "all")
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                  >
                    <option value="all">All Statuses</option>
                    <option value="available">Available Now</option>
                    <option value="reserved">Reserved</option>
                    <option value="sold">Sold</option>
                  </select>
                </div>
              </div>
            </div>
          </aside>

          {/* Listings Grid */}
          <div className="lg:col-span-9">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-600">
                Showing{" "}
                <span className="font-bold text-slate-950">
                  {filteredListings.length}
                </span>{" "}
                {filteredListings.length === 1 ? "vehicle" : "vehicles"}
                {maxPrice && (
                  <span className="ml-1 text-slate-500">
                    under {formatCurrency(Number(maxPrice))}
                  </span>
                )}
              </p>
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                  <span>Search: &ldquo;{query}&rdquo;</span>
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>

            {filteredListings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <p className="text-lg font-bold text-slate-900">
                  No vehicles match your current filters
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Try widening your price, mileage, or body style criteria.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredListings.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
