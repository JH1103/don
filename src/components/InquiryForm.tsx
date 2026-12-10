"use client";

import { useState, useTransition } from "react";
import { createInquiryAction } from "@/app/actions";
import { formatCurrency } from "@/lib/format";
import type { InquiryType } from "@/lib/types";

export function InquiryForm({
  carId,
  carTitle,
  askingPrice,
  sellerName,
}: {
  carId: string;
  carTitle: string;
  askingPrice: number;
  sellerName: string;
}) {
  const [type, setType] = useState<InquiryType>("test-drive");
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [offerAmount, setOfferAmount] = useState(
    String(Math.round(askingPrice * 0.96))
  );
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createInquiryAction({
        carId,
        type,
        buyerName,
        buyerEmail,
        buyerPhone,
        preferredDate: type === "test-drive" ? preferredDate : undefined,
        offerAmount: type === "offer" ? Number(offerAmount) : undefined,
        message:
          message.trim() ||
          (type === "test-drive"
            ? `Interested in scheduling a test drive for the ${carTitle}.`
            : type === "offer"
              ? `Submitting an offer of ${formatCurrency(Number(offerAmount))} for the ${carTitle}.`
              : `Question regarding ${carTitle}.`),
      });

      if (!res.ok || !res.data) {
        setError(res.error ?? "Failed to submit inquiry.");
        return;
      }

      setSubmittedId(res.data.id);
      setMessage("");
    });
  };

  if (submittedId) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-600 text-white">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="h-6 w-6"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m5 13 4 4L19 7"
            />
          </svg>
        </div>
        <h3 className="mt-3 text-base font-bold text-emerald-950">
          Request Sent to {sellerName}
        </h3>
        <p className="mt-1 text-xs text-emerald-800">
          Reference #{submittedId}. Your{" "}
          {type === "test-drive"
            ? "test drive booking"
            : type === "offer"
              ? "offer"
              : "inquiry"}{" "}
          is now visible in the Seller Dashboard.
        </p>
        <button
          type="button"
          onClick={() => setSubmittedId(null)}
          className="mt-4 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-base font-bold text-slate-950">
        Contact {sellerName}
      </h3>
      <p className="mt-0.5 text-xs text-slate-500">
        Book a viewing, submit an offer, or request inspection records
      </p>

      {/* Tabs */}
      <div className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
        {[
          { id: "test-drive" as const, label: "Test Drive" },
          { id: "offer" as const, label: "Make Offer" },
          { id: "question" as const, label: "Ask Seller" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setType(tab.id)}
            className={`rounded-lg py-2 text-xs font-semibold transition ${
              type === tab.id
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Your Name *
          </label>
          <input
            type="text"
            required
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            placeholder="Alex Rivera"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Email *
            </label>
            <input
              type="email"
              required
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              placeholder="alex@example.com"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Phone
            </label>
            <input
              type="tel"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              placeholder="(555) 234-5678"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {type === "test-drive" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Preferred Viewing / Test Drive Date
            </label>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>
        )}

        {type === "offer" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Your Offer Amount ($) — Asking {formatCurrency(askingPrice)}
            </label>
            <input
              type="number"
              required
              min={500}
              step={100}
              value={offerAmount}
              onChange={(e) => setOfferAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Message *
          </label>
          <textarea
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              type === "test-drive"
                ? "Let the seller know your preferred time window..."
                : type === "offer"
                  ? "Include financing readiness or inspection conditions..."
                  : "Ask about service history, warranty, or shipping..."
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-slate-950 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {isPending
            ? "Sending..."
            : type === "test-drive"
              ? "Request Test Drive"
              : type === "offer"
                ? "Submit Offer"
                : "Send Inquiry"}
        </button>
      </form>
    </div>
  );
}
