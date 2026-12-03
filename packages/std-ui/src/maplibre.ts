// MapLibre and its worker: the worker is a module of its own, which MapLibre
// looks for next to itself; Vite gives it a URL among the build's assets.
import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";

maplibregl.setWorkerUrl(workerUrl);

export { maplibregl };
