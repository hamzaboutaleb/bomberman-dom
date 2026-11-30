import { createRouter, RouterView } from "../core/router.js";
import { h, render } from "../core/view.js";
import { GAME_EVENTS, PLAYER_EVENTS, ROOM_EVENTS, SWITCH_EVENTS, WS_EVENETS } from "./constant.js";
import { EntryPage } from "./page/entry.js";
import { GamePage } from "./page/game.js";
import { RoomPage } from "./page/room.js";
import { WS } from "./socket/ws.js";
import { game, popup, room } from "./state.js";
const routes = [{
  path: "/",
  component: EntryPage
}, {
  path: "/room",
  component: RoomPage
}, {
  path: "/game",
  component: GamePage
}];
export const {
  Link,
  ...router
} = createRouter(routes);
export const ws = new WS();
const playerIdleTimers = new Map();
const walkFrames = [1, 0, 2, 0];
const frameDuration = 100;
const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
function clearIdleTimer(id) {
  clearTimeout(playerIdleTimers.get(id));
  playerIdleTimers.delete(id);
}
ws.on(ROOM_EVENTS.IDLE, data => {
  console.log(data);
  room.type.value = "WAITING";
  room.players.value = data.players;
  room.time.value = null;
  router.navigate("/room");
});
ws.on(ROOM_EVENTS.WAIT, data => {
  console.log("data", data);
  room.type.value = "WAITING";
  room.players.value = data.players;
  room.time.value = data.time;
  router.navigate("/room");
});
ws.on(ROOM_EVENTS.COUNTDOWN, data => {
  room.type.value = "COUNTDOWN";
  room.players.value = data.players;
  room.time.value = data.time;
  router.navigate("/room");
});
ws.on(SWITCH_EVENTS.ROOM_IDLE, () => {
  room.type.value = "WAITING";
  room.time.value = null;
});
ws.on(SWITCH_EVENTS.ROOM_WAIT, data => {
  room.type.value = "WAITING";
  room.time.value = data.time;
});
ws.on(SWITCH_EVENTS.ROOM_COUNTDOWN, data => {
  room.type.value = "COUNTDOWN";
  room.time.value = data.time;
});
ws.on(WS_EVENETS.PLAYER_JOIN_ROOM, data => {
  room.players.value = [...room.players.value, {
    id: data.id,
    name: data.name
  }];
});
ws.on(WS_EVENETS.PLAYER_LEAVE_ROOM, ({
  id
}) => {
  room.players.value = room.players.value.filter(p => p.id != id);
});
ws.on(SWITCH_EVENTS.GAME, ({
  objects
}) => {
  for (const timer of playerIdleTimers.values()) clearTimeout(timer);
  playerIdleTimers.clear();
  let palette = 0;
  game.objects.value = objects.map(object => object.type === "player" ? {
    ...object,
    palette: palette++
  } : object);
  router.navigate("/game");
});
ws.on(GAME_EVENTS.MOVE, ({
  id,
  x,
  y
}) => {
  const player = game.objects.value.find(object => object.id === id);
  if (!player) return;
  const dx = x - player.x;
  const dy = y - player.y;
  let facing = player.facing ?? 0;
  if (Math.abs(dx) > Math.abs(dy)) facing = dx < 0 ? 1 : 2;else if (dy !== 0) facing = dy < 0 ? 3 : 0;
  const phase = Math.floor((performance.now() + (player.palette ?? 0) * 40) / frameDuration);
  const walkFrame = reduceMotion?.matches ? 0 : walkFrames[phase % walkFrames.length];
  game.objects.value = game.objects.value.map(object => object.id === id ? {
    ...object,
    x,
    y,
    facing,
    walkFrame
  } : object);
  clearIdleTimer(id);
  if (walkFrame !== 0) {
    playerIdleTimers.set(id, setTimeout(() => {
      playerIdleTimers.delete(id);
      game.objects.value = game.objects.value.map(object => object.id === id ? {
        ...object,
        walkFrame: 0
      } : object);
    }, frameDuration));
  }
});
ws.on(GAME_EVENTS.PLAYER_DIE, ({
  id
}) => {
  clearIdleTimer(id);
  game.objects.value = game.objects.value.filter(p => p.id != id);
});
ws.on(GAME_EVENTS.PLAYER_HIT, ({
  life
}) => {
  console.log("player hit", life);
  game.life.value = life;
});
ws.on(GAME_EVENTS.PLACE_BOMB, ({
  bomb
}) => {
  console.log("bomb test", bomb);
  game.objects.value = [bomb, ...game.objects.value];
});
ws.on(GAME_EVENTS.PLAYER_STATE, ({
  playerName,
  life,
  speed,
  bombs,
  bombRange
}) => {
  game.playerName.value = playerName;
  game.life.value = life;
  game.speed.value = speed;
  game.bombs.value = bombs;
  game.bombRange.value = bombRange;
});
ws.on(PLAYER_EVENTS.MESSAGE, ({
  name,
  message
}) => {
  room.messages.value = [...room.messages.value, {
    name,
    message
  }];
});
ws.on(GAME_EVENTS.ADD_OBJECT, ({
  objects
}) => {
  console.log("add object", objects);
  game.objects.value = [...objects, ...game.objects.value];
});
ws.on(GAME_EVENTS.DELETE_OBJECT, ({
  ids
}) => {
  console.log("delete object", ids);
  game.objects.value = game.objects.value.filter(p => !ids.includes(p.id));
});
ws.on(GAME_EVENTS.EXPLODE, ({
  positions
}) => {
  const blast = positions.map((position, index) => ({
    ...position,
    blastCore: index === 0
  }));
  game.objects.value = [...game.objects.value, ...blast];
  const ids = new Set(blast.map(({
    id
  }) => id));
  setTimeout(() => {
    game.objects.value = game.objects.value.filter(({
      id
    }) => !ids.has(id));
  }, 1000);
});
function showResult(message) {
  popup.message.value = message;
  popup.isOpen.value = true;
  setTimeout(() => {
    popup.isOpen.value = false;
    location.href = "/";
  }, 5000);
}
ws.on(GAME_EVENTS.PLAYER_WIN, () => showResult("You won"));
ws.on(GAME_EVENTS.PLAYER_LOST, () => showResult("You lost"));
ws.on(GAME_EVENTS.PLAYER_DRAW, () => showResult("Draw"));
ws.on("event:error", data => {
  console.log("error", data);
});
ws.onOpen = () => {
  console.log("welcome");
};
ws.onClose = () => {
  console.log("closed");
};
ws.connect();
function App() {
  router.navigate("/");
  return h("div", {
    class: "cabinet"
  }, h("header", {
    class: "cabinet-header"
  }, h("span", {
    class: "cabinet-mark",
    "aria-hidden": "true"
  }), h("span", null, "Bomberman")), h(RouterView, {
    router: router
  }));
}
render(App(), document.getElementById("root"));