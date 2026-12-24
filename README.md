# TIDEVALE — The Lantern Road

![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)
![rank](https://make.fun/badge/best-open-world-game-20261224-0000/baal124/tidevale-lantern-road/rank.svg)
![reward](https://make.fun/badge/best-open-world-game-20261224-0000/baal124/tidevale-lantern-road/reward.svg)

Entered in [make.fun — Make the best open world game](https://make.fun/bounty/best-open-world-game-20261224-0000).

Tidevale is an open world coastal journey of discovery, navigation, and light. Explore six distinct districts—from the bustling Harbor Town and colorful Market Square to the breezy Pine Highlands, Sunberry Farm, Crystal Ruins, and Willow Lake. Master the roads on your scooter, sail the azure waters by boat, and complete the six-part journey to light the Great Lantern for the grand festival.

## How to Play
- **Movement:** WASD or Arrow Keys. Hold **Shift** to sprint on foot.
- **Interaction:** Press **E** to talk with villagers, pick up sunberries and wind gears, repair the windmill, or light lanterns.
- **Vehicles:** Press **F** near your parked scooter in Market Square or your boat at the Harbor Dock to mount and ride/sail. Press **F** again to step ashore.
- **Navigation & Map:** Press **M** (or Tab/Q) to open the parchment world map. Click anywhere on the map or minimap to set a route waypoint.
- **Controls:** **P** to pause, **N** to toggle audio.

## Quest Chain
1. **The Lantern Oil** — Meet Bram at the harbor dock.
2. **Oil for the Market Lamps** — Deliver oil to Sella at Market Square.
3. **Five Sunberries for the Festival** — Gather berries around Sunberry Farm.
4. **Three Wind Gears** — Collect scattered gears in the Highlands and Ruins.
5. **Wake the Windmill** — Bring the gears to Wren in the Pine Highlands.
6. **Light the Great Lantern** — Reach the lighthouse point to illuminate Tidevale.

## How to Run Locally
1. Start the local server:
   ```bash
   node serve.ts
   ```
2. Open your browser at:
   ```
   http://localhost:8080
   ```

## Project Structure
- `main.ts` — Hand-in script that packages the competition entry and builds the dossier.
- `serve.ts` — Local static file development server.
- `game/index.html` — Game container and canvas markup.
- `game/css/style.css` — High-contrast typography and styling.
- `game/src/rng.js` — Seeded pseudo-random number generator.
- `game/src/world.js` — Procedural world generation, districts, landmarks, roads, scenery, and water mask.
- `game/src/audio.js` — Web Audio API procedural sound effects and ambient hums.
- `game/src/art.js` — Procedural rendering engine for characters, vehicles, buildings, and time-of-day phase tints.
- `game/src/game.js` — Core game state, physics, collision detection, NPC wander, and quest rules.
- `game/src/render.js` — UI HUD drawing, minimap, dialogue boxes, banners, and full-screen map overlay.
- `game/src/shots.js` — Deterministic screenshot staging for judge evaluation.
- `game/src/main.js` — Boot, input handlers, mouse picking, and the main requestAnimationFrame loop.

## License
MIT License.
