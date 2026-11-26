import { APIProvider, Map } from "@vis.gl/react-google-maps";
import { useEffect, useMemo, useState } from "react";
import type { Crash, MapMode } from "./types";
import { loadCrashes } from "./data";
import { DeckGlOverlay } from "./components/DeckGlOverlay";
import { inHourRange } from "./filters";
import { Controls } from "./components/Controls";
import { getTooltip, LAYER_FACTORIES } from "./layers";

const apiKey = import.meta.env.VITE_MAPS_KEY;
const mapId = import.meta.env.VITE_MAP_ID;
const DATA_URL = "/crashes.geojson"; // served from the public/ folder
const BOSTON = { lng: -71.08, lat: 42.36 };

export default function App() {
  const [data, setData] = useState<Crash[] | null>(null);
  const [startHour, setStartHour] = useState<number>(0);
  const [endHour, setEndHour] = useState<number>(23);
  const [mapMode, setMapMode] = useState<MapMode>("points");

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

  const filteredCrashes = useMemo(() => {
    if (data === null) return [];

    return data.filter((crash) =>
      inHourRange(crash.properties.hour, startHour, endHour),
    );
  }, [data, startHour, endHour]);

  if (!apiKey || !mapId) {
    return (
      <p className="status">
        Missing VITE_MAPS_KEY or VITE_MAP_ID. See .env.example.
      </p>
    );
  }

  const layer = LAYER_FACTORIES[mapMode]({
    crashes: data ?? [],
    filteredCrashes,
    startHour,
    endHour,
  });

  return (
    <APIProvider apiKey={apiKey}>
      <Controls
        startHour={startHour}
        endHour={endHour}
        crashCount={filteredCrashes.length}
        onStartHourChange={setStartHour}
        onEndHourChange={setEndHour}
        mode={mapMode}
        onModeChange={setMapMode}
      />
      <Map
        style={{ width: "100%", height: "100%" }}
        defaultCenter={BOSTON}
        defaultZoom={13}
        mapId={mapId}
        gestureHandling="greedy"
        tiltInteractionEnabled
        headingInteractionEnabled
      >
        <DeckGlOverlay layers={[layer]} getTooltip={getTooltip} />
      </Map>
      {data === null && <p className="status">"Loading crash data ..."</p>}
    </APIProvider>
  );
}
