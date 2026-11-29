"use client";

import dynamic from "next/dynamic";
import type { MapMarkerItem } from "./LeafletMap";

const DynamicLeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 w-full items-center justify-center rounded-2xl border border-forest-100 bg-forest-50 text-sm text-forest-700">
      Loading interactive river map...
    </div>
  ),
});

export function LocationPickerMap({
  latitude,
  longitude,
  onSelectLocation,
  heightClass,
}: {
  latitude: number;
  longitude: number;
  onSelectLocation: (lat: number, lng: number) => void;
  heightClass?: string;
}) {
  return (
    <DynamicLeafletMap
      mode="picker"
      latitude={latitude}
      longitude={longitude}
      onSelectLocation={onSelectLocation}
      heightClass={heightClass}
    />
  );
}

export function PollutionMarkersMap({
  markers,
  heightClass,
}: {
  markers: MapMarkerItem[];
  heightClass?: string;
}) {
  return (
    <DynamicLeafletMap
      mode="markers"
      markers={markers}
      heightClass={heightClass}
    />
  );
}
