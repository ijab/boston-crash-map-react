# Boston Crash Map (React + TypeScript)

An interactive map of traffic crashes in Boston, built with React, TypeScript, and [deck.gl](https://deck.gl) on Google Maps.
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
- **deck.gl in React.** `DeckGlOverlay` renders nothing. It creates one `GoogleMapsOverlay`, attaches it to the map from `useMap()`, detaches it on cleanup, and passes the latest layers on every render. deck.gl draws into the Google vector map's own WebGL context (interleaved mode), so layers stay in sync with tilt and rotation.
- **Filtering on the GPU.** The points layer uses `DataFilterExtension` with category filtering. The full dataset is uploaded once, and dragging the slider only changes which hours are visible. Category filtering, rather than a numeric range, is what lets a range cross midnight.
- **Filtering on the CPU.** `HexagonLayer` aggregates on the CPU and does not support `DataFilterExtension`, so it gets a pre-filtered array, as does `HeatmapLayer`. The filtered array comes from `useMemo`, so it only changes when the data or the hour range changes.
- **Types.** `types.ts` describes the GeoJSON data. A `Record<MapMode, ...>` maps each view to its layer factory, so adding a new view without a layer is a compile error.

## Project structure

```
src/
  App.tsx                    app state, data loading, and layout
  components/
    Controls.tsx             view buttons, hour sliders, and crash count
    DeckGlOverlay.tsx        connects deck.gl to the Google map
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

You need Node.js 20 or later, a Google Maps API key, and a **vector** Map ID.

```bash
npm install
cp .env.example .env.local   # then add your API key and Map ID
npm run dev
```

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
| Map setup | `new GoogleMapsOverlay()` and `setMap()` | A small `DeckGlOverlay` component with effects |
| Types | JSDoc comments | Checked at build time |

## Next steps

- Serve the data from a Django + PostGIS API and load only the area in view.
- Add component tests with React Testing Library.
