import { useEffect, useMemo } from "react";
import { useMap } from "@vis.gl/react-google-maps";
import { GoogleMapsOverlay } from "@deck.gl/google-maps";
import type { GoogleMapsOverlayProps } from "@deck.gl/google-maps";

export function DeckGlOverlay(props: GoogleMapsOverlayProps) {
  const map = useMap();

  const overlay = useMemo(() => {
    return new GoogleMapsOverlay({ layers: [] });
  }, []);

  useEffect(() => {
    overlay.setMap(map);

    return () => overlay.setMap(null);
  }, [map, overlay]);

  useEffect(() => {
    overlay.setProps(props);
  });

  return null;
}
