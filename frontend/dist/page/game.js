import { For } from "../../core/For.js";
import { h } from "../../core/view.js";
import { ws } from "../app.js";
import { Cell } from "../components/cell.js";
import { Chat } from "../components/chat.js";
import { PopUp } from "../components/popup.js";
import { GAME_EVENTS } from "../constant.js";
import { game, popup } from "../state.js";
const movementKeys = new Set(["ArrowUp", "ArrowLeft", "ArrowDown", "ArrowRight"]);
export function GamePage() {
  const pressedKeys = new Set();
  function sendMovement() {
    ws.emit(GAME_EVENTS.MOVE, {
      x: Number(pressedKeys.has("ArrowRight")) - Number(pressedKeys.has("ArrowLeft")),
      y: Number(pressedKeys.has("ArrowDown")) - Number(pressedKeys.has("ArrowUp"))
    });
  }
  function onKeyup(event) {
    if (pressedKeys.delete(event.key)) sendMovement();
  }
  function onKeydown(event) {
    const {
      key
    } = event;
    if (key === " ") {
      event.preventDefault();
      ws.emit(GAME_EVENTS.PLACE_BOMB);
    } else if (movementKeys.has(key)) {
      event.preventDefault();
      if (pressedKeys.has(key)) return;
      pressedKeys.add(key);
      sendMovement();
    }
  }
  function releaseKeys() {
    if (!pressedKeys.size) return;
    pressedKeys.clear();
    sendMovement();
  }
  return h("main", {
    class: "game-layout"
  }, () => popup.isOpen.value ? h(PopUp, null) : null, h("div", {
    class: "screen-header game-header"
  }, h("div", null, h("h1", null, "Arena"), h("p", null, "Playing as ", h("span", {
    class: "player-name"
  }, game.playerName))), h("dl", {
    class: "game-stats"
  }, h("div", null, h("dt", null, "Lives"), h("dd", null, game.life)), h("div", null, h("dt", null, "Bombs"), h("dd", null, game.bombs)), h("div", null, h("dt", null, "Bomb range"), h("dd", null, game.bombRange)), h("div", null, h("dt", null, "Speed"), h("dd", null, game.speed)), h("div", null, h("dt", null, "Max bombs"), h("dd", null, game.maxBombs)))), h("div", {
    class: "arena-frame"
  }, h(For, {
    each: game.objects,
    container: h("div", {
      tabindex: "0",
      class: "game-map",
      role: "region",
      "aria-label": "Game board",
      "aria-describedby": "arena-controls",
      onKeyDown: onKeydown,
      onKeyUp: onKeyup,
      onBlur: releaseKeys,
      onMount: board => {
        board.focus({
          preventScroll: true
        });
        window.addEventListener("blur", releaseKeys);
      },
      onUnmount: () => {
        window.removeEventListener("blur", releaseKeys);
        releaseKeys();
      }
    }),
    component: cell => h(Cell, {
      cell: cell
    })
  }), h("div", {
    class: "arena-controls",
    id: "arena-controls"
  }, h("span", null, h("kbd", null, "\u2191"), " ", h("kbd", null, "\u2190"), " ", h("kbd", null, "\u2193"), " ", h("kbd", null, "\u2192"), " Move"), h("span", null, h("kbd", null, "Space"), " Place bomb"))), h(Chat, null));
}