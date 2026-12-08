import { Map, useControl } from "react-map-gl/maplibre";
import { setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
// MapLibre finds its worker by a path relative to its own module file. That
// breaks under Vite: in dev the module is pre-bundled into node_modules/.vite
// without the worker next to it, and the production build never emits the
// worker at all ("Worker failed to load"). Importing the worker with ?url makes
// Vite serve it in dev and emit it (with the base path) in the build. The
// worker file is self-contained, so copying it as a plain asset is safe.
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";
import { MapboxOverlay } from "@deck.gl/mapbox";
import type { MapboxOverlayProps } from "@deck.gl/mapbox";
import type { BasemapProps } from "./types";

// Any MapLibre-compatible style URL works: another OpenFreeMap style (bright,
// liberty, dark, fiord), a self-hosted one, or a commercial provider's with
// its key in the URL. Set VITE_MAP_STYLE to override.
//
// The default is OpenFreeMap, built from OpenStreetMap data. It needs no API
// key and has no request limits, so nothing secret ends up in the bundle and
// there is no key to restrict or rotate.
const DEFAULT_STYLE = "https://tiles.openfreemap.org/styles/positron";

setWorkerUrl(workerUrl);

/**
 * Puts deck.gl layers on top of the MapLibre map.
 *
 * The overlay is a MapLibre control, so react-map-gl's useControl owns its
 * lifecycle: added on mount, removed on unmount. setProps runs on every render
 * so the layers stay in step with React state. Handing deck.gl a fresh layer
 * list each time is the intended pattern — layers are cheap descriptions, and
 * deck.gl diffs them against the live ones.
 */
function DeckGlOverlay(props: MapboxOverlayProps) {
  const overlay = useControl(() => new MapboxOverlay(props));
  overlay.setProps(props);
  return null;
}

export default function MapLibreBasemap({
  longitude,
  latitude,
  zoom,
  layers,
  getTooltip,
}: BasemapProps) {
  return (
    <Map
      style={{ width: "100%", height: "100%" }}
      initialViewState={{ longitude, latitude, zoom }}
      mapStyle={import.meta.env.VITE_MAP_STYLE ?? DEFAULT_STYLE}
    >
      <DeckGlOverlay layers={layers} getTooltip={getTooltip} />
    </Map>
  );
}
