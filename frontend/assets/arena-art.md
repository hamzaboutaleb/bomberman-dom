# Arena art direction

A squat maintenance robot navigates an overhead arcade maze, drops arcade bombs, and collects upgrades. Graphite steel walls and muted copper crates recede behind the players. Amber blasts and the mint, orange, coral, and indigo pickups use distinct silhouettes and brighter values.

The browser renders DOM tiles over a 600 × 600 game board. Objects use a 30 × 30 grid and players use a 20 × 20 collision box. The art uses 32 × 32 transparent atlas cells, nearest-neighbor rendering, and a shared bottom-center baseline for player frames. Amber, teal, lilac, and coral variants share the same visor and chassis. Walking alternates two step poses with idle, and reduced-motion settings use the directional idle poses.

The amber front-facing robot set the visual target for the object sheet. Both sheets were reviewed at native game size on a graphite arena mockup. The built frontend was checked with simulated WebSocket events. Live browser rendering remains unverified.
