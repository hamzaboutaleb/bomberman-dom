import { h } from "../../core/view.js";

const arenaSize = 600;
const playerFrames = 3;
const playerAtlasColumns = 12;
const playerAtlasRows = 4;

export function Cell({ cell }) {
  const style = {
    left: `${(cell.x / arenaSize) * 100}%`,
    top: `${(cell.y / arenaSize) * 100}%`,
  };
  if (cell.type === "player") {
    const column = (cell.palette ?? 0) * playerFrames + (cell.walkFrame ?? 0);
    const row = cell.facing ?? 0;
    style.backgroundPosition = `${(column / (playerAtlasColumns - 1)) * 100}% ${(row / (playerAtlasRows - 1)) * 100}%`;
  }
  return (
    <div
      class={`tile map-cell ${cell.type}${cell.blastCore ? " blast-core" : ""}`}
      style={style}
      aria-hidden="true"
    ></div>
  );
}
