import { randomUUID } from "crypto";
import { GAME_EVENTS, GAME_TICK_RATE } from "./constante.js";
import { generateBomberManMap, isCollision, randomPowerUp } from "./utils.js";

const TILE_SIZE = 30;
const BOARD_TILES = 20;
const BOARD_SIZE = TILE_SIZE * BOARD_TILES;
const BOMB_FUSE_MS = 2500;
const DIRECTIONS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const AXIS_VALUES = new Set([-1, 0, 1]);
const POWER_UPS = new Set(["bombs", "bombRange", "speed", "life"]);

export function gameObject(x, y, width, height, type) {
  return {
    id: randomUUID(),
    type,
    x,
    y,
    width,
    height,
  };
}

export class Game {
  constructor(room) {
    this.objects = [];
    this.room = room;
    this.players = [];
    this.movement = new Map();
    this.bombs = new Map();
    this.finished = false;
  }

  initGame(players) {
    const map = generateBomberManMap(BOARD_TILES, BOARD_TILES);
    let playerIdx = 0;
    for (let r = 0; r < map.length; r++) {
      for (let c = 0; c < map[0].length; c++) {
        const cell = map[r][c];
        if (cell == 0) continue;
        let obj;

        if (cell == 1) {
          obj = gameObject(r * TILE_SIZE, c * TILE_SIZE, TILE_SIZE, TILE_SIZE, "wall");
        } else if (cell == 2) {
          obj = gameObject(r * TILE_SIZE, c * TILE_SIZE, TILE_SIZE, TILE_SIZE, "block");
        } else if (cell == 3) {
          if (playerIdx >= players.length) continue;
          obj = gameObject(r * TILE_SIZE, c * TILE_SIZE, 20, 20, "player");
          this.players.push(players[playerIdx]);
          players[playerIdx++].playerId = obj.id;
        }
        this.objects.push(obj);
      }
    }
  }


  deleteObject(id) {
    const index = this.objects.findIndex((obj) => obj.id === id);
    if (index !== -1) {
      this.objects.splice(index, 1);
    }
  }

  addObject(o) {
    this.objects.push(o);
  }

  setMovement(player, { x, y }) {
    if (!AXIS_VALUES.has(x) || !AXIS_VALUES.has(y)) {
      throw new Error("Invalid movement direction");
    }
    if (this.finished || !this.players.includes(player)) return;
    if (x === 0 && y === 0) this.movement.delete(player);
    else this.movement.set(player, { x, y });
  }

  update(dt) {
    // Limit a delayed tick to two regular steps to avoid jumping through objects.
    const step = Math.min(dt * GAME_TICK_RATE, 2);
    for (const [player, direction] of this.movement) {
      const avatar = this.objects.find(({ id }) => id === player.playerId);
      if (!avatar) continue;

      const { x, y } = avatar;
      const distance = player.player.speed * step / Math.hypot(direction.x, direction.y);
      this.moveAxis(avatar, "x", direction.x * distance);
      this.moveAxis(avatar, "y", direction.y * distance);
      if (avatar.x === x && avatar.y === y) continue;

      this.collectPowerUps(player, avatar);
      this.room.send(GAME_EVENTS.MOVE, { id: avatar.id, x: avatar.x, y: avatar.y });
    }
  }

  moveAxis(avatar, axis, distance) {
    if (distance === 0) return;
    const size = axis === "x" ? avatar.width : avatar.height;
    const next = Math.max(0, Math.min(avatar[axis] + distance, BOARD_SIZE - size));
    const candidate = { ...avatar, [axis]: next };

    const blocked = this.objects.some((object) =>
      object !== avatar &&
      !POWER_UPS.has(object.type) &&
      !(object.type === "bomb" && object.ownerId === avatar.id && object.ownerCanPass) &&
      isCollision(candidate, object)
    );
    if (blocked) return;
    avatar[axis] = next;

    for (const bomb of this.bombs.keys()) {
      if (bomb.ownerId === avatar.id && !isCollision(avatar, bomb)) {
        bomb.ownerCanPass = false;
      }
    }
  }

  collectPowerUps(player, avatar) {
    const pickups = this.objects.filter((object) =>
      POWER_UPS.has(object.type) && isCollision(avatar, object)
    );
    if (!pickups.length) return;

    for (const { id, type, value } of pickups) {
      if (type === "life") player.player.life += value;
      else player.player.powerups[type === "bombRange" ? "flames" : type] += value;
      this.deleteObject(id);
    }
    this.room.send(GAME_EVENTS.DELETE_OBJECT, { ids: pickups.map(({ id }) => id) });
    player.sendPlayerState();
  }

