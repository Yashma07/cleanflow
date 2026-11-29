"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";

export interface MapMarkerItem {
  id: string;
  title: string;
  subtitle?: string;
  latitude: number;
  longitude: number;
  badge?: string;
  href?: string;
  color?: "forest" | "lime" | "amber" | "rose" | "teal";
}

interface LeafletMapProps {
  mode: "picker" | "markers";
  latitude?: number;
  longitude?: number;
  onSelectLocation?: (lat: number, lng: number) => void;
  markers?: MapMarkerItem[];
  heightClass?: string;
}

const COLOR_HEX: Record<string, string> = {
  forest: "#1c593c",
  lime: "#7ac618",
  amber: "#d97706",
  rose: "#e11d48",
  teal: "#1896a3",
};

function createPinIcon(colorKey = "forest") {
  const fill = COLOR_HEX[colorKey] ?? COLOR_HEX.forest;
  return L.divIcon({
    className: "cleanflow-map-pin",
    html: `<div style="width:24px;height:24px;border-radius:9999px;background:${fill};border:3px solid #ffffff;box-shadow:0 4px 12px rgba(9,32,22,0.35);"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14],
  });
}

export default function LeafletMap({
  mode,
  latitude = 45.5152,
  longitude = -122.6784,
  onSelectLocation,
  markers = [],
  heightClass = "h-72",
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [tileWarning, setTileWarning] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [latitude, longitude],
      zoom: mode === "picker" ? 12 : 11,
      scrollWheelZoom: false,
    });

    const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
    });

    tiles.on("tileerror", () => {
      setTileWarning(true);
    });
    tiles.on("tileload", () => {
      setTileWarning(false);
    });

    tiles.addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    if (mode === "picker" && onSelectLocation) {
      map.on("click", (e: L.LeafletMouseEvent) => {
        onSelectLocation(
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6))
        );
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (mode === "picker") {
      const marker = L.marker([latitude, longitude], {
        icon: createPinIcon("lime"),
      });
      marker.bindPopup(
        `<strong>Selected River Point</strong><br/>${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
      );
      marker.addTo(group);
      map.setView([latitude, longitude], map.getZoom());
    } else if (markers.length > 0) {
      const bounds: L.LatLngExpression[] = [];
      for (const item of markers) {
        const m = L.marker([item.latitude, item.longitude], {
          icon: createPinIcon(item.color ?? "forest"),
        });
        const linkMarkup = item.href
          ? `<div style="margin-top:8px"><a href="${escapeHtml(item.href)}" style="color:#1c593c;font-weight:700;font-size:12px;text-decoration:underline">View Details &rarr;</a></div>`
          : "";
        m.bindPopup(
          `<div style="min-width:170px">
            <strong>${escapeHtml(item.title)}</strong>
            ${item.subtitle ? `<p style="margin:4px 0 0;font-size:12px;color:#475569">${escapeHtml(item.subtitle)}</p>` : ""}
            ${item.badge ? `<span style="display:inline-block;margin-top:6px;padding:2px 8px;border-radius:999px;background:#f1f8f4;color:#1c593c;font-size:11px;font-weight:600">${escapeHtml(item.badge)}</span>` : ""}
            ${linkMarkup}
          </div>`
        );
        m.addTo(group);
        bounds.push([item.latitude, item.longitude]);
      }
      if (bounds.length === 1) {
        map.setView(bounds[0], 13);
      } else {
        map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36] });
      }
    }
  }, [mode, latitude, longitude, markers]);

  return (
    <div className="space-y-2">
      <div
        ref={containerRef}
        className={`w-full overflow-hidden rounded-2xl border border-forest-200 bg-forest-50 ${heightClass}`}
      />
      {tileWarning && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Map background tiles could not be loaded (network offline or blocked).
          Interactive pin coordinates and markers still work.
        </p>
      )}
    </div>
  );
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
