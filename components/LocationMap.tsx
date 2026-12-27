"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, Minimize2 } from "lucide-react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Map as MlMapType } from "maplibre-gl";

type Props = { city: string; lat: number; lng: number };

const STYLE_LIGHT = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const STYLE_DARK = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const WORKER_URL = "/maplibre-gl-worker.mjs";

// CARTO's styles prefer name:en — swap it for name:zh-Hans so labels come out in Chinese.
const styleCache: Record<string, unknown> = {};
async function getStyle(url: string): Promise<unknown> {
  if (styleCache[url]) return styleCache[url];
  const res = await fetch(url);
  const json = await res.json();
  const localized = JSON.parse(JSON.stringify(json).split('"name:en"').join('"name:zh-Hans"'));
  styleCache[url] = localized;
  return localized;
}

function MapCanvas({ lat, lng }: { lat: number; lng: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let dead = false;
    let map: MlMapType | null = null;
    let mo: MutationObserver | null = null;
    (async () => {
      const { Map: MlMap, Marker, setWorkerUrl } = await import("maplibre-gl");
      setWorkerUrl(WORKER_URL);
      if (dead || !ref.current) return;
      const isDark = document.documentElement.dataset.theme === "dark";
      const [lightStyle, darkStyle] = await Promise.all([getStyle(STYLE_LIGHT), getStyle(STYLE_DARK)]);
      if (dead || !ref.current) return;
      map = new MlMap({
        container: ref.current,
        style: (isDark ? darkStyle : lightStyle) as never,
        center: [lng, lat],
        zoom: 9.4,
        attributionControl: false,
        scrollZoom: false,
        dragRotate: false,
        pitchWithRotate: false,
        doubleClickZoom: false,
      });
      const pin = document.createElement("div");
      pin.className = "map-pin";
      pin.innerHTML = '<span class="map-pin-ring"></span><span class="map-pin-dot"></span>';
      new Marker({ element: pin, anchor: "center" }).setLngLat([lng, lat]).addTo(map);

      mo = new MutationObserver(() => {
        const dark = document.documentElement.dataset.theme === "dark";
        if (map) map.setStyle((dark ? darkStyle : lightStyle) as never);
      });
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    })();

    return () => {
      dead = true;
      mo?.disconnect();
      map?.remove();
    };
  }, [lat, lng]);

  return <div className="map-canvas" ref={ref} />;
}

export default function LocationMap({ city, lat, lng }: Props) {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState({ city, lat, lng });

  // The page is static; pick up a place changed at runtime (local admin) without a rebuild.
  useEffect(() => {
    let alive = true;
    fetch("/api/place/", { cache: "no-cache" })
      .then((r) => r.json())
      .then((j) => {
        if (!alive || !j?.ok || !j.place) return;
        const p = j.place;
        if (p.city !== city || p.lat !== lat || p.lng !== lng) {
          setPlace({ city: p.city, lat: p.lat, lng: p.lng });
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [city, lat, lng]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <div className="map-card">
        <MapCanvas lat={place.lat} lng={place.lng} />
        <span className="map-city">{place.city}</span>
        <button
          type="button"
          className="map-expand"
          onClick={() => setOpen(true)}
          aria-label="全屏查看地图"
          title="全屏"
        >
          <Maximize2 size={14} strokeWidth={1.8} />
        </button>
      </div>

      {open &&
        createPortal(
          <div className="map-overlay" role="dialog" aria-modal="true" aria-label={`${place.city}地图`}>
            <div className="map-card map-full">
              <MapCanvas lat={place.lat} lng={place.lng} />
              <span className="map-city">{place.city}</span>
              <button
                type="button"
                className="map-expand"
                onClick={() => setOpen(false)}
                aria-label="关闭全屏地图"
                title="关闭"
              >
                <Minimize2 size={14} strokeWidth={1.8} />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
