"use client";

import { useEffect, useRef, useState } from "react";

export function VehicleGallery({
  images,
  title,
  status,
}: {
  images: string[];
  title: string;
  status: string;
}) {
  const safeImages = images.length > 0 ? images : ["/cars/porsche-911.svg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const pointerRef = useRef<{
    id: number;
    x: number;
    y: number;
    panX: number;
    panY: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);

  const canNavigate = safeImages.length > 1;
  const activeImage = safeImages[activeIndex] ?? safeImages[0];

  const clampIndex = (index: number) => {
    const total = safeImages.length;
    return ((index % total) + total) % total;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const showPrev = () => {
    setActiveIndex((i) => clampIndex(i - 1));
    resetView();
  };

  const showNext = () => {
    setActiveIndex((i) => clampIndex(i + 1));
    resetView();
  };

  const openLightbox = (index?: number) => {
    if (typeof index === "number") setActiveIndex(clampIndex(index));
    resetView();
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    resetView();
  };

  const zoomIn = () => setZoom((z) => Math.min(4, +(z + 0.5).toFixed(2)));
  const zoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, +(z - 0.5).toFixed(2));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showPrev();
      if (e.key === "ArrowRight") showNext();
      if (e.key === "+" || e.key === "=") zoomIn();
      if (e.key === "-") zoomOut();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxOpen, safeImages.length]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    pointerRef.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointerRef.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) p.moved = true;

    if (zoom > 1) {
      setPan({ x: p.panX + dx, y: p.panY + dy });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = pointerRef.current;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    pointerRef.current = null;

    if (p.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }

    // Swipe to navigate only when not zoomed in.
    if (zoom === 1 && canNavigate && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      if (dx > 0) showPrev();
      else showNext();
    }
  };

  const handleImageClick = () => {
    if (suppressClickRef.current) return;
    if (zoom === 1) zoomIn();
    else {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm">
        <button
          type="button"
          onClick={() => openLightbox(activeIndex)}
          className="group h-full w-full cursor-zoom-in"
          aria-label="Open photo viewer"
        >
          <img
            src={activeImage}
            alt={`${title} - View ${activeIndex + 1}`}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.01]"
          />
        </button>

        {status !== "available" && (
          <div className="absolute left-4 top-4 rounded-full bg-amber-500 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-slate-950 shadow">
            {status}
          </div>
        )}

        <div className="absolute bottom-3 right-3 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {activeIndex + 1} / {safeImages.length}
        </div>

        <div className="absolute bottom-3 left-3 rounded-full bg-slate-950/70 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
          Click photo to zoom
        </div>

        {canNavigate && (
          <>
            <button
              type="button"
              onClick={showPrev}
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow hover:bg-white"
              aria-label="Previous photo"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={showNext}
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow hover:bg-white"
              aria-label="Next photo"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}
      </div>

      {canNavigate && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {safeImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                resetView();
              }}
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

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/95"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo viewer`}
        >
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-slate-950/70 px-3 py-3 backdrop-blur sm:px-5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{title}</p>
              <p className="text-xs text-slate-300">
                {activeIndex + 1} / {safeImages.length}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={zoomOut}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10"
                aria-label="Zoom out"
              >
                −
              </button>
              <span className="min-w-14 text-center text-xs font-semibold text-slate-200">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={zoomIn}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10"
                aria-label="Zoom in"
              >
                +
              </button>
              <button
                type="button"
                onClick={closeLightbox}
                className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-slate-100"
                aria-label="Close photo viewer"
              >
                Close
              </button>
            </div>
          </div>

          <div
            className="absolute inset-0 flex items-center justify-center px-4 pb-6 pt-20 sm:px-16"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
          >
            {canNavigate && (
              <button
                type="button"
                onClick={showPrev}
                className="absolute left-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow hover:bg-white sm:flex"
                aria-label="Previous photo"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            )}

            <div
              className={`relative flex h-full w-full max-w-6xl items-center justify-center overflow-hidden ${
                zoom > 1 ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"
              }`}
              style={{ touchAction: "none" }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onDoubleClick={() => {
                if (zoom === 1) setZoom(2);
                else {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }
              }}
            >
              <img
                src={activeImage}
                alt={`${title} - View ${activeIndex + 1}`}
                className="max-h-full max-w-full select-none object-contain"
                draggable={false}
                onClick={handleImageClick}
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transition: pointerRef.current ? "none" : "transform 180ms ease-out",
                }}
              />
            </div>

            {canNavigate && (
              <button
                type="button"
                onClick={showNext}
                className="absolute right-3 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow hover:bg-white sm:flex"
                aria-label="Next photo"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-6 w-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>

          {canNavigate && (
            <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/10 bg-slate-950/70 px-3 py-3 backdrop-blur sm:px-5">
              <div className="mx-auto flex max-w-5xl gap-2 overflow-x-auto">
                {safeImages.map((src, idx) => (
                  <button
                    key={`${src}-lightbox-${idx}`}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      resetView();
                    }}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                      idx === activeIndex
                        ? "border-sky-400"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img src={src} alt={`Thumbnail ${idx + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
              <p className="mt-2 text-center text-[11px] text-slate-400">
                Swipe left/right to change photo. Pinch-zoom is supported by your browser, or use +/- buttons.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
