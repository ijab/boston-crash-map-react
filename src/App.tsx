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
// One shared empty array, so `data` keeps the same reference until the load
// finishes. A fresh [] on every render would re-run useMemo each time.
const NO_CRASHES_DATA: Crash[] = [];

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; crashes: Crash[] };

export default function App() {
  const [load, setLoad] = useState<LoadState>({ status: "loading" });
  const [startHour, setStartHour] = useState<number>(0);
  const [endHour, setEndHour] = useState<number>(23);
  const [mapMode, setMapMode] = useState<MapMode>("points");

  useEffect(() => {
    let cancelled = false;
    loadCrashes(DATA_URL)
      .then((result) => {
        if (cancelled === false) {
          setLoad({ status: "ready", crashes: result });
        }
      })
      .catch((error: unknown) => {
        console.error("Failed to load crash data:", error);
        if (cancelled === false) {
          setLoad({
            status: "error",
            message: "Please try reloading the page.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const data = load.status === "ready" ? load.crashes : NO_CRASHES_DATA;

  const filteredCrashes = useMemo(() => {
    return data.filter((crash) =>
      inHourRange(crash.properties.hour, startHour, endHour),
    );
  }, [data, startHour, endHour]);

  const layer = LAYER_FACTORIES[mapMode]({
    crashes: data,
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
      {load.status === "loading" && (
        <p className="status">Loading crash data …</p>
      )}
      {load.status === "error" && (
        <p className="status">Could not load crash data: {load.message}</p>
      )}
    </>
  );
}
