# Asset register — MUSCAT LIFE: OMAN EDITION

This file tracks provenance before any third-party asset is shipped. A link to a catalogue is not, by itself, approval to redistribute an individual model.

| Required asset | Current status | Candidate source / license check |
|---|---|---|
| Omani male character, dishdasha and kumma | Not yet integrated; current branch uses a temporary procedural stand-in | Quaternius Universal Base Characters (CC0 base rig); Omani clothing must be modelled or separately licensed |
| Lexus NX 350 2024 | Loader wired; model file not yet acquired/integrated | Expected local path: `public/assets/models/lexus-nx-350-2024.glb`. Requires explicit redistribution/game-use rights; do not relabel a generic SUV as a Lexus |
| G-Class, Range Rover Sport, Porsche 911, BMW M4, Patrol, Land Cruiser 300, AMG GT | Individual loader slots defined; model files not yet acquired/integrated | Expected local paths are listed in `src/main.js` under `assetRegistry`. Each branded model needs explicit redistribution/game-use permission; generic vehicles remain temporary traffic only |
| Buildings, palms, street props | OSM geometry + temporary procedural visuals | OpenStreetMap data is ODbL; record attribution and comply with share-alike obligations for derived database contents |
| Roads and street network | OSM Overpass query at runtime | Respect Overpass service usage policies; production may need a cached, attributed regional extract |

## Candidate references (verify the individual download and current terms before integration)

- Quaternius Universal Base Characters: https://quaternius.com/packs/universalbasecharacters.html — page states CC0 for the character pack.
- Kenney Car Kit: https://kenney.nl/assets/car-kit — CC0 generic vehicles; not real branded replicas.
- Mint CC0 vehicle catalogue: https://mint.gg/free-3d-models/category/cars — catalogue states CC0 for listed items; check each item page and download terms.
- OpenStreetMap copyright: https://www.openstreetmap.org/copyright

## Shipping rule

No model enters the release build until its source URL, creator, exact license, attribution requirements, redistribution permission, and local file hash are recorded here. Do not claim a generic vehicle is a real make/model.


## Model integration notes

- GLB assets are loaded from `public/assets/models/` through the optional asset loader. Missing files safely preserve the procedural fallback.
- Vehicle model fitting normalizes imported model bounds to the vehicle envelope, grounds the model at y=0, enables mesh shadows, and preserves runtime headlight/taillight objects.
- The loader is ready, but no branded model is claimed as integrated until its actual GLB file, creator, source URL, license, permission and SHA-256 hash are recorded.
