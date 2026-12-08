import { Suspense, useEffect, useMemo, useState } from "react";
import type { Crash, MapMode } from "./types";
import { loadCrashes } from "./data";
import { Basemap } from "./map";
import { inHourRange } from "./filters";
import { Controls } from "./components/Controls";
import { getTooltip, LAYER_FACTORIES } from "./layers";

// BASE_URL is "/" in dev and "/boston-crash-map-react/" in the GitHub Pages
// build, and always ends in a slash. A bare "/crashes.geojson" would ask for
// the site root on Pages and 404.
const DATA_URL = `${import.meta.env.BASE_URL}crashes.geojson`; // from public/
const BOSTON = { lng: -71.08, lat: 42.36, zoom: 13 };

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

  const layer = LAYER_FACTORIES[mapMode]({
    crashes: data ?? [],
    filteredCrashes,
    startHour,
    endHour,
  });

  return (
    <>
      <Controls
        startHour={startHour}
        endHour={endHour}
        crashCount={filteredCrashes.length}
        onStartHourChange={setStartHour}
        onEndHourChange={setEndHour}
        mode={mapMode}
        onModeChange={setMapMode}
      />
      {/* The basemap arrives in its own chunk, so it is suspended on first paint. */}
      <Suspense fallback={<p className="status">Loading map …</p>}>
        <Basemap
          longitude={BOSTON.lng}
          latitude={BOSTON.lat}
          zoom={BOSTON.zoom}
          layers={[layer]}
          getTooltip={getTooltip}
        />
      </Suspense>
      {data === null && <p className="status">Loading crash data …</p>}
    </>
  );
}
