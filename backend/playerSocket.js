import { GAME_EVENTS, MAX_CHAT_MESSAGE_LENGTH, PLAYER_EVENTS, WS_EVENETS } from "./constante.js";
import { Player } from "./player.js";
import { eventEmitter, roomManager } from "./server.js";
import { isAlphanumeric } from "./utils.js";
import { randomUUID } from "crypto";
// state desing pattern

class PlayerSocketIdle {
  constructor(player) {
    /** @type {PlayerSocket} */
    this.player = player;
  }

  enter() {
    this.player.roomId = null;
    this.player.playerName = null;
    this.player.playerId = null;
    this.player.player = new Player();
    eventEmitter.on(
      WS_EVENETS.SET_NAME,
      this.player.ws,
      this.OnSetName.bind(this)
    );
  }

  exit() {
    eventEmitter.delete(WS_EVENETS.SET_NAME, this.player.ws);
  }

  OnSetName({ name }) {
    if (typeof name !== "string" || !isAlphanumeric(name)) throw new Error("invalid name");
    this.player.playerName = name;
    //-------------- change state
    let room = roomManager.findOpenRoom();
    if (!room) room = roomManager.createNewRoom();
    room.addPlayer(this.player);
    this.player.setState(new PlayerSocketRoom(this.player));
  }
}

class PlayerSocketRoom {
  constructor(player) {
    this.player = player;
  }

  enter() {
    this.player.sendPlayerState();
    this.player.listenForChat();
  }

  exit() {
    eventEmitter.delete(PLAYER_EVENTS.MESSAGE, this.player.ws);
  }
}

export class PlayerSocketGame {
  constructor(player) {
    this.player = player;
  }

  enter() {
    const { ws, roomId } = this.player;
    const { game } = roomManager.getRoom(roomId);
    this.player.listenForChat();
    eventEmitter.on(GAME_EVENTS.MOVE, ws, (data) => game.setMovement(this.player, data));
    eventEmitter.on(GAME_EVENTS.PLACE_BOMB, ws, () => game.placeBomb(this.player));
  }

  exit() {
    const { ws } = this.player;
    eventEmitter.delete(PLAYER_EVENTS.MESSAGE, ws);
    eventEmitter.delete(GAME_EVENTS.MOVE, ws);
    eventEmitter.delete(GAME_EVENTS.PLACE_BOMB, ws);
  }
}

export class PlayerSocket {
  /**
   *
   * @param {WebSocket} ws
   */
  constructor(ws) {
    this.ws = ws;
    this.id = randomUUID();
    this.roomId = null;
    this.playerName = null;
    this.playerId = null;
    this.player = new Player();
    this.currentState = null;
    this.setState(new PlayerSocketIdle(this));
  }

  setState(state) {
    if (this.currentState) this.currentState.exit();
    this.currentState = state;
    this.currentState.enter();
  }

  clean() {
    eventEmitter.cleanAll(this.ws);
    try {
      roomManager.removePlayer(this);
    } catch (error) {
      console.error(error);
    }
  }

  listenForChat() {
    eventEmitter.on(PLAYER_EVENTS.MESSAGE, this.ws, ({ message }) => {
      if (typeof message !== "string" || !message.trim()) {
        throw new Error("Message must be a nonblank string");
      }
      if (message.length > MAX_CHAT_MESSAGE_LENGTH) {
        throw new Error(`Message must be ${MAX_CHAT_MESSAGE_LENGTH} characters or fewer`);
      }
      roomManager.getRoom(this.roomId).send(PLAYER_EVENTS.MESSAGE, {
        name: this.playerName,
        message: message.trim(),
      });
    });
  }

  send(eventName, data) {
    const request = {
      type: eventName,
      ...data,
    };
    this.ws.send(JSON.stringify(request));
  }

  sendPlayerState() {
    this.send(GAME_EVENTS.PLAYER_STATE, {
      playerName: this.playerName,
      life: this.player.life,
      speed: this.player.speed,
      bombs: this.player.powerups.bombs,
      bombRange: this.player.powerups.flames,
    });
  }
}
