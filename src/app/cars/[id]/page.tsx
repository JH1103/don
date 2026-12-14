import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CarCard } from "@/components/CarCard";
import { CarDetailActions } from "@/components/CarDetailActions";
import { FinancingCalculator } from "@/components/FinancingCalculator";
import { VehicleGallery } from "@/components/VehicleGallery";
import {
  formatCurrency,
  formatListingDate,
  formatMileage,
} from "@/lib/format";
import { getWhatsappUrl } from "@/lib/site-config";
import { getCachedListings, marketplaceRepo } from "@/lib/storage";

export async function generateStaticParams() {
  const listings = await getCachedListings();
  return listings.map((car) => ({ id: car.id }));
}

async function CarDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const [car, allListings] = await Promise.all([
    marketplaceRepo.getListingById(id),
    marketplaceRepo.getListings(),
  ]);

  if (!car) {
    notFound();
  }

  const similarCars = allListings
    .filter(
      (item) =>
        item.id !== car.id &&
        (item.bodyType === car.bodyType || item.fuelType === car.fuelType)
    )
    .slice(0, 3);

  const specs = [
    { label: "Mileage", value: formatMileage(car.mileage) },
    { label: "Powertrain", value: car.engine },
    { label: "Horsepower", value: `${car.horsepower} hp` },
    { label: "0–60 mph", value: car.zeroToSixty },
    { label: "Transmission", value: car.transmission },
    { label: "Drivetrain", value: car.drivetrain },
    { label: "Fuel / Range", value: `${car.fuelType} · ${car.rangeOrMpg}` },
    { label: "Exterior Color", value: car.exteriorColor },
    { label: "Interior", value: car.interiorColor },
    { label: "Body Style", value: car.bodyType },
    { label: "VIN", value: car.vin },
    { label: "Location", value: car.location },
  ];

  const waMessage = Hi, I'm interested in the  () listed on ApexLane. Is it still available?;
  const waUrl = getWhatsappUrl(waMessage);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-slate-900">
          Browse Inventory
        </Link>
        <span>/</span>
        <span>{car.make}</span>
        <span>/</span>
        <span className="truncate font-semibold text-slate-900">
          {car.title}
        </span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Main Column */}
        <div className="space-y-8 lg:col-span-8">
          <VehicleGallery
            images={car.images}
            title={car.title}
            status={car.status}
          />

          {/* Title & Highlights Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={ounded-full px-2.5 py-0.5 text-xs font-semibold }
                  >
                    {car.sellerType === "dealer"
                      ? "Verified Dealership"
                      : "Private Owner"}
                  </span>
                  <span className="text-xs text-slate-400">
                    Listed {formatListingDate(car.createdAt)}
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                  {car.title}
                </h1>
                <p className="text-sm font-medium text-slate-500">
                  {car.trim} · {car.location}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-3xl font-extrabold tracking-tight text-slate-950">
                  {formatCurrency(car.price)}
                </p>
                <div className="mt-2">
                  <CarDetailActions carId={car.id} carTitle={car.title} />
                </div>
              </div>
            </div>

            {/* History & Inspection Badges */}
            {car.highlights.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                {car.highlights.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800"
                  >
                    <span>✓</span>
                    <span>{badge}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Seller Overview */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <h2 className="text-sm font-bold text-slate-950">
                Vehicle Overview
              </h2>
              <p className="mt-2 leading-relaxed text-slate-600">
                {car.description}
              </p>
            </div>
          </div>

          {/* Technical Specifications */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-950">
              Specifications &amp; Provenance
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl bg-slate-50 px-3.5 py-2.5"
                >
                  <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    {spec.label}
                  </span>
                  <span className="mt-0.5 block text-sm font-semibold text-slate-900">
                    {spec.value}
                  </span>
                </div>
              ))}
            </div>

            {car.features.length > 0 && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h3 className="text-sm font-bold text-slate-950">
                  Notable Equipment &amp; Options
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {car.features.map((feat) => (
                    <span
                      key={feat}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Financing Calculator */}
          <FinancingCalculator vehiclePrice={car.price} />
        </div>

        {/* Right Sticky Seller & Contact Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="sticky top-24 space-y-5">
            {/* Seller Profile Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {car.sellerType === "dealer"
                      ? "Dealer Showroom"
                      : "Private Seller"}
                  </span>
                  <h2 className="text-lg font-bold text-slate-950">
                    {car.sellerName}
                  </h2>
                </div>
                <span className="rounded-xl bg-slate-950 px-2.5 py-1 text-xs font-bold text-amber-400">
                  ★ {car.sellerRating.toFixed(1)}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <div>
                  <span className="block text-slate-400">Location</span>
                  <span className="font-semibold text-slate-800">
                    {car.location}
                  </span>
                </div>
                <div>
                  <span className="block text-slate-400">Avg. Response</span>
                  <span className="font-semibold text-slate-800">
                    {car.sellerResponseTime}
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                <span>
                  {car.sellerVerified
                    ? "Identity & title documentation verified"
                    : "Direct private-party communication"}
                </span>
              </div>
            </div>

            {/* WhatsApp Contact Card */}
            <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                Interested in this car?
              </p>
              <h3 className="mt-1 text-lg font-bold text-slate-950">
                Chat with the seller on WhatsApp
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Ask about availability, condition, viewing, or price. Your
                message will include this car&apos;s details.
              </p>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                  <path d="M20.52 3.48A11.94 11.94 0 0 0 12.02 0C5.4 0 .02 5.37.02 11.98c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.62a11.95 11.95 0 0 0 5.8 1.48h.01c6.61 0 11.99-5.38 11.99-11.99 0-3.2-1.25-6.21-3.48-8.39ZM12.01 21.85h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.68.96.98-3.58-.24-.37a9.86 9.86 0 0 1-1.52-5.28c0-5.46 4.45-9.9 9.92-9.9 2.65 0 5.14 1.03 7.01 2.9a9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.45 9.85-9.96 9.85Zm5.45-7.4c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.5h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                </svg>
                Message on WhatsApp
              </a>
              <p className="mt-3 text-center text-[11px] text-slate-500">
                Opens WhatsApp with a pre-filled message about this car.
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar Vehicles */}
      {similarCars.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-950">
              Similar Vehicles You May Like
            </h2>
            <Link
              href="/"
              className="text-xs font-semibold text-sky-600 hover:text-sky-700"
            >
              View All Inventory →
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {similarCars.map((item) => (
              <CarCard key={item.id} car={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="aspect-[16/10] animate-pulse rounded-2xl bg-slate-200" />
          <div className="h-48 animate-pulse rounded-2xl bg-slate-200" />
        </div>
        <div className="space-y-6 lg:col-span-4">
          <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default function CarDetailPage(props: PageProps<"/cars/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <CarDetailContent params={props.params} />
    </Suspense>
  );
}