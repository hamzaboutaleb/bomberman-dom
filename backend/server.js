import { WebSocketServer } from "ws";
import { EventEmiter } from "./eventEmitter.js";
import { RoomManager } from "./roomManager.js";
import { SocketManager } from "./socketManager.js";
import { GAME_TICK_RATE, WS_EVENETS } from "./constante.js";

const wss = new WebSocketServer({ port: 8081 });
export const eventEmitter = new EventEmiter();
export const roomManager = new RoomManager();
export const socketManager = new SocketManager();

wss.on("connection", (ws) => {
  socketManager.addSocket(ws);
  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message);
      if (typeof data?.type !== "string" || !data.type) {
        throw new Error("Event type must be a nonempty string");
      }
      const { type, ...requestData } = data;
      eventEmitter.emit(type, ws, requestData);
    } catch (error) {
      ws.send(
        JSON.stringify({
          type: WS_EVENETS.ERROR,
          error: error.message,
        })
      );
    }
  });

  ws.on("close", () => {
    socketManager.delete(ws);
  });
});

let last = performance.now();
function tick() {
  const now = performance.now();
  roomManager.update((now - last) / 1000);
  last = now;
  setTimeout(tick, 1000 / GAME_TICK_RATE);
}

setTimeout(tick, 1000 / GAME_TICK_RATE);
