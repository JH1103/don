import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CarCard } from "@/components/CarCard";
import { CarDetailActions } from "@/components/CarDetailActions";
import { FinancingCalculator } from "@/components/FinancingCalculator";
import { InquiryForm } from "@/components/InquiryForm";
import { VehicleGallery } from "@/components/VehicleGallery";
import {
  formatCurrency,
  formatListingDate,
  formatMileage,
} from "@/lib/format";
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
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      car.sellerType === "dealer"
                        ? "bg-sky-100 text-sky-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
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

        {/* Right Sticky Seller & Inquiry Sidebar */}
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

            <InquiryForm
              carId={car.id}
              carTitle={car.title}
              askingPrice={car.price}
              sellerName={car.sellerName}
            />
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
