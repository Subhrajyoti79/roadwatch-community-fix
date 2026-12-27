import type * as Leaflet from "leaflet";
import { useEffect, useRef, useState } from "react";

import { getCategory, type Complaint } from "@/lib/complaints";
import { CITY } from "@/lib/sample-data";
import { cn } from "@/lib/utils";

type LeafletApi = typeof Leaflet;

function popupContent(complaint: Complaint): HTMLElement {
  // Built with textContent so citizen-entered text can never be read as HTML.
  const root = document.createElement("div");
  const line = (text: string, style: string) => {
    const el = document.createElement("div");
    el.textContent = text;
    el.setAttribute("style", style);
    root.appendChild(el);
  };
  line(getCategory(complaint.category).label, "font-weight:700;font-size:13px");
  line(complaint.location, "font-size:12px;margin-top:2px");
  line(
    `${complaint.status} · ${complaint.supports} ${complaint.supports === 1 ? "supporter" : "supporters"}`,
    "font-size:12px;margin-top:4px;opacity:.75",
  );
  line(complaint.id, "font-size:11px;margin-top:2px;opacity:.6");
  return root;
}

/** Free OpenStreetMap map (no API key) with one pin for every complaint that has coordinates. */
export function IssuesMap({ complaints, className }: { complaints: Complaint[]; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<LeafletApi | null>(null);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const layerRef = useRef<Leaflet.LayerGroup | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    import("leaflet")
      .then((mod) => {
        const container = containerRef.current;
        if (cancelled || !container) return;
        const L = ((mod as { default?: LeafletApi }).default ?? mod) as LeafletApi;
        const map = L.map(container).setView(CITY.center, CITY.zoom);
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);
        apiRef.current = L;
        mapRef.current = map;
        layerRef.current = L.layerGroup().addTo(map);
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const L = apiRef.current;
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !map || !layer) return;
    layer.clearLayers();
    const points: [number, number][] = [];
    for (const complaint of complaints) {
      if (complaint.lat === null || complaint.lng === null) continue;
      const point: [number, number] = [complaint.lat, complaint.lng];
      points.push(point);
      const statusKey = complaint.status.toLowerCase().replace(/\s+/g, "-");
      L.marker(point, {
        title: complaint.location,
        icon: L.divIcon({
          className: "",
          html: `<span class="rw-pin rw-pin-${statusKey}"></span>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
          popupAnchor: [0, -10],
        }),
      })
        .bindPopup(popupContent(complaint))
        .addTo(layer);
    }
    if (points.length > 0) {
      map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 15 });
    } else {
      map.setView(CITY.center, CITY.zoom);
    }
  }, [ready, complaints]);

  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-border bg-secondary", className)}>
      <div ref={containerRef} className="size-full" role="application" aria-label="Map of reported issues" />
      {!ready ? (
        <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
          {failed ? "The map couldn't load. The list still shows every issue." : "Loading map…"}
        </p>
      ) : null}
    </div>
  );
}
