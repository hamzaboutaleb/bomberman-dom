export const MAX_ROOM_PLAYERS = 4;
export const MAX_CHAT_MESSAGE_LENGTH = 500;
export const GAME_TICK_RATE = 60;
export const PLAYER_START_LIFES = 3;
export const PLAYER_START_SPEED = 0.8;
export const GAME_INITIAL_WAITING_TIME = 5;
export const GAME_INITIAL_COUNTDOWN_TIME = 1;

export const PLAYER_EVENTS = {
  ENTRY: "player:entry",
  QUEUE: "player:queue",
  GAME: "player:game",
  END: "player:end",
  MESSAGE: "player:message",
};

export const WS_EVENETS = {
  ERROR: "event:error",
  SET_NAME: "event:set_name",
  CHANGE_STATE: "event:change_state",
  PLAYER_JOIN_ROOM: "event:player_join_room",
  PLAYER_LEAVE_ROOM: "event:player_leave_room",
};

export const ROOM_EVENTS = {
  IDLE: "room:idle",
  WAIT: "room:wait",
  COUNTDOWN: "room:countdown",
};

export const SWITCH_EVENTS = {
  ROOM_IDLE: "switch:room_idle",
  ROOM_WAIT: "switch:room_wait",
  ROOM_COUNTDOWN: "switch:room_countdown",
  GAME: "switch:game",
};

export const GAME_EVENTS = {
  MOVE: "game:move",
  PLACE_BOMB: "game:place_bomb",
  EXPLODE: "game:explode",
  BLOCK_DESTROYED: "game:block_destroyed",
  PLAYER_DIE: "game:player_die",
  PLAYER_HIT: "game:player_hit",
  DELETE_OBJECT: "game:delete_object",
  ADD_OBJECT: "game:add_object",
  PLAYER_STATE: "game:player_state",
  PLAYER_WIN: "game:player_win",
  PLAYER_LOST: "game:player_lost",
  PLAYER_DRAW: "game:player_draw",
};
