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
      y: Number(pressedKeys.has("ArrowDown")) - Number(pressedKeys.has("ArrowUp")),
    });
  }

  function onKeyup(event) {
    if (pressedKeys.delete(event.key)) sendMovement();
  }

  function onKeydown(event) {
    const { key } = event;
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

  return (
    <main class="game-layout">
      {() => popup.isOpen.value ? <PopUp /> : null}
      <div class="screen-header game-header">
        <div>
          <h1>Arena</h1>
          <p>Playing as <span class="player-name">{game.playerName}</span></p>
        </div>
        <dl class="game-stats">
          <div><dt>Lives</dt><dd>{game.life}</dd></div>
          <div><dt>Bombs</dt><dd>{game.bombs}</dd></div>
          <div><dt>Bomb range</dt><dd>{game.bombRange}</dd></div>
          <div><dt>Speed</dt><dd>{game.speed}</dd></div>
          <div><dt>Max bombs</dt><dd>{game.maxBombs}</dd></div>
        </dl>
      </div>
      <div class="arena-frame">
        <For
          each={game.objects}
          container={
            <div
              tabindex="0"
              class="game-map"
              role="region"
              aria-label="Game board"
              aria-describedby="arena-controls"
              onKeyDown={onKeydown}
              onKeyUp={onKeyup}
              onBlur={releaseKeys}
              onMount={(board) => {
                board.focus({ preventScroll: true });
                window.addEventListener("blur", releaseKeys);
              }}
              onUnmount={() => {
                window.removeEventListener("blur", releaseKeys);
                releaseKeys();
              }}
            ></div>
          }
          component={(cell) => <Cell cell={cell} />}
        />
        <div class="arena-controls" id="arena-controls">
          <span><kbd>↑</kbd> <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> Move</span>
          <span><kbd>Space</kbd> Place bomb</span>
        </div>
      </div>
      <Chat />
    </main>
  );
}
