"use client";

import { useState } from "react";

export function VehicleGallery({
  images,
  title,
  status,
}: {
  images: string[];
  title: string;
  status: string;
}) {
  const safeImages =
    images.length > 0 ? images : ["/cars/porsche-911.svg"];
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm">
        <img
          src={safeImages[activeIndex] ?? safeImages[0]}
          alt={`${title} — View ${activeIndex + 1}`}
          className="h-full w-full object-cover"
        />
        {status !== "available" && (
          <div className="absolute left-4 top-4 rounded-full bg-amber-500 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-slate-950 shadow">
            {status}
          </div>
        )}
        <div className="absolute bottom-3 right-3 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {activeIndex + 1} / {safeImages.length}
        </div>
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`overflow-hidden rounded-xl border-2 bg-slate-950 transition ${
                activeIndex === idx
                  ? "border-sky-500 ring-2 ring-sky-500/30"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <img
                src={src}
                alt={`${title} thumbnail ${idx + 1}`}
                className="aspect-[16/10] w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
