"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  adminLogoutAction,
  deleteListingAction,
  updateListingAction,
} from "@/app/actions";
import {
  formatCurrency,
  formatMileage,
} from "@/lib/format";
import type { CarListing, ListingStatus } from "@/lib/types";

export function DashboardClient({
  initialListings,
}: {
  initialListings: CarListing[];
}) {
  const [listings, setListings] = useState(initialListings);
  const [sellerFilter, setSellerFilter] = useState<"all" | "dealer" | "private">(
    "all"
  );
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const availableCars = listings.filter((c) => c.status === "available");
  const totalValue = availableCars.reduce((sum, c) => sum + c.price, 0);
  const soldCount = listings.filter((c) => c.status === "sold").length;
  const reservedCount = listings.filter((c) => c.status === "reserved").length;

  const filteredListings = listings.filter((c) =>
    sellerFilter === "all" ? true : c.sellerType === sellerFilter
  );

  const handleStatusChange = (id: string, status: ListingStatus) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateListingAction(id, { status });
      if (res.ok && res.data) {
        setListings((prev) =>
          prev.map((item) => (item.id === id ? res.data! : item))
        );
        setFeedback(Updated status to .);
      } else if (res.error) {
        setFeedback(res.error);
      }
    });
  };

  const handleSavePrice = (id: string) => {
    const num = Number(priceDraft);
    if (!Number.isFinite(num) || num < 1000) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await updateListingAction(id, { price: num });
      if (res.ok && res.data) {
        setListings((prev) =>
          prev.map((item) => (item.id === id ? res.data! : item))
        );
        setEditingPriceId(null);
        setFeedback(Updated asking price to .);
      } else if (res.error) {
        setFeedback(res.error);
      }
    });
  };

  const handleDelete = (id: string, title: string) => {
    if (!confirm(Delete ""? This cannot be undone.)) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteListingAction(id);
      if (res.ok) {
        setListings((prev) => prev.filter((item) => item.id !== id));
        setFeedback(Removed listing "".);
      } else if (res.error) {
        setFeedback(res.error);
      }
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            Admin only
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            Listing Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your vehicle listings. Public visitors can browse cars and
            contact you via WhatsApp.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/sell"
            className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            + Add New Car
          </Link>
          <form action={adminLogoutAction}>
            <button
              type="submit"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Log out
            </button>
          </form>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Active Listings
          </span>
          <p className="mt-2 text-3xl font-extrabold text-slate-950">
            {availableCars.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {listings.length} total listings
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Active Inventory Value
          </span>
          <p className="mt-2 text-3xl font-extrabold text-slate-950">
            {formatCurrency(totalValue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Based on available cars</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Reserved
          </span>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">
            {reservedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Awaiting completion</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Sold
          </span>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {soldCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">Marked as sold</p>
        </div>
      </div>

      {feedback && (
        <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-900">
          {feedback}
        </div>
      )}

      {/* Filter */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <h2 className="text-sm font-bold text-slate-950">
          Inventory ({filteredListings.length})
        </h2>
        <div className="flex gap-1.5">
          {(["all", "dealer", "private"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSellerFilter(type)}
              className={ounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition }
            >
              {type === "all" ? "All" : ${type}s}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <th className="p-4">Vehicle</th>
              <th className="p-4">Seller</th>
              <th className="p-4">Price</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredListings.map((car) => (
              <tr key={car.id} className="hover:bg-slate-50/60">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={car.images[0] ?? "/cars/porsche-911.svg"}
                      alt={car.title}
                      className="h-12 w-18 rounded-lg bg-slate-950 object-cover"
                    />
                    <div>
                      <Link
                        href={/cars/}
                        className="font-bold text-slate-950 hover:text-sky-700"
                      >
                        {car.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {formatMileage(car.mileage)} · {car.location}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <span className="block font-medium text-slate-800">
                    {car.sellerName}
                  </span>
                  <span className="text-xs capitalize text-slate-500">
                    {car.sellerType}
                  </span>
                </td>
                <td className="p-4">
                  {editingPriceId === car.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={priceDraft}
                        onChange={(e) => setPriceDraft(e.target.value)}
                        className="w-28 rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold"
                      />
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleSavePrice(car.id)}
                        className="rounded-lg bg-slate-950 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPriceId(null)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-950">
                        {formatCurrency(car.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPriceId(car.id);
                          setPriceDraft(String(car.price));
                        }}
                        className="text-xs font-medium text-sky-600 hover:underline"
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </td>
                <td className="p-4">
                  <select
                    disabled={isPending}
                    value={car.status}
                    onChange={(e) =>
                      handleStatusChange(
                        car.id,
                        e.target.value as ListingStatus
                      )
                    }
                    className={ounded-lg border px-2.5 py-1.5 text-xs font-bold capitalize focus:outline-none }
                  >
                    <option value="available">available</option>
                    <option value="reserved">reserved</option>
                    <option value="sold">sold</option>
                  </select>
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <Link
                      href={/cars/}
                      className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(car.id, car.title)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredListings.length === 0 && (
              <tr>
                <td colSpan={5} className="p-10 text-center text-sm text-slate-500">
                  No listings yet.{" "}
                  <Link href="/sell" className="font-semibold text-sky-600 hover:underline">
                    Add your first car
                  </Link>
                  .
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Setup note */}
      <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-900 p-5 text-slate-300">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-400">
          Owner setup
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed">
          <li>
            Set <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">ADMIN_PASSWORD</code> to protect uploads and dashboard access.
          </li>
          <li>
            Set <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">NEXT_PUBLIC_WHATSAPP_NUMBER</code> (digits only, international format, e.g. <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">60123456789</code>) so the &quot;Message on WhatsApp&quot; button goes to your number.
          </li>
          <li>
            Listings are stored in <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">data/marketplace.json</code>.
          </li>
        </ul>
      </div>
    </div>
  );
}