"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useMarketplace } from "./MarketplaceProvider";

export function Navbar() {
  const pathname = usePathname();
  const { favorites, compareIds } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "/", label: "Browse Cars" },
    { href: "/compare", label: "Compare", badge: compareIds.length },
    { href: "/saved", label: "Saved", badge: favorites.length },
    { href: "/dashboard", label: "Seller Dashboard" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              className="h-5 w-5 text-sky-400"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 14.5h18l-1.5-4.5c-.4-1.2-1.5-2-2.8-2H7.3c-1.3 0-2.4.8-2.8 2L3 14.5Zm0 0v3a1 1 0 0 0 1 1h1a1.5 1.5 0 0 0 3 0h8a1.5 1.5 0 0 0 3 0h1a1 1 0 0 0 1-1v-3"
              />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-bold tracking-tight text-slate-950">
              ApexLane
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              Multi-Seller Auto Market
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  active
                    ? "bg-slate-100 text-slate-950"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                }`}
              >
                <span>{link.label}</span>
                {typeof link.badge === "number" && link.badge > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-sky-600 px-1.5 text-[11px] font-bold text-white">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/sell"
            className="hidden rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 sm:inline-flex sm:items-center sm:gap-1.5"
          >
            <span>+ Sell Your Car</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
            aria-label="Toggle navigation menu"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
            >
              {mobileOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "bg-slate-100 text-slate-950"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>{link.label}</span>
                  {typeof link.badge === "number" && link.badge > 0 && (
                    <span className="rounded-full bg-sky-600 px-2 py-0.5 text-xs font-bold text-white">
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
            <Link
              href="/sell"
              onClick={() => setMobileOpen(false)}
              className="mt-2 rounded-xl bg-slate-950 px-4 py-2.5 text-center text-sm font-semibold text-white"
            >
              + Sell Your Car
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
