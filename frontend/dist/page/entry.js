import { h } from "../../core/view.js";
import { ws } from "../app.js";
import { WS_EVENETS } from "../constant.js";
const previewRows = ["#############", "#p.o..b..b..#", "#.#.#.#.#.#.#", "#..b....b...#", "#.#.#.*.#.#.#", "#b..**X**..b#", "#.#.#.*.#.#.#", "#...b.*..b..#", "#.#.#.#.#.#.#", "#..b..b...P.#", "#############"];
const previewTiles = {
  "#": "wall",
  ".": "floor",
  b: "block",
  p: "player",
  P: "player preview-player-teal",
  o: "bomb",
  "*": "explosion",
  X: "explosion blast-core"
};
export function EntryPage() {
  function onSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const name = formData.get("name");
    ws.emit(WS_EVENETS.SET_NAME, {
      name
    });
  }
  return h("main", {
    class: "entry-layout"
  }, h("div", {
    class: "entry-content"
  }, h("h1", null, "Enter the arena"), h("p", null, "Drop bombs, clear blocks, and outlast the other players"), h("form", {
    class: "entry-form",
    onSubmit: onSubmit
  }, h("label", {
    for: "playerName"
  }, "Player name"), h("input", {
    type: "text",
    name: "name",
    id: "playerName",
    required: true
  }), h("button", {
    class: "primary-button",
    type: "submit"
  }, "Join game"))), h("figure", {
    class: "arena-preview"
  }, h("div", {
    class: "preview-grid",
    "aria-hidden": "true"
  }, previewRows.join("").split("").map(tile => h("span", {
    class: `tile preview-tile ${previewTiles[tile]}`
  }))), h("figcaption", null, "Arena preview")));
}