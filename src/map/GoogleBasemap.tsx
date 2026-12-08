import { useEffect, useMemo } from "react";
import { APIProvider, Map, useMap } from "@vis.gl/react-google-maps";
import { GoogleMapsOverlay } from "@deck.gl/google-maps";
import type { GoogleMapsOverlayProps } from "@deck.gl/google-maps";
import type { BasemapProps } from "./types";

// Google needs both an API key and a vector Map ID. Unlike the MapLibre path,
// the key is inlined into the bundle and readable by anyone, so restrict it by
// HTTP referrer and cap its daily quota in the Google Cloud Console before
// deploying with this provider.
const apiKey = import.meta.env.VITE_MAPS_KEY;
const mapId = import.meta.env.VITE_MAP_ID;

/**
 * Puts deck.gl layers on top of the Google map.
 *
 * Google's React bindings have no useControl equivalent, so the overlay's
 * lifecycle is wired by hand: create it once, attach it when the map instance
 * appears, detach on cleanup. Compare MapLibreBasemap, where one hook does all
 * of this — the difference is the reason the two providers are separate
 * components rather than one with a branch inside.
 */
function DeckGlOverlay(props: GoogleMapsOverlayProps) {
  const map = useMap();
  const overlay = useMemo(() => new GoogleMapsOverlay({ layers: [] }), []);

  useEffect(() => {
    overlay.setMap(map);
    return () => overlay.setMap(null);
  }, [map, overlay]);

  useEffect(() => {
    overlay.setProps(props);
  });

  return null;
}

export default function GoogleBasemap({
  longitude,
  latitude,
  zoom,
  layers,
  getTooltip,
}: BasemapProps) {
  if (!apiKey || !mapId) {
    return (
      <p className="status">
        VITE_MAP_PROVIDER is google, but VITE_MAPS_KEY or VITE_MAP_ID is
        missing. See .env.example.
      </p>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        style={{ width: "100%", height: "100%" }}
        defaultCenter={{ lng: longitude, lat: latitude }}
        defaultZoom={zoom}
        mapId={mapId}
        gestureHandling="greedy"
        tiltInteractionEnabled
        headingInteractionEnabled
      >
        <DeckGlOverlay layers={layers} getTooltip={getTooltip} />
      </Map>
    </APIProvider>
  );
}
