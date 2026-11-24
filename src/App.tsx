import { APIProvider, Map } from "@vis.gl/react-google-maps";

export default function App() {
  const apiKey = import.meta.env.VITE_MAPS_KEY;
  const mapId = import.meta.env.VITE_MAP_ID;

  if (!apiKey || !mapId) {
    return (
      <p className="status">
        Missing VITE_MAPS_KEY or VITE_MAP_ID. See .env.example.
      </p>
    );
  }

  const BOSTON = { lng: -71.08, lat: 42.36 };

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
      />
    </APIProvider>
  );
}
