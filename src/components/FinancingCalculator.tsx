"use client";

import { useMemo, useState } from "react";
import { calculateFinancing, formatCurrency } from "@/lib/format";

const TERMS = [36, 48, 60, 72];

export function FinancingCalculator({
  vehiclePrice,
}: {
  vehiclePrice: number;
}) {
  const [downPayment, setDownPayment] = useState(
    Math.round(vehiclePrice * 0.15)
  );
  const [tradeInValue, setTradeInValue] = useState(0);
  const [apr, setApr] = useState(5.99);
  const [termMonths, setTermMonths] = useState(60);
  const [salesTaxPercent, setSalesTaxPercent] = useState(6.5);

  const breakdown = useMemo(
    () =>
      calculateFinancing({
        vehiclePrice,
        downPayment,
        tradeInValue,
        apr,
        termMonths,
        salesTaxPercent,
      }),
    [vehiclePrice, downPayment, tradeInValue, apr, termMonths, salesTaxPercent]
  );

  const principalShare =
    breakdown.principal + breakdown.totalInterest > 0
      ? Math.round(
          (breakdown.principal /
            (breakdown.principal + breakdown.totalInterest)) *
            100
        )
      : 100;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-950">
            Monthly Payment &amp; Financing Estimator
          </h2>
          <p className="text-xs text-slate-500">
            Customize down payment, trade-in credit, APR, and term length
          </p>
        </div>
        <div className="rounded-2xl bg-slate-950 px-5 py-3 text-right text-white">
          <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Estimated Monthly
          </span>
          <span className="text-2xl font-extrabold text-sky-400">
            {formatCurrency(breakdown.monthlyPayment)}
            <span className="text-sm font-medium text-slate-300">/mo</span>
          </span>
        </div>
      </div>

      <div className="mt-5 grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          {/* Down Payment */}
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-semibold">
              <label className="text-slate-700">Down Payment</label>
              <span className="text-slate-950">
                {formatCurrency(downPayment)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.round(vehiclePrice * 0.7)}
              step={500}
              value={downPayment}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="w-full accent-sky-600"
            />
          </div>

          {/* Trade-In + Tax */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Trade-In Value ($)
              </label>
              <input
                type="number"
                min={0}
                max={vehiclePrice}
                step={500}
                value={tradeInValue}
                onChange={(e) =>
                  setTradeInValue(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Est. Sales Tax (%)
              </label>
              <input
                type="number"
                min={0}
                max={15}
                step={0.25}
                value={salesTaxPercent}
                onChange={(e) =>
                  setSalesTaxPercent(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* APR + Loan Term */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Interest Rate (APR %)
              </label>
              <input
                type="number"
                min={0}
                max={25}
                step={0.1}
                value={apr}
                onChange={(e) =>
                  setApr(Math.max(0, Number(e.target.value) || 0))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Loan Term
              </label>
              <div className="grid grid-cols-4 gap-1">
                {TERMS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTermMonths(t)}
                    className={`rounded-lg py-2 text-xs font-bold transition ${
                      termMonths === t
                        ? "bg-slate-950 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {t}m
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Summary Card */}
        <div className="flex flex-col justify-between rounded-2xl bg-slate-50 p-4">
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Vehicle Price</span>
              <span className="font-semibold text-slate-900">
                {formatCurrency(vehiclePrice)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Est. Sales Tax</span>
              <span className="font-semibold text-slate-900">
                {formatCurrency(breakdown.taxAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Down Payment &amp; Trade-In</span>
              <span className="font-semibold text-emerald-700">
                -{formatCurrency(downPayment + tradeInValue)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <span className="font-semibold text-slate-900">
                Total Loan Principal
              </span>
              <span className="font-bold text-slate-950">
                {formatCurrency(breakdown.principal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Total Interest ({termMonths} mo)</span>
              <span className="font-semibold text-amber-700">
                {formatCurrency(breakdown.totalInterest)}
              </span>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-[11px] font-medium text-slate-500">
              <span>Principal ({principalShare}%)</span>
              <span>Interest ({100 - principalShare}%)</span>
            </div>
            <div className="flex h-2.5 overflow-hidden rounded-full bg-amber-300">
              <div
                className="bg-sky-600 transition-all"
                style={{ width: `${principalShare}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
