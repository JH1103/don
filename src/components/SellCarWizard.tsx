"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { createListingAction } from "@/app/actions";
import { formatCurrency, formatMileage } from "@/lib/format";
import type {
  BodyType,
  DrivetrainType,
  FuelType,
  SellerType,
  TransmissionType,
} from "@/lib/types";

const STUDIO_PRESETS = [
  { label: "GT Silver Coupe", url: "/cars/porsche-911.svg" },
  { label: "Stealth EV Sedan", url: "/cars/tesla-model-3.svg" },
  { label: "Green Performance Wagon", url: "/cars/bmw-m3-touring.svg" },
  { label: "Adventure Electric SUV", url: "/cars/rivian-r1s.svg" },
  { label: "Nitro Yellow Coupe", url: "/cars/toyota-supra.svg" },
  { label: "Obsidian 4x4 SUV", url: "/cars/mercedes-g580.svg" },
  { label: "Electric Crew Pickup", url: "/cars/ford-f150-lightning.svg" },
  { label: "Iridium Luxury Crossover", url: "/cars/lexus-rx-hybrid.svg" },
];

const HIGHLIGHT_OPTIONS = [
  "1-Owner Clean Title",
  "Full Service Records",
  "Dealer Multi-Point Inspected",
  "Factory Warranty Remaining",
  "No Accidents Reported",
  "Paint Protection Film (PPF)",
];

const FEATURE_OPTIONS = [
  "Adaptive Cruise Control",
  "360 Surround Camera",
  "Head-Up Display",
  "Heated & Ventilated Seats",
  "Panoramic Sunroof",
  "Premium Surround Audio",
  "Wireless Apple CarPlay",
  "Performance Exhaust",
];

