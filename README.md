# Bomberman DOM

An arcade maze game for **2–4 players** in the browser. Drop bombs to clear crates, collect power-ups, and outlast the other players. The game uses a small DOM-based frontend, a Node.js WebSocket server, and original pixel-art sprites.

![A live two-player match on the Bomberman DOM arena](img/arena.png)

[Join screen](img/join.png) · [Waiting room](img/lobby.png) · [Bomb blast](img/blast.png)

## Run with Docker

Start the stack from the project root with Docker and Docker Compose installed.

```sh
docker compose -f infra/compose.yaml up --build --wait
```

Open [http://localhost:8000](http://localhost:8000/). To play on one computer, open the game in two tabs and enter a different alphanumeric name in each. The countdown starts when a second player joins.

If port `8000` is already in use, run `FRONTEND_PORT=8001 docker compose -f infra/compose.yaml up --build --wait` and open [http://localhost:8001](http://localhost:8001/). For LAN play, set `FRONTEND_HOST=0.0.0.0` on the startup command and have players open the host computer’s LAN address on the published port.

Stop the game with `docker compose -f infra/compose.yaml down`.

## How to play

| Control | Action |
| --- | --- |
| Arrow keys | Move |
| Space | Place a bomb |

Each player starts with three lives. Steel walls stop blasts, while crates break and can drop power-ups that increase movement speed, blast range, bomb capacity, or lives. The last player standing wins. The lobby and arena both have chat. Click the board to resume keyboard control after using chat.

## Run locally for development

Use Node.js 24, npm, and Python 3. Run the backend from the project root in one terminal.

```sh
npm --prefix backend ci
npm --prefix backend start
```

Run the frontend from the project root in a second terminal.

```sh
npm --prefix frontend ci
npm --prefix frontend run build
web_root=$(mktemp -d)
ln -s "$PWD"/frontend/dist/* "$PWD/frontend/core" "$web_root/"
python3 -m http.server 8000 --bind 127.0.0.1 --directory "$web_root"
```

Open [http://localhost:8000](http://localhost:8000/). In this setup, the frontend connects directly to the WebSocket server on port `8081`. Run `npm --prefix frontend run dev` in another terminal to rebuild automatically when frontend source files change.

Run the backend regression tests from the project root.

```sh
npm --prefix backend test
```

## Project layout

| Path | Contents |
| --- | --- |
| [`frontend/src/`](frontend/src/) | Join screen, lobby, arena, chat, styles, and WebSocket client |
| [`frontend/core/`](frontend/core/) | Lightweight reactive DOM framework and router |
| [`frontend/dist/img/`](frontend/dist/img/) | Sprite atlases and image assets |
| [`backend/`](backend/) | Matchmaking, room lifecycle, server-side movement and collisions, and regression tests |
| [`infra/`](infra/) | Dockerfiles, Compose, and Nginx config. Nginx serves the game and proxies `/ws` to the backend. |
| [`img/`](img/) | Screenshots from a live Chrome session |

See the [frontend framework notes](frontend/readme.md) and the [asset manifest](frontend/assets/asset-manifest.json) for more detail.
