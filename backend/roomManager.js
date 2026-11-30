import { Room } from "./room.js";

export class RoomManager {
  constructor() {
    /** @type {Map<string, Room>} */
    this.rooms = new Map();
  }

  createNewRoom() {
    const room = new Room();
    this.rooms.set(room.id, room);
    return room;
  }

  getRoom(id) {
    const room = this.findRoom(id);
    if (!room) throw new Error("room  is not available");
    return room;
  }

  findRoom(id) {
    return this.rooms.get(id);
  }

  findOpenRoom() {
    for (let [_, room] of this.rooms) {
      if (!room.isFull() && room.isOpen) return room;
    }
    return null;
  }

  removePlayer(player) {
    const room = this.findRoom(player.roomId);
    if (!room) return;

    try {
      room.removePlayer(player);
    } finally {
      if (room.players.length === 0) this.deleteRoom(room.id);
    }
  }

  deleteRoom(id) {
    this.findRoom(id)?.game.dispose();
    this.rooms.delete(id);
  }

  update(dt) {
    for (let [id, room] of this.rooms) {
      room.update(dt);
    }
  }
}