export function SellCarWizard() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Step 1: Seller & Vehicle Identity
  const [sellerType, setSellerType] = useState<SellerType>("private");
  const [sellerName, setSellerName] = useState("");
  const [location, setLocation] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [trim, setTrim] = useState("");
  const [year, setYear] = useState(2024);
  const [vin, setVin] = useState("");

  // Step 2: Pricing & Specs
  const [price, setPrice] = useState(42500);
  const [mileage, setMileage] = useState(12000);
  const [bodyType, setBodyType] = useState<BodyType>("SUV");
  const [fuelType, setFuelType] = useState<FuelType>("Hybrid");
  const [transmission, setTransmission] =
    useState<TransmissionType>("Automatic");
  const [drivetrain, setDrivetrain] = useState<DrivetrainType>("AWD");
  const [engine, setEngine] = useState("");
  const [horsepower, setHorsepower] = useState(320);
  const [zeroToSixty, setZeroToSixty] = useState("5.1s");
  const [rangeOrMpg, setRangeOrMpg] = useState("32 MPG combined");
  const [exteriorColor, setExteriorColor] = useState("Metallic Grey");
  const [interiorColor, setInteriorColor] = useState("Obsidian Leather");
  const [highlights, setHighlights] = useState<string[]>([
    "1-Owner Clean Title",
    "No Accidents Reported",
  ]);

  // Step 3: Media & Description
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [primaryImage, setPrimaryImage] = useState(STUDIO_PRESETS[0].url);
  const [customImageUrl, setCustomImageUrl] = useState("");
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [features, setFeatures] = useState<string[]>([
    "Adaptive Cruise Control",
    "360 Surround Camera",
    "Heated & Ventilated Seats",
  ]);
  const [description, setDescription] = useState("");

  const toggleItem = (
    list: string[],
    setter: (next: string[]) => void,
    item: string
  ) => {
    setter(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item]
    );
  };

  const coverImage =
    customImageUrl.trim() || uploadedImages[0] || primaryImage;

  const resolvedImages = Array.from(
    new Set([
      ...(customImageUrl.trim() ? [customImageUrl.trim()] : []),
      ...uploadedImages,
      ...(customImageUrl.trim() || uploadedImages.length > 0
        ? []
        : [primaryImage]),
      "/cars/studio-cockpit.svg",
      "/cars/studio-detail.svg",
    ])
  );

  const uploadImageFiles = async (files: FileList | null) => {
    const selected = Array.from(files ?? []);
    if (selected.length === 0) return;

    setIsUploading(true);
    setError(null);

    try {
      const uploaded: string[] = [];
      for (const file of selected) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/admin/upload-image", {
          method: "POST",
          body: formData,
        });
        const data = (await response.json().catch(() => ({}))) as {
          url?: string;
          error?: string;
        };

        if (!response.ok) {
          throw new Error(data.error ?? `Could not upload ${file.name}.`);
        }
        if (data.url) uploaded.push(data.url);
      }

      setUploadedImages((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Image upload failed. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const removeUploadedImage = (index: number) => {
    const removed = uploadedImages[index];
    setUploadedImages((prev) => prev.filter((_, i) => i !== index));
    if (customImageUrl === removed) setCustomImageUrl("");
  };

  const setUploadedImageAsCover = (url: string) => {
    setCustomImageUrl(url);
  };

  const validateStep = (targetStep: number): boolean => {
    setError(null);
    if (step === 1 && targetStep > 1) {
      if (!sellerName.trim() || !location.trim() || !make.trim() || !model.trim()) {
        setError(
          "Please fill in seller name, city/state, vehicle make, and model."
        );
        return false;
      }
    }
    if (step === 2 && targetStep > 2) {
      if (price < 1000 || mileage < 0 || year < 1980) {
        setError("Please enter valid price, mileage, and year values.");
        return false;
      }
    }
    if (step === 3 && targetStep > 3) {
      if (!description.trim()) {
        setError("Please add a brief vehicle description for buyers.");
        return false;
      }
    }
    return true;
  };

  const goToStep = (next: number) => {
    if (validateStep(next)) {
      setStep(next);
    }
  };

  const handlePublish = () => {
    setError(null);
    startTransition(async () => {
      try {
        const res = await createListingAction({
          make,
          model,
          trim,
          year,
          price,
          mileage,
          bodyType,
          fuelType,
          transmission,
          drivetrain,
          exteriorColor,
          interiorColor,
          engine,
          horsepower,
          zeroToSixty,
          rangeOrMpg,
          vin,
          location,
          sellerType,
          sellerName,
          images: resolvedImages,
          highlights,
          features,
          description,
        });

        if (!res.ok || !res.data) {
          setError(res.error ?? "Failed to publish listing.");
          return;
        }

        // Full navigation avoids stale client-router state on mobile after publish.
        window.location.assign(`/cars/${res.data.id}`);
      } catch (err) {
        setError(
          err instanceof Error
            ? `Failed to publish listing: ${err.message}`
            : "Failed to publish listing. Please try again."
        );
      }
    });
  };

  const steps = [
    { num: 1, label: "Seller & Identity" },
    { num: 2, label: "Specs & Pricing" },
    { num: 3, label: "Photos & Details" },
    { num: 4, label: "Review & Publish" },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
          Dealers &amp; Private Owners
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
          List Your Vehicle on ApexLane
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Publish your car in minutes with instant financing estimates,
          side-by-side comparison indexing, and buyer test-drive inquiries.
        </p>
      </div>

      {/* Stepper */}
      <div className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map((s) => (
          <button
            key={s.num}
            type="button"
            onClick={() => (s.num < step ? setStep(s.num) : goToStep(s.num))}
            className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition ${
              step === s.num
                ? "border-slate-950 bg-slate-950 text-white"
                : step > s.num
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-slate-200 bg-white text-slate-500"
            }`}
          >
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                step === s.num
                  ? "bg-sky-500 text-slate-950"
                  : step > s.num
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 text-slate-600"
              }`}
            >
              {step > s.num ? "✓" : s.num}
            </span>
            <span className="text-xs font-semibold">{s.label}</span>
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Seller Account Type &amp; Vehicle Identity
              </h2>
              <p className="text-xs text-slate-500">
                Tell buyers who is selling and which vehicle you are listing.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  id: "private" as const,
                  title: "Private Owner",
                  desc: "Individual selling a personal vehicle directly to buyers",
                },
                {
                  id: "dealer" as const,
                  title: "Verified Dealership",
                  desc: "Commercial showroom with dealership badge & inventory",
                },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSellerType(opt.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    sellerType === opt.id
                      ? "border-sky-600 bg-sky-50/70 ring-2 ring-sky-500/20"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <p className="text-sm font-bold text-slate-950">
                    {opt.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{opt.desc}</p>
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {sellerType === "dealer"
                    ? "Dealership Name *"
                    : "Seller Full Name *"}
                </label>
                <input
                  type="text"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  placeholder={
                    sellerType === "dealer"
                      ? "Summit Prestige Motors"
                      : "Jordan Taylor"
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  City, State *
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Seattle, WA"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Make *
                </label>
                <input
                  type="text"
                  value={make}
                  onChange={(e) => setMake(e.target.value)}
                  placeholder="Porsche, Tesla, BMW, Toyota..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Model *
                </label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="Model Y, 911, RAV4..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Trim / Edition
                </label>
                <input
                  type="text"
                  value={trim}
                  onChange={(e) => setTrim(e.target.value)}
                  placeholder="Long Range AWD / Touring"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Year *
                  </label>
                  <input
                    type="number"
                    min={1980}
                    max={2027}
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    VIN (Optional)
                  </label>
                  <input
                    type="text"
                    value={vin}
                    onChange={(e) => setVin(e.target.value)}
                    placeholder="17-char VIN"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm uppercase focus:border-sky-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Pricing, Mechanical Specs &amp; Condition
              </h2>
              <p className="text-xs text-slate-500">
                Accurate specs power search filters and side-by-side
                comparisons.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Asking Price ($) *
                </label>
                <input
                  type="number"
                  min={1000}
                  step={100}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mileage *
                </label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={mileage}
                  onChange={(e) => setMileage(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Body Style
                </label>
                <select
                  value={bodyType}
                  onChange={(e) => setBodyType(e.target.value as BodyType)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                >
                  <option value="Sedan">Sedan</option>
                  <option value="SUV">SUV</option>
                  <option value="Coupe">Coupe</option>
                  <option value="Wagon">Wagon</option>
                  <option value="Truck">Truck</option>
                  <option value="Convertible">Convertible</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Fuel / Powertrain
                </label>
                <select
                  value={fuelType}
                  onChange={(e) => setFuelType(e.target.value as FuelType)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                >
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Transmission
                </label>
                <select
                  value={transmission}
                  onChange={(e) =>
                    setTransmission(e.target.value as TransmissionType)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                >
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Drivetrain
                </label>
                <select
                  value={drivetrain}
                  onChange={(e) =>
                    setDrivetrain(e.target.value as DrivetrainType)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                >
                  <option value="AWD">AWD</option>
                  <option value="RWD">RWD</option>
                  <option value="FWD">FWD</option>
                  <option value="4WD">4WD</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Engine / Motor Description
                </label>
                <input
                  type="text"
                  value={engine}
                  onChange={(e) => setEngine(e.target.value)}
                  placeholder="e.g. Dual-Motor AWD or 3.0L Turbo I6"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Horsepower
                </label>
                <input
                  type="number"
                  min={50}
                  value={horsepower}
                  onChange={(e) => setHorsepower(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  0–60 mph
                </label>
                <input
                  type="text"
                  value={zeroToSixty}
                  onChange={(e) => setZeroToSixty(e.target.value)}
                  placeholder="4.2s"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Exterior Color
                </label>
                <input
                  type="text"
                  value={exteriorColor}
                  onChange={(e) => setExteriorColor(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Interior Trim
                </label>
                <input
                  type="text"
                  value={interiorColor}
                  onChange={(e) => setInteriorColor(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Range / Economy
                </label>
                <input
                  type="text"
                  value={rangeOrMpg}
                  onChange={(e) => setRangeOrMpg(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                History &amp; Inspection Badges
              </label>
              <div className="flex flex-wrap gap-2">
                {HIGHLIGHT_OPTIONS.map((item) => {
                  const active = highlights.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        toggleItem(highlights, setHighlights, item)
                      }
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {active ? "✓ " : "+ "}
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Showroom Photography &amp; Description
              </h2>
              <p className="text-xs text-slate-500">
                Choose a studio preset or paste a direct photo URL, then select
                key equipment.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Choose Studio Vehicle Visual
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {STUDIO_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setPrimaryImage(preset.url)}
                    className={`overflow-hidden rounded-xl border-2 text-left transition ${
                      primaryImage === preset.url &&
                      !customImageUrl &&
                      uploadedImages.length === 0
                        ? "border-sky-500 ring-2 ring-sky-500/20"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="aspect-[16/10] w-full bg-slate-950 object-cover"
                    />
                    <span className="block truncate px-2 py-1.5 text-[11px] font-semibold text-slate-800">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Or Custom Photo URL (Optional)
              </label>
              <input
                type="url"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                placeholder="https://images.example.com/my-car.jpg"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Upload Real Photos
              </label>
              <p className="mb-3 text-[11px] leading-relaxed text-slate-500">
                Choose photos from your phone gallery or computer folder. On a
                phone, “Open Camera” launches the camera so you can take a photo
                directly. On a computer it opens the file picker.
              </p>

              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const input = e.currentTarget;
                  void uploadImageFiles(input.files).finally(() => {
                    input.value = "";
                  });
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const input = e.currentTarget;
                  void uploadImageFiles(input.files).finally(() => {
                    input.value = "";
                  });
                }}
              />

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => galleryInputRef.current?.click()}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Choose From Gallery / Files
                </button>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => cameraInputRef.current?.click()}
                  className="rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                >
                  Open Camera
                </button>
              </div>

              {isUploading && (
                <p className="mt-3 text-xs font-semibold text-sky-700">
                  Uploading photo...
                </p>
              )}

              {uploadedImages.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {uploadedImages.map((url, index) => {
                    const isCover = url === coverImage;
                    return (
                      <div
                        key={`${url}-${index}`}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
                      >
                        <img
                          src={url}
                          alt={`Uploaded car photo ${index + 1}`}
                          className="aspect-[16/10] w-full bg-slate-950 object-cover"
                        />
                        <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                          <span className="truncate text-[10px] font-semibold text-slate-600">
                            {isCover ? "Cover photo" : `Photo ${index + 1}`}
                          </span>
                          <div className="flex shrink-0 gap-1">
                            {!isCover && (
                              <button
                                type="button"
                                onClick={() => setUploadedImageAsCover(url)}
                                className="rounded-md bg-sky-50 px-1.5 py-1 text-[10px] font-bold text-sky-800 hover:bg-sky-100"
                              >
                                Cover
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeUploadedImage(index)}
                              className="rounded-md bg-rose-50 px-1.5 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-100"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-700">
                Notable Equipment &amp; Options
              </label>
              <div className="flex flex-wrap gap-2">
                {FEATURE_OPTIONS.map((feat) => {
                  const active = features.includes(feat);
                  return (
                    <button
                      key={feat}
                      type="button"
                      onClick={() => toggleItem(features, setFeatures, feat)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-sky-600 bg-sky-50 text-sky-800"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {active ? "✓ " : "+ "}
                      {feat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Seller Description *
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe maintenance history, recent tires/brakes, included accessories, and why you're selling..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* STEP 4 */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-slate-950">
                Review Your Listing Preview
              </h2>
              <p className="text-xs text-slate-500">
                Confirm all vehicle details before publishing live to the
                marketplace.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 sm:grid sm:grid-cols-12">
              <div className="bg-slate-950 sm:col-span-5">
                <img
                  src={resolvedImages[0]}
                  alt={`${year} ${make} ${model}`}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-5 sm:col-span-7">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800">
                      {sellerType === "dealer"
                        ? "Verified Dealer"
                        : "Private Seller"}
                    </span>
                    <h3 className="mt-1 text-xl font-extrabold text-slate-950">
                      {year} {make} {model}
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      {trim || "Standard"} · {location}
                    </p>
                  </div>
                  <p className="text-xl font-extrabold text-slate-950">
                    {formatCurrency(price)}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-white p-3 text-xs">
                  <div>
                    <span className="block text-slate-400">Mileage</span>
                    <span className="font-semibold text-slate-900">
                      {formatMileage(mileage)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Powertrain</span>
                    <span className="font-semibold text-slate-900">
                      {fuelType} · {drivetrain}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Seller</span>
                    <span className="font-semibold text-slate-900">
                      {sellerName}
                    </span>
                  </div>
                </div>

                <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-slate-600">
                  {description}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              ← Back
            </button>
          ) : (
            <div />
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => goToStep(step + 1)}
              className="rounded-xl bg-slate-950 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Continue →
            </button>
          ) : (
            <button
              type="button"
              disabled={isPending}
              onClick={handlePublish}
              className="rounded-xl bg-sky-500 px-7 py-2.5 text-sm font-bold text-slate-950 shadow-sm transition hover:bg-sky-400 disabled:opacity-50"
            >
              {isPending ? "Publishing..." : "Publish Listing Now"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
