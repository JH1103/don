"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  deleteListingAction,
  updateInquiryStatusAction,
  updateListingAction,
} from "@/app/actions";
import {
  formatCurrency,
  formatListingDate,
  formatMileage,
} from "@/lib/format";
import type {
  CarListing,
  Inquiry,
  InquiryStatus,
  ListingStatus,
} from "@/lib/types";

export function DashboardClient({
  initialListings,
  initialInquiries,
}: {
  initialListings: CarListing[];
  initialInquiries: Inquiry[];
}) {
  const [listings, setListings] = useState(initialListings);
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [activeTab, setActiveTab] = useState<"inventory" | "inquiries">(
    "inventory"
  );
  const [sellerFilter, setSellerFilter] = useState<"all" | "dealer" | "private">(
    "all"
  );
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const availableCars = listings.filter((c) => c.status === "available");
  const totalValue = availableCars.reduce((sum, c) => sum + c.price, 0);
  const openInquiries = inquiries.filter((i) => i.status !== "closed").length;
  const soldCount = listings.filter((c) => c.status === "sold").length;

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
        setFeedback(`Updated status to ${status}.`);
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
        setFeedback(`Updated asking price to ${formatCurrency(num)}.`);
      }
    });
  };

  const handleDelete = (id: string, title: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteListingAction(id);
      if (res.ok) {
        setListings((prev) => prev.filter((item) => item.id !== id));
        setInquiries((prev) => prev.filter((inq) => inq.carId !== id));
        setFeedback(`Removed listing "${title}".`);
      }
    });
  };

  const handleInquiryStatus = (id: string, status: InquiryStatus) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateInquiryStatusAction(id, status);
      if (res.ok && res.data) {
        setInquiries((prev) =>
          prev.map((item) => (item.id === id ? res.data! : item))
        );
        setFeedback(`Inquiry marked as ${status}.`);
      }
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
            Seller &amp; Dealership Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage multi-seller vehicle listings, adjust pricing, and respond to
            test-drive bookings &amp; offers.
          </p>
        </div>
        <Link
          href="/sell"
          className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          + Publish New Listing
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Active Inventory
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
            Active Portfolio Value
          </span>
          <p className="mt-2 text-3xl font-extrabold text-slate-950">
            {formatCurrency(totalValue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across dealers &amp; private sellers
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Open Buyer Inquiries
          </span>
          <p className="mt-2 text-3xl font-extrabold text-sky-600">
            {openInquiries}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Test drives, offers &amp; questions
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Vehicles Sold
          </span>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {soldCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Completed marketplace transactions
          </p>
        </div>
      </div>

      {feedback && (
        <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-semibold text-sky-900">
          {feedback}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "inventory"
                ? "bg-slate-950 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Inventory ({listings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inquiries")}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === "inquiries"
                ? "bg-slate-950 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            Buyer Inquiries ({inquiries.length})
          </button>
        </div>

        {activeTab === "inventory" && (
          <div className="flex gap-1.5">
            {(["all", "dealer", "private"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setSellerFilter(type)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  sellerFilter === type
                    ? "bg-sky-100 text-sky-900"
                    : "bg-white text-slate-600 hover:bg-slate-100"
                }`}
              >
                {type === "all" ? "All Sellers" : `${type}s`}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Inventory Tab */}
      {activeTab === "inventory" && (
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
                          href={`/cars/${car.id}`}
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
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold capitalize focus:outline-none ${
                        car.status === "available"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                          : car.status === "reserved"
                            ? "border-amber-200 bg-amber-50 text-amber-800"
                            : "border-rose-200 bg-rose-50 text-rose-800"
                      }`}
                    >
                      <option value="available">available</option>
                      <option value="reserved">reserved</option>
                      <option value="sold">sold</option>
                    </select>
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/cars/${car.id}`}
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
            </tbody>
          </table>
        </div>
      )}

      {/* Inquiries Tab */}
      {activeTab === "inquiries" && (
        <div className="mt-5 space-y-4">
          {inquiries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No buyer inquiries yet. Test-drive requests and offers submitted
              on vehicle detail pages will appear here.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        inq.type === "test-drive"
                          ? "bg-sky-100 text-sky-800"
                          : inq.type === "offer"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {inq.type.replace("-", " ")}
                    </span>
                    <Link
                      href={`/cars/${inq.carId}`}
                      className="text-sm font-bold text-slate-950 hover:text-sky-700"
                    >
                      {inq.carTitle}
                    </Link>
                    <span className="text-xs text-slate-400">
                      · {formatListingDate(inq.createdAt)}
                    </span>
                  </div>

                  <p className="text-sm text-slate-700">{inq.message}</p>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>
                      Buyer:{" "}
                      <strong className="text-slate-800">
                        {inq.buyerName}
                      </strong>
                    </span>
                    <span>{inq.buyerEmail}</span>
                    {inq.buyerPhone && <span>{inq.buyerPhone}</span>}
                    {inq.preferredDate && (
                      <span className="font-semibold text-sky-700">
                        Requested Date: {inq.preferredDate}
                      </span>
                    )}
                    {typeof inq.offerAmount === "number" && (
                      <span className="font-bold text-emerald-700">
                        Offer: {formatCurrency(inq.offerAmount)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <select
                    disabled={isPending}
                    value={inq.status}
                    onChange={(e) =>
                      handleInquiryStatus(
                        inq.id,
                        e.target.value as InquiryStatus
                      )
                    }
                    className={`rounded-xl border px-3 py-2 text-xs font-bold capitalize focus:outline-none ${
                      inq.status === "new"
                        ? "border-sky-300 bg-sky-50 text-sky-900"
                        : inq.status === "scheduled"
                          ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                          : inq.status === "contacted"
                            ? "border-amber-300 bg-amber-50 text-amber-900"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                    }`}
                  >
                    <option value="new">new</option>
                    <option value="contacted">contacted</option>
                    <option value="scheduled">scheduled</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Storage Architecture Note */}
      <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-900 p-5 text-slate-300">
        <p className="text-xs font-bold uppercase tracking-wider text-sky-400">
          Persistence &amp; Database Adapter Ready
        </p>
        <p className="mt-1 text-xs leading-relaxed">
          Listings and buyer inquiries are persisted locally in{" "}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">
            data/marketplace.json
          </code>{" "}
          via the{" "}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">
            MarketplaceRepository
          </code>{" "}
          interface in{" "}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">
            src/lib/storage/
          </code>
          . You can swap in PostgreSQL, Prisma, or Supabase by implementing that
          single repository contract.
        </p>
      </div>
    </div>
  );
}
