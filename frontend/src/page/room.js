import { For } from "../../core/For.js";
import { h } from "../../core/view.js";
import { Chat } from "../components/chat.js";
import { room } from "../state.js";

export function RoomPage() {
  let timer;

  function startTimer() {
    timer = setInterval(() => {
      if (room.time.value != null) {
        room.time.value = Math.max(0, room.time.value - 1);
      }
    }, 1000);
  }

  function statusText() {
    if (room.type.value === "COUNTDOWN") return "Match starting";
    if (room.time.value != null) return "Waiting for more players";
    return "Waiting for another player";
  }

  return (
    <main
      class="waiting-room"
      onMount={startTimer}
      onUnmount={() => clearInterval(timer)}
    >
      <div class="screen-header">
        <div>
          <h1>Waiting room</h1>
          <p class="room-status" role="status">{statusText}</p>
        </div>
        <dl class="room-info">
          <div>
            <dt>Starts in</dt>
            <dd class={() => room.type.value === "COUNTDOWN" ? "countdown" : ""}>
              {() => room.time.value == null ? "—" : `${Math.ceil(room.time.value)}s`}
            </dd>
          </div>
          <div>
            <dt>Players</dt>
            <dd>{() => room.players.value.length} <span>/ 4</span></dd>
          </div>
        </dl>
      </div>

      <section class="panel players-list" aria-labelledby="players-title">
        <h2 id="players-title">Players</h2>
        <For
          each={room.players}
          component={(player) => <li>{player.name}</li>}
          container={<ul aria-label="Players in the room"></ul>}
        />
      </section>

      <Chat />
    </main>
  );
}
