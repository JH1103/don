import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { CompareTray } from "@/components/CompareTray";
import { MarketplaceProvider } from "@/components/MarketplaceProvider";
import { Navbar } from "@/components/Navbar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ApexLane — Multi-Seller Car Marketplace",
  description:
    "Buy and sell inspected vehicles from verified dealerships and private owners. Compare specs, estimate financing, and schedule test drives.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <MarketplaceProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <CompareTray />
          <footer className="mt-16 border-t border-slate-200 bg-slate-950 text-slate-300">
            <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
              <div>
                <p className="text-base font-bold text-white">ApexLane</p>
                <p className="mt-1 text-xs text-slate-400">
                  Multi-seller automotive marketplace for dealerships &amp;
                  private owners.
                </p>
              </div>
              <div className="flex flex-wrap gap-5 text-xs font-medium">
                <Link href="/" className="hover:text-white">
                  Browse Inventory
                </Link>
                <Link href="/sell" className="hover:text-white">
                  Sell Your Car
                </Link>
                <Link href="/compare" className="hover:text-white">
                  Compare Vehicles
                </Link>
                <Link href="/saved" className="hover:text-white">
                  Saved Favorites
                </Link>
                <Link href="/dashboard" className="hover:text-white">
                  Seller Dashboard
                </Link>
              </div>
            </div>
          </footer>
        </MarketplaceProvider>
      </body>
    </html>
  );
}
