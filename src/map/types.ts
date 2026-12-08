import type { Layer, PickingInfo } from "@deck.gl/core";

/**
 * What every basemap provider must accept.
 *
 * The deck.gl layers are the same whichever provider draws them: only the map
 * container and the way deck.gl attaches to it differ. Keeping that difference
 * behind this one type is what lets App stay provider-agnostic.
 */
export type BasemapProps = {
  longitude: number;
  latitude: number;
  zoom: number;
  layers: Layer[];
  getTooltip: (info: PickingInfo) => string | null;
};
