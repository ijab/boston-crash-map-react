export type TravelMode = "mv" | "ped" | "bike";

export interface CrashProperties {
  mode: TravelMode;
  locationType: string;
  street: string | null;
  crossStreet: string | null;
  time: string; // ISO date string in UTC
  hour: number; // 0 - 23 in Boston time
}

export interface Crash {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number]; // [longtitue, latitude]
  };
  properties: CrashProperties;
}

// npm has a package @types/geojson, which can be used
// but now for simplicity, define an interface
export interface CrashFeatureCollection {
  type: "FeatureCollection";
  features: Crash[];
}

export interface LayerInput {
  crashes: Crash[];
  filteredCrashes: Crash[];
  startHour: number;
  endHour: number;
}

export type MapMode = "points" | "hexagons" | "heatmap";
