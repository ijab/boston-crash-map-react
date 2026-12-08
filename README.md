# Boston Crash Map (React + TypeScript)

An interactive map of traffic crashes in Boston, built with React, TypeScript, and [deck.gl](https://deck.gl). The basemap comes from either MapLibre or Google Maps, chosen by configuration; the default is MapLibre over an [OpenFreeMap](https://openfreemap.org) basemap, which needs no API key.
Switch between individual points, 3D hexagon bins, and a heatmap, and filter crashes by time of day.

This is a rewrite of my [vanilla JavaScript version](https://github.com/ijab/boston-crash-map) with the same features.

<!-- Add a screenshot: save it as docs/screenshot.png -->
![Boston Crash Map](docs/screenshot.png)

## Features

- **Three views:** points colored by crash type (motor vehicle, pedestrian, bicycle), extruded hexagon bins, and a heatmap.
- **Time-of-day filter:** pick a start and end hour, including ranges that cross midnight (for example 22:00 to 04:00).
- **Tooltips:** hover a point for crash type, location, and time; hover a hexagon for its crash count.
- **Live count** of crashes in the selected time range.

## How it works

- **React state.** `App` owns all state: the crash data, the hour range, and the map mode. `Controls` is a controlled component. It shows the current values and reports changes through callbacks, so data flows one way.
- **Data loading.** `App` loads the GeoJSON in a `useEffect`. The cleanup function ignores the result if the component unmounts first, which also keeps React Strict Mode's double run in development safe.
- **Two basemap providers behind one type.** `src/map/types.ts` declares what a
  basemap must accept — a centre, a zoom, deck.gl layers, a tooltip function.
  `MapLibreBasemap` and `GoogleBasemap` each implement it, and `App` imports
  neither directly. The deck.gl layers are identical either way; only the map
  container and the way deck.gl attaches to it differ.
- **Only the chosen provider is downloaded.** The two map libraries share no
  API, so the choice can only be made at runtime, and a static import of both
  would ship both to every visitor. `src/map/index.ts` uses `React.lazy`, so
  each provider is its own chunk and only the selected one is fetched. An
  abstraction that costs the default user nothing is worth keeping; one that
  doubles their download is not.
- **The two overlays are a study in contrast.** On MapLibre, react-map-gl's
  `useControl` owns the overlay's lifecycle: one line. On Google, there is no
  equivalent, so the same job takes `useMap()`, a `useMemo`, and two effects.
  That gap is exactly why they are separate components rather than one with a
  branch inside.
- **Filtering on the GPU.** The points layer uses `DataFilterExtension` with category filtering. The full dataset is uploaded once, and dragging the slider only changes which hours are visible. Category filtering, rather than a numeric range, is what lets a range cross midnight.
- **Filtering on the CPU.** `HexagonLayer` aggregates on the CPU and does not support `DataFilterExtension`, so it gets a pre-filtered array, as does `HeatmapLayer`. The filtered array comes from `useMemo`, so it only changes when the data or the hour range changes.
- **Types.** `types.ts` describes the GeoJSON data. A `Record<MapMode, ...>` maps each view to its layer factory, so adding a new view without a layer is a compile error.

## Project structure

```
src/
  App.tsx                    app state, data loading, and layout
  components/
    Controls.tsx             view buttons, hour sliders, and crash count
  map/
    types.ts                 the contract every basemap provider implements
    index.ts                 picks a provider and loads it lazily
    MapLibreBasemap.tsx      MapLibre + OpenFreeMap (default, no API key)
    GoogleBasemap.tsx        Google Maps (needs a key and a vector Map ID)
  layers.ts                  deck.gl layer factories and tooltips
  data.ts                    loads crash data and adds the local hour
  filters.ts                 pure time-of-day helpers (unit tested)
  types.ts                   types for the crash data and map modes
tests/
  filters.test.ts
public/
  crashes.geojson            crash data
```

## Getting started

You need Node.js 20 or later. Nothing else: by default the basemap comes from
OpenFreeMap, which serves MapLibre styles built from OpenStreetMap data with
no API key.

```bash
npm install
npm run dev
```

To change the basemap style, or to use Google Maps instead, copy
`.env.example` to `.env.local` and read the comments there. Google needs an
API key and a **vector** Map ID, and that key ends up readable in the bundle,
so restrict it by HTTP referrer before deploying with it.

Other scripts:

| Command | What it does |
| --- | --- |
| `npm test` | Run unit tests with Vitest |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run lint` | Lint with oxlint |

## Data

Crash records come from the City of Boston's [Vision Zero Crash Records](https://data.boston.gov/dataset/vision-zero-crash-records) dataset on Analyze Boston. `public/crashes.geojson` was generated with the conversion script in the [vanilla JavaScript version](https://github.com/ijab/boston-crash-map).

## Vanilla JS vs. React

| | Vanilla JS | React + TypeScript |
| --- | --- | --- |
| State | One `state` object, plus a `render()` call after every change | `useState`; React re-renders on change |
| UI updates | Find elements with `getElementById` and set them by hand | Components describe the UI from props |
| Filter cache | Hand-written cache of the last result | `useMemo` |
| Map setup | `new GoogleMapsOverlay()` and `setMap()` | A `DeckGlOverlay` component on react-map-gl's `useControl` |
| Types | JSDoc comments | Checked at build time |

## Next steps

- Serve the data from a Django + PostGIS API and load only the area in view.
- Add component tests with React Testing Library.
