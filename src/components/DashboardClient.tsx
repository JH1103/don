"use client";

import Link from "next/link";
import { PasswordInput } from "@/components/PasswordInput";
import { useState, useTransition } from "react";
import {
  changeAdminPasswordAction,
  deleteListingAction,
  updateListingAction,
} from "@/app/actions";
import { formatCurrency, formatMileage } from "@/lib/format";
import type { CarListing, ListingStatus } from "@/lib/types";

type Feedback = { tone: "success" | "error" | "info"; text: string };

export function DashboardClient({
  initialListings,
  pwStatus,
}: {
  initialListings: CarListing[];
  pwStatus: string | null;
}) {
  const [listings, setListings] = useState(initialListings);
  const [sellerFilter, setSellerFilter] = useState<"all" | "dealer" | "private">("all");
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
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
        setListings((prev) => prev.map((item) => (item.id === id ? res.data! : item)));
        setFeedback({ tone: "success", text: `Updated status to ${status}.` });
      } else if (res.error) {
        setFeedback({ tone: "error", text: res.error });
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
        setListings((prev) => prev.map((item) => (item.id === id ? res.data! : item)));
        setEditingPriceId(null);
        setFeedback({ tone: "success", text: `Updated asking price to ${formatCurrency(num)}.` });
      } else if (res.error) {
        setFeedback({ tone: "error", text: res.error });
      }
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const { id, title } = deleteTarget;
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteListingAction(id);
      if (res.ok) {
        setListings((prev) => prev.filter((item) => item.id !== id));
        setDeleteTarget(null);
        setFeedback({ tone: "success", text: `"${title}" was deleted successfully.` });
      } else {
        setFeedback({
          tone: "error",
          text: res.error ?? `Failed to delete "${title}". Please try again.`,
        });
      }
    });
  };

  const pwMessage =
    pwStatus === "changed"
      ? { tone: "ok" as const, text: "Password updated successfully." }
      : pwStatus === "wrong_current"
        ? { tone: "err" as const, text: "Current password is incorrect." }
        : pwStatus === "mismatch"
          ? { tone: "err" as const, text: "New password and confirmation do not match." }
          : pwStatus === "too_short"
            ? { tone: "err" as const, text: "New password must be at least 6 characters." }
            : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            Admin only
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
            Listing Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Manage your vehicle listings. Public visitors can browse cars and contact you via WhatsApp.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/sell"
            className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            + Add New Car
          </Link>
          <form action="/api/admin/logout" method="post">
            <button
              type="submit"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Log out
            </button>
          </form>
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Listings</span>
          <p className="mt-2 text-3xl font-extrabold text-slate-950">{availableCars.length}</p>
          <p className="mt-1 text-xs text-slate-500">{listings.length} total listings</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Active Inventory Value</span>
          <p className="mt-2 text-3xl font-extrabold text-slate-950">{formatCurrency(totalValue)}</p>
          <p className="mt-1 text-xs text-slate-500">Based on available cars</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Reserved</span>
          <p className="mt-2 text-3xl font-extrabold text-amber-600">{reservedCount}</p>
          <p className="mt-1 text-xs text-slate-500">Awaiting completion</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Sold</span>
          <p className="mt-2 text-3xl font-extrabold text-emerald-600">{soldCount}</p>
          <p className="mt-1 text-xs text-slate-500">Marked as sold</p>
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-5 rounded-xl px-4 py-2.5 text-xs font-semibold ${
            feedback.tone === "success"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
              : feedback.tone === "error"
                ? "border border-rose-200 bg-rose-50 text-rose-700"
                : "border border-sky-200 bg-sky-50 text-sky-900"
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <h2 className="text-sm font-bold text-slate-950">Inventory ({filteredListings.length})</h2>
        <div className="flex gap-1.5">
          {(["all", "dealer", "private"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSellerFilter(type)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                sellerFilter === type ? "bg-sky-100 text-sky-900" : "bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {type === "all" ? "All" : `${type}s`}
            </button>
          ))}
        </div>
      </div>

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
                      <Link href={`/cars/${car.id}`} className="font-bold text-slate-950 hover:text-sky-700">
                        {car.title}
                      </Link>
                      <p className="text-xs text-slate-500">
                        {formatMileage(car.mileage)} · {car.location}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <span className="block font-medium text-slate-800">{car.sellerName}</span>
                  <span className="text-xs capitalize text-slate-500">{car.sellerType}</span>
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
                      <span className="font-bold text-slate-950">{formatCurrency(car.price)}</span>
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
                    onChange={(e) => handleStatusChange(car.id, e.target.value as ListingStatus)}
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
                      onClick={() => setDeleteTarget({ id: car.id, title: car.title })}
                      className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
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

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-listing-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
              Confirm delete
            </p>
            <h2 id="delete-listing-title" className="mt-2 text-lg font-bold text-slate-950">
              Delete this listing?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              <span className="font-semibold text-slate-900">"{deleteTarget.title}"</span>{" "}
              will be permanently removed. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={confirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500 disabled:opacity-50"
              >
                {isPending ? "Deleting..." : "Delete car"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-950">Change admin password</h2>
          <p className="mt-1 text-xs text-slate-600">
            Update the password used to access the dashboard and add new cars.
          </p>

          {pwMessage && (
            <div
              className={`mt-4 rounded-xl px-4 py-2.5 text-xs font-semibold ${
                pwMessage.tone === "ok"
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {pwMessage.text}
            </div>
          )}

          <form action={changeAdminPasswordAction} className="mt-4 space-y-3">
            <div>
              <label htmlFor="currentPassword" className="mb-1 block text-xs font-semibold text-slate-700">
                Current password
              </label>
              <PasswordInput
                id="currentPassword"
                name="currentPassword"
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                placeholder="Enter current password"
              />
            </div>
            <div>
              <label htmlFor="newPassword" className="mb-1 block text-xs font-semibold text-slate-700">
                New password
              </label>
              <PasswordInput
                id="newPassword"
                name="newPassword"
                required
                autoComplete="new-password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                placeholder="At least 6 characters"
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="mb-1 block text-xs font-semibold text-slate-700">
                Confirm new password
              </label>
              <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                required
                autoComplete="new-password"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
                placeholder="Re-enter new password"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Update password
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-slate-300">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-400">Owner setup</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-xs leading-relaxed">
            <li>
              Default admin password is <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">admin123</code> (until you change it here).
            </li>
            <li>
              You can also set <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">ADMIN_PASSWORD</code> in your environment as the base password.
            </li>
            <li>
              Set <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">NEXT_PUBLIC_WHATSAPP_NUMBER</code> (digits only, e.g. <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">60168940989</code>) so the WhatsApp button messages you.
            </li>
            <li>
              Listings are stored in <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">data/marketplace.json</code>.
            </li>
          </ul>
          <p className="mt-4 text-xs text-slate-400">
            Tip: for local testing use <code className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-100">npm run dev</code> so the login session cookie works on http://localhost.
          </p>
        </div>
      </div>
    </div>
  );
}

