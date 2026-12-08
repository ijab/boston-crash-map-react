import { useControl } from "react-map-gl/maplibre";
import { MapboxOverlay } from "@deck.gl/mapbox";
import type { MapboxOverlayProps } from "@deck.gl/mapbox";

/**
 * Puts deck.gl layers on top of the MapLibre map.
 *
 * The overlay is a MapLibre control, so react-map-gl's useControl owns its
 * lifecycle: it adds the control when this component mounts and removes it on
 * unmount. The component renders no DOM of its own.
 *
 * setProps runs on every render so the layers stay in step with React state.
 * Handing deck.gl a fresh layer list each time is the intended pattern: layers
 * are cheap descriptions, and deck.gl diffs them against the live ones.
 */
export function DeckGlOverlay(props: MapboxOverlayProps) {
  const overlay = useControl(() => new MapboxOverlay(props));
  overlay.setProps(props);
  return null;
}
