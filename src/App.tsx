import { APIProvider, Map } from "@vis.gl/react-google-maps";
import { useEffect, useState } from "react";
import { ScatterplotLayer } from "@deck.gl/layers";
import type { Color } from "@deck.gl/core";
import type { Crash, TravelMode } from "./types";
import { loadCrashes } from "./data";
import { DeckGlOverlay } from "./components/DeckGlOverlay";

const apiKey = import.meta.env.VITE_MAPS_KEY;
const mapId = import.meta.env.VITE_MAP_ID;
const DATA_URL = "/crashes.geojson"; // served from the public/ folder
const BOSTON = { lng: -71.08, lat: 42.36 };
const DEFAULT_COLOR: Color = [128, 128, 128, 160];
const MODE_COLOR: Record<TravelMode, Color> = {
  mv: [220, 50, 50, 160], // 红
  ped: [255, 160, 0, 200], // 橙
  bike: [40, 120, 220, 200], // 蓝
};

export default function App() {
  const [data, setData] = useState<Crash[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadCrashes(DATA_URL).then((result) => {
      if (cancelled === false) {
        setData(result);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!apiKey || !mapId) {
    return (
      <p className="status">
        Missing VITE_MAPS_KEY or VITE_MAP_ID. See .env.example.
      </p>
    );
  }

  const layer = new ScatterplotLayer<Crash>({
    id: "points",
    data,
    getPosition: (crash) => crash.geometry.coordinates, // [经度, 纬度]
    getRadius: 3,
    radiusUnits: "pixels",
    getFillColor: (crash) => MODE_COLOR[crash.properties.mode] ?? DEFAULT_COLOR,
  });

  return (
    <APIProvider apiKey={apiKey}>
      <Map
        style={{ width: "100%", height: "100%" }}
        defaultCenter={BOSTON}
        defaultZoom={13}
        mapId={mapId}
        gestureHandling="greedy"
        tiltInteractionEnabled
        headingInteractionEnabled
      >
        <DeckGlOverlay layers={[layer]} />
      </Map>
      <p className="status">
        {data !== null
          ? `Loaded ${data.length.toLocaleString()} crashes`
          : "Loading crash data ..."}
      </p>
    </APIProvider>
  );
}
