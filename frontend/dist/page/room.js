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
  return h("main", {
    class: "waiting-room",
    onMount: startTimer,
    onUnmount: () => clearInterval(timer)
  }, h("div", {
    class: "screen-header"
  }, h("div", null, h("h1", null, "Waiting room"), h("p", {
    class: "room-status",
    role: "status"
  }, statusText)), h("dl", {
    class: "room-info"
  }, h("div", null, h("dt", null, "Starts in"), h("dd", {
    class: () => room.type.value === "COUNTDOWN" ? "countdown" : ""
  }, () => room.time.value == null ? "—" : `${Math.ceil(room.time.value)}s`)), h("div", null, h("dt", null, "Players"), h("dd", null, () => room.players.value.length, " ", h("span", null, "/ 4"))))), h("section", {
    class: "panel players-list",
    "aria-labelledby": "players-title"
  }, h("h2", {
    id: "players-title"
  }, "Players"), h(For, {
    each: room.players,
    component: player => h("li", null, player.name),
    container: h("ul", {
      "aria-label": "Players in the room"
    })
  })), h(Chat, null));
}