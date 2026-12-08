import { lazy } from "react";

export type MapProvider = "maplibre" | "google";

/**
 * Which basemap to draw. Defaults to MapLibre, which needs no API key.
 * Set VITE_MAP_PROVIDER=google to use Google Maps instead.
 */
export const MAP_PROVIDER: MapProvider =
  import.meta.env.VITE_MAP_PROVIDER === "google" ? "google" : "maplibre";

/**
 * The chosen provider, loaded on demand.
 *
 * Vite replaces import.meta.env.VITE_MAP_PROVIDER with a constant at build
 * time, so the branch that is not chosen is dead code and is dropped: the
 * default build contains no Google Maps code, and a Google build contains no
 * MapLibre. The dynamic import also keeps the map library out of the main
 * chunk, so it loads after the page shell.
 */
export const Basemap = lazy(() =>
  MAP_PROVIDER === "google"
    ? import("./GoogleBasemap")
    : import("./MapLibreBasemap"),
);
