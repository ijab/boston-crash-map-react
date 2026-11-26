import type { Crash, CrashFeatureCollection } from "./types";

// Crash times are stored in UTC. Convert them to the hour of day in Boston.
const bostonHour = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  hourCycle: "h23", // 0–23, so midnight is 0, not 24
});

/**
 *  Load crash featrues form a GeoJSON file and add a local hour
 * to each feature. Throws if the file cannot be fetched.
 */
export async function loadCrashes(url: string): Promise<Crash[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Could not load ${url} (HTTP ${response.status})`);
  }

  const { features } = (await response.json()) as CrashFeatureCollection;
  for (const feature of features) {
    feature.properties.hour = Number(
      bostonHour.format(new Date(feature.properties.time)),
    );
  }
  return features;
}
