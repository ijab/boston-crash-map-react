import { formatHour } from "../filters";
import type { MapMode } from "../types";
import { SegmentedControl } from "./SegmentedControl";

const MODES: { value: MapMode; label: string }[] = [
  { value: "points", label: "Points" },
  { value: "hexagons", label: "Hexagons" },
  { value: "heatmap", label: "Heatmap" },
];

interface ControlsProps {
  startHour: number;
  endHour: number;
  crashCount: number;
  onStartHourChange: (hour: number) => void;
  onEndHourChange: (hour: number) => void;
  mode: MapMode;
  onModeChange: (mode: MapMode) => void;
}

export function Controls({
  startHour,
  endHour,
  crashCount,
  onStartHourChange,
  onEndHourChange,
  mode,
  onModeChange,
}: ControlsProps) {
  return (
    <div className="controls">
      <SegmentedControl
        options={MODES}
        value={mode}
        onChange={onModeChange}
        label="Map style"
      />
      <label>
        From{" "}
        <input
          type="range"
          min={0}
          max={23}
          value={startHour}
          onChange={(event) => onStartHourChange(Number(event.target.value))}
          aria-label="Start hour"
        />{" "}
        {formatHour(startHour)}
      </label>
      <label>
        To{" "}
        <input
          type="range"
          min={0}
          max={23}
          value={endHour}
          onChange={(event) => onEndHourChange(Number(event.target.value))}
          aria-label="End hour"
        />{" "}
        {formatHour(endHour)}
      </label>
      <span className="count">{crashCount.toLocaleString()} crashes</span>
    </div>
  );
}