  placeBomb(player) {
    if (this.finished || !player.player.canPutBomb()) return;
    const avatar = this.objects.find(({ id }) => id === player.playerId);
    if (!avatar) return;
    const bomb = gameObject(
      Math.round(avatar.x / TILE_SIZE) * TILE_SIZE,
      Math.round(avatar.y / TILE_SIZE) * TILE_SIZE,
      TILE_SIZE,
      TILE_SIZE,
      "bomb",
    );
    if (this.objects.some((object) => object !== avatar && isCollision(object, bomb))) {
      return;
    }

    bomb.ownerId = avatar.id;
    bomb.ownerCanPass = true;
    bomb.range = player.player.getBombRange();
    this.addObject(bomb);
    player.player.currentBombs++;
    const timer = setTimeout(() => this.explode(bomb), BOMB_FUSE_MS);
    this.bombs.set(bomb, { player, timer });
    this.room.send(GAME_EVENTS.PLACE_BOMB, { bomb });
  }

  releaseBomb(bomb) {
    const entry = this.bombs.get(bomb);
    if (!entry) return;
    clearTimeout(entry.timer);
    this.bombs.delete(bomb);
    this.deleteObject(bomb.id);
    entry.player.player.currentBombs--;
  }

  blastPositions(bomb) {
    const tileAt = (x, y) => ({ x, y, width: TILE_SIZE, height: TILE_SIZE });
    const positions = [tileAt(bomb.x, bomb.y)];
    for (const [dx, dy] of DIRECTIONS) {
      for (let distance = 1; distance <= bomb.range; distance++) {
        const x = bomb.x + dx * distance * TILE_SIZE;
        const y = bomb.y + dy * distance * TILE_SIZE;
        if (x < 0 || x >= BOARD_SIZE || y < 0 || y >= BOARD_SIZE) break;

        const obstacle = this.objects.find((object) =>
          (object.type === "wall" || object.type === "block") &&
          object.x === x && object.y === y
        );
        if (obstacle?.type === "wall") break;
        positions.push(tileAt(x, y));
        if (obstacle?.type === "block") break;
      }
    }
    return positions;
  }

  explode(bomb) {
    if (!this.bombs.has(bomb)) return;
    this.releaseBomb(bomb);
    const positions = this.blastPositions(bomb);
    const hits = this.objects.filter((object) =>
      (object.type === "player" || object.type === "block") &&
      positions.some((position) => isCollision(object, position))
    );
    const eliminated = [];
    for (const object of hits) {
      if (object.type === "block") {
        this.destroyBlock(object);
        continue;
      }

      const player = this.room.getPlayerById(object.id);
      if (!player) continue;
      player.player.life--;
      if (player.player.life > 0) {
        player.send(GAME_EVENTS.PLAYER_HIT, { life: player.player.life });
      } else {
        this.removePlayer(player);
        player.sendPlayerState();
        eliminated.push(player);
      }
    }

    this.room.send(GAME_EVENTS.DELETE_OBJECT, { ids: [bomb.id] });
    this.room.send(GAME_EVENTS.EXPLODE, {
      positions: positions.map(({ x, y }) => gameObject(x, y, TILE_SIZE, TILE_SIZE, "explosion")),
    });
    this.finishIfDecided(eliminated);
  }

  destroyBlock(block) {
    this.deleteObject(block.id);
    this.room.send(GAME_EVENTS.DELETE_OBJECT, { ids: [block.id] });
    if (Math.random() < 0.5) {
      const powerUp = randomPowerUp(block.x, block.y, TILE_SIZE, TILE_SIZE);
      this.addObject(powerUp);
      this.room.send(GAME_EVENTS.ADD_OBJECT, { objects: [powerUp] });
    }
  }

  removePlayer(player) {
    if (!this.players.includes(player)) return;
    this.players = this.players.filter((active) => active !== player);
    this.movement.delete(player);
    this.deleteObject(player.playerId);
    this.room.send(GAME_EVENTS.PLAYER_DIE, { id: player.playerId, life: player.player.life });
  }

  finishIfDecided(eliminated = []) {
    if (this.finished) return;
    if (this.players.length <= 1) {
      const pendingBombIds = [...this.bombs.keys()].map(({ id }) => id);
      this.dispose();
      if (pendingBombIds.length) {
        this.room.send(GAME_EVENTS.DELETE_OBJECT, { ids: pendingBombIds });
      }
      this.players[0]?.send(GAME_EVENTS.PLAYER_WIN, {});
    }

    const result = this.players.length === 0 ? GAME_EVENTS.PLAYER_DRAW : GAME_EVENTS.PLAYER_LOST;
    for (const player of eliminated) player.send(result, {});
  }

  dispose() {
    this.finished = true;
    this.movement.clear();
    for (const bomb of this.bombs.keys()) this.releaseBomb(bomb);
  }
}
