# MUSCAT LIFE — OMAN EDITION

A mobile-first Three.js open-world driving prototype focused on South Al Mawaleh, Muscat.

## Run locally
- Node.js 20+
- `npm install`
- `npm run dev`
- Production validation: `npm run build`

## Current build
- Vite + Three.js
- Fullscreen mobile-first UI, touch controls and keyboard fallback
- Third-person walking, running, jumping, enter/exit interaction and basic vehicle motion
- Day/night lighting switch
- OpenStreetMap Overpass query for roads and building footprints in a bounded South Al Mawaleh area
- Procedural blockout building, palm and vehicle stand-ins
- Basic collision bounds around generated buildings
- Live circular minimap showing nearby OSM roads, player/car position and current mission marker
- Mission checkpoints snapped to the nearest loaded road segment
- Pedestrian proximity response to the player's vehicle
- Traffic signal phases with basic AI vehicle stopping behavior and player-car red-light stopping
- Patrol vehicles with a basic wanted-level escalation and direct police pursuit after collisions; arrest ends the chase
- Traffic vehicles choose connected road segments using directional continuity to reduce random junction turns
- Repair bay charges 25 virtual OMR credits and refuses repairs when the balance is insufficient
- Garage showroom UI displays all seven vehicle choices, current selection, ownership, and virtual prices; players can buy or select owned vehicles from the showroom
- Completed three-stop exploration route can be replayed without resetting wallet or owned vehicles
- Optional passenger delivery side mission with visible pickup and drop-off markers, a one-time 350-credit reward, and saved mission state
- Nearby residents have contextual interaction prompts and short Arabic dialogue when approached on foot
- Garage ownership and virtual-currency purchases: the starter SUV is owned; additional vehicle archetypes require credits and ownership persists in the local save
- Basic collision damage and repair point
- Local save/restore with periodic autosave, including vehicle occupancy
- OpenStreetMap attribution displayed in-game

## Important limitations — not a final release
This branch is a playable technical foundation, not a finished commercial-quality game.
- The Omani character and white SUV are procedural placeholders. They are not rigged production character/vehicle assets.
- The white SUV is not an authentic Lexus NX 350 2024 model. Do not advertise it as one.
- Requested branded vehicle models (G-Class, Range Rover Sport, Porsche 911, BMW M4, Nissan Patrol, Land Cruiser 300, AMG GT) have not been integrated.
- Buildings are low-detail blockout volumes, not photorealistic architecture.
- Traffic routing, signal handling, pedestrian behavior and police patrols remain simplified prototypes; there is no full traffic AI, police pursuit/wanted system, authored mission campaign, cloud profile, complete audio design or robust vehicle physics.
- Runtime map loading depends on third-party Overpass availability and may fail or be rate-limited. A production deployment should use a properly attributed local OSM extract/tile strategy.
- GitHub Actions runs regression smoke tests and a production build. The project has not yet been physically tested on iPhone Safari or profiled on target devices.

## Data and asset licensing
- Map data © OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright
- See [ASSET_REGISTER.md](./ASSET_REGISTER.md). Individual downloadable assets must be checked for exact license, attribution and redistribution rights before inclusion.

## Release policy
Do not merge this branch into `main` or call it the final game until production-grade assets, gameplay systems, device testing, performance testing and license checks are complete.
