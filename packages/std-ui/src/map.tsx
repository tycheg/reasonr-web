// Map is a map of a query's rows on MapLibre GL (plan 0033, W3): a marker per
// row at its position, captioned; the tiles come from the app manifest.
import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef } from "react";
import { useScreen, useT, type MapTiles, type Page } from "@tycheg/reasonr-runtime";
import { Button as AButton } from "antd";

type Any = Record<string, any>;

/** The tiles when the manifest names none: OpenStreetMap's. */
export const defaultTiles: MapTiles = {
  tiles: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: "© OpenStreetMap contributors",
};

/** rasterStyle is a MapLibre style of one raster tile source. */
export function rasterStyle(t: MapTiles): maplibregl.StyleSpecification {
  return {
    version: 8,
    sources: { tiles: { type: "raster", tiles: [t.tiles], tileSize: 256, attribution: t.attribution } },
    layers: [{ id: "tiles", type: "raster", source: "tiles" }],
  };
}

export interface Point {
  row: Any;
  lat: number;
  lon: number;
  label: string;
}

/** points are the rows with a position on the earth, in order. */
export function points(data: unknown, lat: (r: Any) => unknown, lon: (r: Any) => unknown, label?: (r: Any) => unknown): Point[] {
  const rows = (Array.isArray(data) ? data : ((data as Page<Any> | undefined)?.items ?? [])) as Any[];
  const num = (v: unknown) => (v === null || v === undefined || v === "" ? NaN : Number(v));
  return rows
    .map((row) => ({ row, lat: num(lat(row)), lon: num(lon(row)), label: label ? String(label(row) ?? "") : "" }))
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon) && Math.abs(p.lat) <= 90 && Math.abs(p.lon) <= 180);
}

export function Map(p: Any) {
  const { manifest } = useScreen();
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const markers = useRef<maplibregl.Marker[]>([]);
  const tiles = manifest?.map ?? defaultTiles;
  const pts = points(p.data, p.lat, p.lon, p.label);
  const key = JSON.stringify(pts.map((x) => [x.lat, x.lon, x.label]));

  useEffect(() => {
    if (!box.current) return;
    const m = new maplibregl.Map({ container: box.current, style: rasterStyle(tiles), center: [0, 0], zoom: 1 });
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
      markers.current = [];
    };
  }, [tiles.tiles, tiles.attribution]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    for (const mk of markers.current) mk.remove();
    markers.current = pts.map((pt) => {
      const mk = new maplibregl.Marker().setLngLat([pt.lon, pt.lat]);
      if (pt.label) mk.setPopup(new maplibregl.Popup({ offset: 24 }).setText(pt.label));
      const el = mk.getElement();
      el.title = pt.label;
      if (p.onOpen) el.addEventListener("dblclick", () => p.onOpen(pt.row));
      return mk.addTo(m);
    });
    if (pts.length > 0) {
      const b = new maplibregl.LngLatBounds();
      for (const pt of pts) b.extend([pt.lon, pt.lat]);
      m.fitBounds(b, { padding: 48, maxZoom: 15, duration: 0 });
    }
  }, [key]);

  return (
    <div {...p.rr.root}>
      <div ref={box} style={{ height: 360, width: "100%", borderRadius: 8, overflow: "hidden" }} role="region" aria-label={p.caption ?? "map"} />
      {p.hasMore && <AButton style={{ marginTop: 8 }} {...p.rr.more} onClick={p.loadMore}>{t("more")}</AButton>}
    </div>
  );
}
