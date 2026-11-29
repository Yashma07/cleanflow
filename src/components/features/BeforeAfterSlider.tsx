"use client";

import { useState } from "react";
import { Calendar, MapPin, Scale, MoveHorizontal } from "lucide-react";
import { SampleDataBadge } from "@/components/ui/SampleDataBadge";
import { formatDate, formatKg } from "@/lib/formatters";

export interface TransformationItem {
  id: string;
  title: string;
  riverName: string;
  locationLabel: string;
  summary: string;
  beforeImageUrl: string;
  afterImageUrl: string;
  wasteRemovedKg: number;
  cleanedDate: string | Date;
  isSample: boolean;
}

export function BeforeAfterSlider({ item }: { item: TransformationItem }) {
  const [sliderPos, setSliderPos] = useState(50);

  return (
    <article className="surface-card overflow-hidden">
      <div className="relative h-64 w-full select-none overflow-hidden bg-forest-950 sm:h-72">
        {/* After image (full background) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.afterImageUrl}
          alt={`After cleanup: ${item.title}`}
          className="h-full w-full object-cover"
        />

        {/* Before image (clipped cleanly without resizing) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.beforeImageUrl}
            alt={`Before cleanup: ${item.title}`}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Vertical divider line */}
        <div
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.45)]"
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-forest-900 text-limeflow-300 shadow-lg">
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>

        {/* Corner Labels */}
        <span className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-full bg-forest-950/80 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
          Before
        </span>
        <span className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-full bg-limeflow-400 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-forest-950">
          After
        </span>

        {/* Accessible range control overlay */}
        <input
          type="range"
          min={5}
          max={95}
          value={sliderPos}
          onChange={(e) => setSliderPos(Number(e.target.value))}
          aria-label={`Compare before and after images for ${item.title}`}
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-forest-600">
            {item.riverName}
          </span>
          <SampleDataBadge isSample={item.isSample} compact />
        </div>

        <h3 className="mt-1.5 font-display text-lg font-bold text-forest-950">
          {item.title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-forest-700">
          {item.summary}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-forest-100 pt-3.5 text-xs font-medium text-forest-700">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-forest-500" />
            {item.locationLabel}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Scale className="h-3.5 w-3.5 text-limeflow-600" />
            {formatKg(item.wasteRemovedKg)} removed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-forest-500" />
            {formatDate(item.cleanedDate)}
          </span>
        </div>
      </div>
    </article>
  );
}
