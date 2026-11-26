import { ScatterplotLayer } from "@deck.gl/layers";
import { HexagonLayer, HeatmapLayer } from "@deck.gl/aggregation-layers";
import type { Color, Layer, PickingInfo } from "@deck.gl/core";
import { DataFilterExtension } from "@deck.gl/extensions";
import type { DataFilterExtensionProps } from "@deck.gl/extensions";
import type { Crash, LayerInput, TravelMode, MapMode } from "./types";
import { hoursInRange } from "./filters";

const DEFAULT_COLOR: Color = [128, 128, 128, 160];
const MODE_COLOR: Record<TravelMode, Color> = {
  mv: [220, 50, 50, 160], // 红
  ped: [255, 160, 0, 200], // 橙
  bike: [40, 120, 220, 200], // 蓝
};
const MODE_LABELS: Record<TravelMode, string> = {
  mv: "Motor vehicle",
  ped: "Pedestrian",
  bike: "Bicycle",
};

// GeoJSON and deck.gl both use [longitude, latitude].
const getPosition = (feature: Crash) => feature.geometry.coordinates;

const hourFilterExtension = new DataFilterExtension({ categorySize: 1 });

function makePointsLayer({ crashes, startHour, endHour }: LayerInput): Layer {
  return new ScatterplotLayer<Crash, DataFilterExtensionProps<Crash>>({
    id: "points",
    data: crashes,
    getPosition,
    getRadius: 3,
    radiusUnits: "pixels",
    getFillColor: (crash) => MODE_COLOR[crash.properties.mode] ?? DEFAULT_COLOR,
    pickable: true,
    extensions: [hourFilterExtension],
    getFilterCategory: (crash) => crash.properties.hour,
    filterCategories: hoursInRange(startHour, endHour),
  });
}

// HexagonLayer aggregates on the CPU and does not support DataFilterExtension.
// HeatmapLayer did not filter in this setup (deck.gl 9.4 + GoogleMapsOverlay).
// Both get a pre-filtered array instead.

function makeHexagonLayer({ filteredCrashes }: LayerInput): Layer {
  return new HexagonLayer<Crash>({
    id: "hexagons",
    data: filteredCrashes,
    getPosition,
    radius: 200, // meters
    extruded: true, // taller columns mean more crashes
    elevationScale: 4,
    coverage: 0.9, // leave a small gap between hexagons
    pickable: true,
  });
}

function makeHeatmapLayer({ filteredCrashes }: LayerInput): Layer {
  return new HeatmapLayer<Crash>({
    id: "heatmap",
    data: filteredCrashes,
    getPosition,
    radiusPixels: 30,
    intensity: 1,
    threshold: 0.05,
  });
}

export const LAYER_FACTORIES: Record<MapMode, (input: LayerInput) => Layer> = {
  points: makePointsLayer,
  hexagons: makeHexagonLayer,
  heatmap: makeHeatmapLayer,
};

/** Tooltip text for the object under the cursor, or null for none. */
export function getTooltip({ object, layer }: PickingInfo): string | null {
  if (!object) {
    return null;
  }
  if (layer?.id === "hexagons") {
    return `${object.count} crashes`;
  }

  const { mode, locationType, street, crossStreet, time } = (object as Crash)
    .properties;
  const place =
    [street, crossStreet].filter(Boolean).join(" & ") || "Unknown location";
  return [
    `${MODE_LABELS[mode] ?? mode} · ${locationType}`,
    place,
    new Date(time).toLocaleString("en-US", { timeZone: "America/New_York" }),
  ].join("\n");
}
