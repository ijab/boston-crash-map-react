/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "maplibre" (default) or "google". See src/map/index.ts. */
  readonly VITE_MAP_PROVIDER?: string;

  /** MapLibre only: a MapLibre-compatible style URL. Optional. */
  readonly VITE_MAP_STYLE?: string;

  /** Google only: required when VITE_MAP_PROVIDER is "google". */
  readonly VITE_MAPS_KEY?: string;
  readonly VITE_MAP_ID?: string;
}
