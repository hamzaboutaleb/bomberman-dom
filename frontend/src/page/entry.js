import { h } from "../../core/view.js";
import { ws } from "../app.js";
import { WS_EVENETS } from "../constant.js";

const previewRows = [
  "#############",
  "#p.o..b..b..#",
  "#.#.#.#.#.#.#",
  "#..b....b...#",
  "#.#.#.*.#.#.#",
  "#b..**X**..b#",
  "#.#.#.*.#.#.#",
  "#...b.*..b..#",
  "#.#.#.#.#.#.#",
  "#..b..b...P.#",
  "#############",
];

const previewTiles = {
  "#": "wall",
  ".": "floor",
  b: "block",
  p: "player",
  P: "player preview-player-teal",
  o: "bomb",
  "*": "explosion",
  X: "explosion blast-core",
};

export function EntryPage() {
  function onSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get("name");
    ws.emit(WS_EVENETS.SET_NAME, { name });
  }
  return (
    <main class="entry-layout">
      <div class="entry-content">
        <h1>Enter the arena</h1>
        <p>Drop bombs, clear blocks, and outlast the other players</p>
        <form class="entry-form" onSubmit={onSubmit}>
          <label for="playerName">Player name</label>
          <input
            type="text"
            name="name"
            id="playerName"
            required
          />
          <button class="primary-button" type="submit">Join game</button>
        </form>
      </div>
      <figure class="arena-preview">
        <div class="preview-grid" aria-hidden="true">
          {previewRows.join("").split("").map((tile) => (
            <span class={`tile preview-tile ${previewTiles[tile]}`}></span>
          ))}
        </div>
        <figcaption>Arena preview</figcaption>
      </figure>
    </main>
  );
}
