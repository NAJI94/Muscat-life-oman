# 2.8.1 notes

Uniforms at the wheel (`JOB`, `SUIT`, `WORK` in src/driver.js, ten seats in `uSeat`). Medics, firemen and road crews were invisible for up to 45 seconds after they came (the `veil` of folk.js was not lifted by `wear`). Edges on phones: `AA2` in src/post.js. Shorter happenings in src/events.js. `scripts/check/scrollall.py` swipes every list with a real finger.

# 2.8.0 notes

Friends of playing together: `server/mates.js` (code, who, messages, invitation, presents, gifts of the owner), `src/online/mates.js` (one list for the phone, the first page and the group), `src/online/presents.js`. Messages pass the same filter and fines as the talk of the group. Look-alike names: `alikeKey` in src/cloud.js, held in Firestore `names` with the rules as they are. Checks: `scripts/check/online/mates.py`, `ongive.py`, `tests/mates.test.js`, `tests/alike.test.js`.

# 2.7.3 notes

Naji's iPhone: buttons and clock alive over an empty picture at the furniture shop until the game was closed. Reproduced by losing the graphics context without its event (scripts: lose.py). `src/eye.js`: the context is asked every second, a few dots of the screen are read without waiting, and a fault in `tick` no longer stops the drawing (`lostPicture`, `fixCam`, `seenIt2` in src/main.js). Trouble is listed for the owner without names (`oops` in server/hub.js, box «أعطال الأجهزة»). The rows of kinds inside the phone could not be swiped (touch-action); the taxi list starts with everything.

# 2.7.2 notes
- Traffic (`src/ai.js`): a car is let through others (`ghost`) only out of the player's sight and beyond 46 m, never through a vehicle of an event, and never in a queue he himself holds up (`pbl` runs back along the queue); within sight only after 40 s of a real knot. Long vehicles go round what stands still. `scripts/check/queue.py` measures it.
- Events: police pair gives up when one of the two does not arrive; a service car stuck 32 s ends its call; lights go off when it leaves; a fault in one event ends that event only (`sure` in city.js). The flatbed's last step could throw on every frame.
- Officer at the wheel of the police car (seat 6 in `SEAT`), lettering no longer seen back to front through the glass (`livery.js`), light bar of the ambulance.

# 2.7.1 notes
- Low sun: less light from the open sky and a cooler tint of it, a stronger sun (`setTime` in world.js). Walls: rain marks, uneven bleaching and a higher band of dust at the foot (`STAIN` in textures.js; the light shader for weak devices leaves the marks out).

# 2.7.0 notes
- Seasons: `src/seasondays.js` (which one, by the umm al-qura calendar in Asia/Muscat, 18-21 Nov for the National Day, or `season` in cfg/main set on the admin page) and `src/season.js` (banners on lamp posts, one instanced mesh, made only in a season; drones' first picture; fireworks 21:00-21:30). Never touches money or the save except one read mark in `acks`.
- Online: fixed ways and the wedding procession in `KINDS` (party.js: `pts`, `meet`, `race`, `as`); table of the week in `hub.js` (`top` record: week, points, last three, best times), act `top`, admin `untop`, cleared with the account.
- People: the men's eyeball is found by its bones (`vEy` in folk.js); the old distance missed it, so iris colour, white and gloss never showed. The inner side of a robe below the waist is not drawn.

# 2.6.2 notes
- Online: housemates see each other indoors. Position kind 2 = inside a house, in the coordinates of its plan (`lodger()` in interior.js); the server never counts such a place for jobs, races or missions.
- Lighter, sun-bleached asphalt (`roadMat`), calmer goods behind shop glass.

# 2.6.1 notes
- Open ground: groves of samr and heaps of earth (`plan()` and `heap()` in open.js), stony patches in `sandMat`. `engines.mjs` gives each browser six minutes.

# 2.6.0 notes
- Online: buying cars and clothes (`src/online/shop.js`, prices from the game's own lists), houses (`server/homes.js`, written by `scripts/homes.mjs` after any map or price change), half the income of shops (`till`), gifts, races and team missions (`src/online/party.js` rules, `src/online/play.js` in the game). The server decides everything; the game shows it. `own.py` plays all of it in the real game against the real server code.

# 2.5.4 notes
- New life: the chosen way shows (its CSS lost to a later rule of equal weight). Every step, the sign-in pages and the mirror have back and cancel; Escape and B step back. The mirror comes before the account: `toMaker()`/`fromMaker()` dress a stand-in, and `enterGame()` makes the account and the save only after «جاهز».
- `chosen.py` walks through every screen: what can be chosen must look different once chosen, words must be clear on their button, buttons must be on the screen and uncovered, and each screen needs a way out. `engines.mjs` taps through the steps in WebKit.

# 2.5.3 notes
- Boxes that hide their overflow leave room for the dots of a final ya (`dots.py`). A job on GitHub plays the built game in WebKit, Firefox and Chrome (`engines.mjs`).

# 2.5.2 notes
- `scripts/check/boot.mjs` opens the built game in Chrome before every deploy; when the first screen does not come up, nothing is published.

# 2.5.1 notes
- Cards with one or two answers are one row high on a phone held sideways. `col.sight()` also serves the car camera.

# 2.5.0 notes
- Hair grows out (`combed()` in hairdos.js): clipped cuts turn into combed strands with length, HAIRMAX 120 mm. Beards over two weeks old are strands from `chinOf()`; stubble is dots in the head shader.
- Movement: jump, landing and wall walking are poses over the captured walk (`jumpPose`, `AIRY` in motion.js), turning is a damped spring (`P.hv`), `P.dip` is the give of the knees.
- Camera on foot: `col.sight()` stops it at fences and walls; the home gateway fades (doors.js). `sky light` is stronger at low sun (world.js setTime).
- Strong phones start at `high` and may reach 1.16 x dots; a lost page or context still steps down.

# 2.4.0 notes
- Start in steps (`wizard()` in main.js, `ways.js`): sex, name + tribe + password, one of 12 styles with a perk, then the maker.
- Children (`kids.js`, `kiddata.js`): groups by hour of the day, ball, tag, talk, walk to school. Cars only move them aside.
- Hair: `furMat` had one program key for beard and hair, so hair was drawn with the beard's shader; now two. Combed strands follow the real scalp, classic cuts use strands on the player (`combed()` in hairdos.js), fades have a gradient of short roots in the head shader.
- Friends: every adult can be known (`r:`, `c:` ids), people can be removed. Kennel placement stays inside the wall. Account deletion works without a record.

# 2.3.0 notes
- Heads refined with Google GNM Head (Apache 2.0, a face model learned from scans). `scripts/models/gnm/make.py`: each Rocketbox head is matched by the model (about 0.55 mm), its face cut finer and laid on that surface; photographs, bones and seams stay. Run it after `folk.py` heads; then `scripts/models/faces.py`.
- `folk/g_*.bin`: seven other people per head (movement and normal of each point). `kinOf` in `folk.js` picks one from the number of the face; `KIN` in `faces.js` ties the maker's numbers to them. The old `features()` remain as a fallback when that file does not load.
- Head files carry two lists of triangles: the fine one and the old one (`Ic`), used for the shells of beard and hair so they cost no more than before.
- `gnm_head.npz` itself is not in the repository.

# 2.2.0 notes
- Men's accessories: 47 pieces on seven shelves (`MSHELF` in `trinketlist.js`, built by `men()` in `trinkets.js`). `fits(id, f)` decides who may wear what, in the shop, online looks, gifts and the owner's page. The dagger and the cane use the parts of the folk models.
- `attend.js`: heads turn to whoever is near (street people, other players, the player), smiles, and an answer to a greeting (`p.ans`). New pose `salam` in `motion.js` (last in `POSES`, older clients show a plain stand).
- Faces: men's features at two thirds of their strength, blemishes and the edge of a shaven beard removed in the head shader (`zn`), better faces first in the list (`faces.js`). `faces.webp` made again.
- `dressUp` hides the stand-in body until the real one has loaded (5 s for the player, 14 s for others at most).
- Shop figure stands in one fixed pose (`p.still`) and the camera goes to the hand that wears the piece.

# 2.1.0 notes
- Faces (`folk.js`): `calm()` gives every head a resting expression and women finer features; skin keeps the chosen tone (less red in dark tones), white in the eyes with a glint, kohl and lips for women only. Loose hair keeps clear of the eyes (`strands.js`).
- The maker (`salon.js`): plain wall and soft light, camera framed in the part of the screen no panel covers, faces chosen from pictures (`src/assets/faces.webp`, made by `scripts/models/faces.py`; run it after any change to the heads).
- Deleting an account: `cloud.erase` (password, online server `/erase`, record emptied, sign-in deleted). The empty record (`trait: 'gone'`) is removed when the owner opens the page.
- Installed on an iPhone the picture reaches the bottom of the glass (`wholeGlass`). Not tried on a real iPhone.

# 2.0.0 notes
- Online stage 3, first part. Free writing (`k:'t'`) is checked on the server by `talk.js`; fines go to cash, then debt; the ceiling closes online (4005). Debt is paid from online cash or from solo money (5,000 a day).
- `src/online/jobs.js`: deliveries between 99 real places, measured by the server from the positions it already gets, paid once, 2,000 a day at most.
- Owner's page: list of chat offences with refund, last words of a reported player, fines, ceiling, daily work limit, extra forbidden words.
- `scripts/check/online` now covers talk, delivery and debt.

# 1.99.1 notes
- `kennelmap.js`: the animals' house is placed on a plan of the garden (drag, snap to walls, suggest). `pets.fits` refused every place before, because garden ground counts as 0.5 m high; it now tests the house outline and the plot.
- Own animals: feed, water and "where to buy" beside the animal and from the bag; the bag can throw items away (one or all, asked once).
- `exitCar` is always one of the two buttons when the car is slow.
- `ai.js part()`: near the player, cars let through each other squeeze apart instead of overlapping (released after 8 s of pressing).

# 1.99.0 notes
Playing together, first part. `server/` is a Cloudflare Worker (`worker.js` the door, `hub.js` accounts, groups, friends, reports; `room.js` one group of eight) deployed by `.github/workflows/server.yml` with the secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID. `src/online/` is the game's side: `net.js` the line, `people.js` the others in the world, `together.js` pages and rules of when. While `G.online` is set the local save, the cloud save, money, fines, missions, shops and homes are all shut off, and `toTitle` loads the player's own life again. `talk.js` and `rules.js` are the chat filter and the money rules for the next parts. Tests: `tests/server.test.js`, `tests/online.test.js`.

# 1.98.0 notes

- `src/rules.js`: settings the owner changes for everyone (pay, fines, petrol, a standing notice), kept in `cfg/main` and read every ten minutes. Needs the new `cfg` part of `firestore.rules`; without it the game runs as before and the management page says what to do.
- The fine for hitting a person or a car follows the speed of the blow (`blow`).

# 1.97.0 notes

- The management page (`admin.html`, `src/admin.js`, `src/admin.css`) is rebuilt: overview, players (filters, choosing several), presents, letters and a log. Everything it did before is still there.
- It opens inside the game as a frame (`src/adminbox.js`): five taps on the version line at the end of the settings. After a successful sign-in the settings of that device list it by name. Access is decided by `firestore.rules`, which did not change.
- `src/gifts.js`: presents and letters wait in the player's `edit` field as a queue `{q:[...]}`; the save remembers the numbers it has taken (`acks`). A game older than 1.97 leaves the queue alone until it has updated. An edit in the old form `{id,set,msg}` still works.
- Fixed: saving any vehicle change from the old page dropped the player's trucks and motorcycles, because the page did not list them.
- `scripts/check/fakefs.py` stands in for the accounts server; `admt.py` and `admg.py` go through the page alone and inside the game.

# 1.96.0 notes

- Old and odd browsers: a small classic script at the top of `index.html` runs before the game. It fills in `at`, `Object.hasOwn`, `replaceAll` and `createImageBitmap` where they are missing, stands in for `:has()` in the style sheet (`scripts/check/hasem.py` compares it with the real one), and says plainly when a browser is too old, a file did not arrive or the net is slow. `window.__up` is set by `main.js` once the game can be played.
- `src/soft.js`: chips that cannot draw into half-float pictures showed a black world. They now get 8-bit sRGB targets for everything (post, mirror, probe, room light).
- WebGL 1 only: the game asks for an update instead of drawing a black picture.
- The start page on phones 320 to 380 wide and 320 to 360 high: nothing cut off, the start button stays in sight.
- Graphics: sand drifts over the edge of the asphalt (`tG` in `roadMat`, read from the ground picture), painted lines follow bends in a curve (`line4`), warmer pebbles and dry grass, darker wet sand, sign backs of bare metal, longer headlight beams, and a real spot light for the player's own car at high and ultra (`W.headlamp`).
- The barber's page kept the workshop's tabs after a visit to the workshop.
- `scripts/check/compat.py` and `hasem.py` are new.

# 1.95.0 notes
- `scenes.js`: five small happenings beside the player (`wash`, `lost`, `wallet`, `karak`, `ball`), chosen with those of `events.js`. `passing()` takes a car that drives there anyway before one is sent from far away. What the player does goes through `city.onHelp` in `main.js`.
- `GLINT` in `finish.js`: the sun in car glass. `clearOf` in `buildings.js`: steps, tubs and shop goods stay off the asphalt.

# 1.94.0 notes
- `upscale.js`: AMD FSR 1 (MIT) in WebGL, used by `post.js` when the picture is drawn smaller than the screen. `budget.js` keeps the smoothing of edges at every step: losing it was what blurred laptops.
- `revive.js`: when no graphics context can be had, the page waits 6 to 125 seconds and opens again by itself.
- `hats.js`: patterns (`hp`), cuts (`hs`) and the loose end (`tail`) of kumma and massar, drawn at run time; the sports cap is built round the kumma's rim, so a player keeps his own face under it. New headwear goes to the END of `HEADS`.
- `folk.js`: strands of hair and beard are placed by where they stand on the head (attribute `root`), not by the picture of the skin. `skull()` is the shaved head. Beards grow on no triangle that reaches down the throat.
- `pantry.js`: days of food and water per pet. The kennel can be moved (`S.kenp`).
- `world.js`: edges of asphalt meet at bends (`fits`, `bendAt`), pavement never lies on its own road (`own`), sand along the edge fades out before a junction (`wear`, read in `roadMat`).
- `ai.js`: overtaking on open stretches only; waits behind the line; `yards.js` feels for thin poles along the whole body.
- `shop.js`: `balance()` turns the lamps to the paint, `env.glow` keeps white cars from glowing.

# 1.93.0 notes
- `QUALITY.md` is the gate for every addition; `scripts/check` holds the programs that play the game on nine screen sizes and four quality levels.
- The furniture and decor shops had no way in from the street (`PLACES` in `main.js` lacked them). `tests/places.test.js` now compares the shops of the map with that list.
- Tyre spray and dust fade out at the ground (`fx.js`); before, the road cut the puffs in a straight line.
- Phones: the name boards and the floors of the house no longer keep a second copy in memory (`slimCanvas` in `doors.js` and `furniture.js`).
- The build puts the 3D library, the map and the drawn models in files of their own (`part` in `vite.config.js`), so an update fetches less.

# 1.92.0 notes
- Memory on phones: `MEM` in `rgba.js` (longest side of car and furniture pictures; `slim`/`slimCanvas` drop the page's copy after upload). `fleet.reach` and `trim`: cars far away no longer load or hold their models. `KEEP` in `geo.js`.
- Quality on phones: storage key `gfx6`. After a crash a strong phone first carries less (`auto.m` 0-2: smaller pictures, fewer kinds of cars, shorter view) and only then draws simpler. It never goes below `mid` by itself, and a level picked by hand stays.
- `park.js`: ways a car can really drive (arcs, then a search with reversing), checked against walls with the car's whole outline. Used for yards (`yards.js` start/run) and for the first metres of any self-driven ride that starts at an odd angle (`outOf` in `ai.js`, `lead`). The search runs 4 ms a picture.
- `scripts/fences.mjs` writes `src/fences.js`: walls for villas that have none in the survey (OpenStreetMap has houses, not walls). `b.fenced` = yard with a gate for cars, `b.part` = walls beside and behind only (`sideWalls` in `map.js`). Run it after `apart.mjs`.
- Indoors: `mood`/`dim` in `interior.js`; `env.glow` in `post.js` is the brightness from which things glow.

# 1.91.0 notes
- `housebits.js`: `backBits` (sides and back of villas and flats), `shopBack` (behind shops), `washing` (yards), `gaps` (free stretches of a wall between its openings). They draw after the walls and use the wall's number, never the shared random row, so nothing else about a house changes.
- `ai.js`: a car stuck for 4.5 s where the player cannot see it (`unseen`) slips through the knot. In view, the old rules hold.

# 1.90.0 notes
- `faces.js` (data): faces, skin tones, eye colours and builds a player can choose. A face number above 100000 is the same head with stronger features (`features` in `folk.js`). Saves: `face` {h,m,s,e}, `vo` 1 = goes out without a shayla.
- The character maker is `salon.js` in make mode (`openMaker(all,next)` in `main.js`): after "new game" and from the settings.
- `FREE` in `roster.js`: 24 women without a shayla; `G.swap` gives them about half the turns of grown women.
- The hazard-light bug: distance skipping in `ai.js` stored a position in `c.hz`, which is the hazard switch. It is `c.skz` now, with a test.
- Women's eyeballs are larger than men's: `gEye` in `folk.js` has its own size for them, so eye colour shows.
- Yards and buildings leave a trace of alpha (9/255) in the ground map: no stones or dry grass there.

# 1.89.0 notes
- `strands.js` grows combed hair as ribbons on a head (comb, part, fringe, wave, curl, ponytail, plait, bun); `hairdos.js` holds the 100 women's styles and the 32 soft men's cuts as data, with the headings of the lists; `groom.js` hangs hair, neck, collar and accessories on a figure; `trinketlist.js` (data) and `trinkets.js` (models) are the women's accessories.
- `grooming.js`: how fast hair and beard grow (0.9 mm of hair a game day, up to 60 mm) and what clippers, razor and scissors do. Saves: `hz` lengths left by the tools, `wh` women's style, `vh` shayla kept on at home, `tk`/`tks` accessories worn/owned, `best` furthest mission before a restart.
- `towing.js` + `tow` in `city.js`: the flatbed passes, backs up, lowers ramps and winches. `roadWay` takes `face`, the direction to arrive in.
- Neighbours' cars need 0.95 m on the wall side and stand before no gate (`roomy`, `gateBy` in `ai.js`).

# 1.88.0 notes
- src/ai.js `standing`: neighbours' cars stand by their gates and nose to shops and flats; after a jump of more than 120 m the place is filled at once. `curbs` says how many.
- src/vehicles.js draw: cars out of the picture and further than 38 m are not drawn; standing cars use the fine model only within 22 m.
- Rooms by the gate (ty 3) have a coping, cooler, window and tank. Desert plants stand in clumps (src/world.js).
- scripts/apart.mjs: fixed a slip that undid the first cut of a house when it was cut a second time; small houses in the middle of a road find a free spot beside it.

# 1.87.0 notes
- Texts of menus and phone shortened. Numbers with their words go through `count` (src/util.js): never write `${n} ساعة`. Names of places are tidied in src/placename.js.
- scripts/apart.mjs also parts houses that overlap (CUT, GONE) and ends lanes at the wall of a house (KEEP, `keepOnly` in src/map.js). It takes about 2.5 minutes. `tidy` in src/homes.js moves a home whose house is gone to the house around it.
- src/shopglass.js room 4: the hall of a public building. Windows of homes show their rooms from close by (`nr` in glassMat). Wall lamps hang between windows (`bare` in src/buildings.js).

# 1.86.0 notes
- src/shopglass.js: shop windows trace a room with goods chosen by the sign (colour of the quad = kind, seed, width; uv in metres).
- src/map.js `soften`: bends of service roads, streets and arterials are curves (within 1 m of the survey). src/corners.js also rounds lanes without pavement.
- scripts/apart.mjs writes src/apart.js: houses that stood on the asphalt are moved, cut or given a narrower lane. Run it again after any change of the map or of `soften`. Homes stay known by the surveyed place (sx, sz).
- Geo.orb, `shrub` (src/housebits.js), finer coat of walls near the eye (src/textures.js), leaves thin out near the camera (src/flora.js).

# 1.85.0 notes

- `src/blockbits.js`: how a block of flats is divided (`kindOf`), its entrance, and what stands outside each shop. Called from `building()` after the walls (`BK`), chosen by the seed of the building.
- The skyline box inside a building (`inner` in `src/world.js`) is checked along its whole edge; it used to cover the front of some buildings with a stepped outline.
- `src/corners.js`: curves also where a service road leaves a street, and small ones beside crossings.
- Vehicles `towflat`, `garb2`, `indbus`.

# 1.84.0 notes

- `src/budget.js`: keeps a level of graphics fluent by the number of dots (`STEPS`), using the card's own time where the browser tells it. `post.k` is the size of the picture before it is laid on the screen; without multisampling the edges are smoothed in the last step (`FX` in `src/post.js`). The mirrored street is drawn only when the road is wet, or in the highest level with time to spare.
- `src/geo.js`: detail meshes list their thinnest triangles last, and distant quarters leave them out (`worth`). Pebbles have 20 faces instead of 80.
- `src/ai.js`: `knots()` finds cars that wait for each other, lets one through and has the others back up (`kgo`, `kbk`); nobody enters a crossing that cannot be left (`kbx`); no overtaking of a queue.
- `src/glare.js`: lamps that share a spot share their strength. Light on the ground is drawn after the ground and before everything that stands on it (renderOrder -2, -1).
- `src/housebits.js`: towers, bays, crests and the small things by the door, chosen by the seed of the house.

# 1.83.1 notes

- `scripts/licenses/build.mjs` writes `public/licenses.html` and `public/licenses.txt` from one list; run it after adding an asset. `tests/licenses.test.js` checks that every file in `src/assets` is covered. three.js and the full font licence were added.

# 1.83.0 notes

- `src/corners.js`: curved kerbs at street corners (`corners(M)`, kept in `M.bends`; `e.curb` tells where the straight pavement starts). The surface raster, ground height and `kerbGap` know them. The radius never lets the walking line leave the pavement. Corners right beside a crossing at signals, and corners with service roads, stay square.
- Pavements are mitred at bends (`bendAt` in `src/world.js`).
- Stone facing is recognised by hue (`cl2` in `src/textures.js`), since stains and baked shade changed the brightness; bump slopes are capped.
- `src/shade.js`: soft patches under people and trees where no shadows are drawn.

# 1.82.0 notes

- `src/events.js`: everyday happenings (taxi, drop, parcel, bins, breakdown, stop, pass, works, wedding, bump, sick) beside crash and fire in `city.js`. `KINDS` holds weight, cooldown and hours; `choose()` picks the next one (never twice in a row, emergencies at least `CALM` seconds apart). Up to two run at once.
- `G.focus`: what people in the street look at (accident, fire, siren).
- Far traffic (over 85 m) is simulated every other frame and extrapolated in between; colours are cached; HUD writes only on change; the title page runs at 30 fps and touch screens at no more than ~60.
- Without post-processing the lamp pools are laid on additively (`pm.blendSrc`), since multiplying cannot more than double an 8-bit picture.

# 1.81.0 notes

- exhaust.js: 31 silencers; each has its own fixed notes and holes (`q`), a chamber (`cb`) and roughness (`rasp`), played live as filters in engines.js, so the character stays put while the revs move. They follow how each kind of silencer is built and described, they are not recordings of the makers' products. A fourth loop is the engine under load; eight engines for big vehicles; lorries hold back on the engine and let their brakes sigh.
- engines.js `WHEN`: when the pops come (`pw`). main.js `spit`: flames from the real outlets, seven kinds (`fk`), ten colours (`fc`); dark smoke from diesels.
- tips.js: where the maker's outlets are on 110 cars, and the workshop's shapes. custom.js cuts the bumper to them in the shader, takes the old ones off and closes what they left.
- addons.js: wings, windows, doors and later shapes for the other places. `extend` in looks.js adds options at the end, so saved cars keep their numbers.
- custom.js `skin`: the sampled body is filed in squares; a change in the workshop went from seconds to about 50 ms here. The reflection shares the car's parts.
- city.js: ambulance, tow truck, road crew and fire engine drive with ai.js (`pilot`, `depart`); a stretcher scene; the medic's uniform texture was missing and is back.
- The phone and the menu work inside the house; notices no longer repeat the balance.

# 1.80.0 notes

- buildings.js: `wash` takes a strength (.3 for ordinary walls, 1 for floodlit buildings) because `mat.glow` is now 15; `ringLight` and `domeLight` put light on minarets, towers and domes. Used on the Mazoon mosque, every other mosque and the fort.
- world.js: bulbs under the awnings of the market, a little more light in the night sky, near lamps 30 and pools 18.

# 1.79.0 notes

- Removed with Naji's approval: cars/corolla.bin (unused since 1.78), python caches, 40 unused imports and three unused exports.
- textures.js `sandMat`: wind ripples near the player, slow relief and tint over open sand. world.js: the mountains have their own thinner haze. realcars.js: the painted windows of mazda6 are cut out as glass by their place on the picture.
- world.js `W.flat`: without the last step (low quality) the near lamps are stronger, since the pools of light cannot exceed the screen's range there.

# 1.78.0 notes

- farlights.js / farpaths.js: two sets of points for the night beyond the built streets, all street lamps of the map and 900 running cars of light. No cost by day.
- world.js: pools of light multiply what is there, so the point lights near the player are weak (14) and the pools strong (24); lights under petrol station roofs. post.js `GROUND`: lit asphalt neither glows nor throws streaks.
- cars.js: `corolla` wears the model of `corhyb` (its own file, corolla.bin, is no longer loaded but kept). cabfit.js: measured seats also apply through `model`.

# 1.77.0 notes

- post.js: `lay` puts lamps, signs and tail lights on the asphalt as upright streaks (quarter size, 26 reads along the mirrored view); `star` draws thin rays round strong lamps. Roads write `SU.road` (0) into the alpha of the frame as a mask; it is 1 whenever the scene goes straight to the screen, or the canvas would show through. Not on weak devices.
- world.js `KEY`: dark neutral night with a warm glow on the horizon; pools of light 9x, wall washers and near lamps lower. post.js: exposure follows the time of day (`env.out`), greens calmer.
- main.js `cam`/`camT`: lower driving camera.
- cabin.js: nothing of a fitted cabin reaches past the tailgate (`t.D`).

# 1.76.0 notes

- seats.js: hips and wheel centre of every model with seats of its own, measured in the meshes (cushion, backrest, rim). A new car needs a line here. `t.room` marks a measured seat, `t.wh` is where the hands go.
- cabfit.js: models whose cabin was an empty shell (lj70, ranger, def21, runner4, svj, zeekrx, wrangler, rubicon) get a fitted one; `keep` leaves the soft top in place.
- vehicles.js: the stand-in driver's seat is `t.drv`; it used to overwrite `t.at`, which sent the player to the wrong side of the door.

# 1.75.0 notes

- driver.js `update(..., {as:'side'|'rear'})`: a friend sits beside the player and the player sits in the back of a taxi; `SEAT` in folk.js has a sixth slot for the friend.
- vehicles.js: drivers of buses and lorries use `seatOf`. cabin.js `soften`: glaring cabin colours are toned down; `glaze` opens the windows of lj70 and ranger.

# 1.74.0 notes

- cabfit.js: `HIGH` seats the drivers of lorries, vans and the coach; `FIX` flags `glaze` (black window panels become glass), `bare` (panels right behind the panes are removed) and `calm` (loud author colours). Only mazda6 and citybus stay dark: their windows are part of the paint picture.
- cabin.js `thin`: about a third fewer triangles in the fitted cabins on weak devices.

# 1.73.0 notes

- cabfit.js / cabin.js: models that came with dark glass get a cabin taken from two of our own licensed models (W211 and AMG GT, `assets/cars/cabins.bin`), fitted by windscreen, waist, roof and floor. `OWN` lists models with seats of their own, `NOT` those left dark, `FIX` the exceptions. `dull` turns unpainted and chrome cabin parts charcoal.
- driver.js: `driven` says whether somebody is at the wheel (ordinary traffic used to drive empty); `createOthers` seats real people in the four nearest cars (two on weak devices), the simple figure is drawn further off.

# 1.72.1 notes

- realcars.js `RHD`: cabins modelled with the wheel on the right are mirrored on load; `INSIDE` does the same for two cars that keep the cabin among the trim.
- folk.js `SEAT`: the figure in a car ends at the cabin floor (`floorOf` in driver.js, `fl` in cars.js where the guess is off).

# 1.72.0 notes

- physics.js: the player's car pivots about its rear axle (`s.lt`), yaw response and cornering grip follow the mass.
- yards.js: `touches` tests the whole outline of a car, `free` and `way` refuse a blocked yard. Open gate leaves are solid (world.js) and nothing stands in a driveway (`inDrive`).
- driver.js: the player's own character sits at the wheel. coats.js: animal coats. cuts.js: haircuts, beards and dyes. decor.js: floor finishes and wall colours. variants.js `more`: extra stripes. Lists are saved by index, so only append.
- interior.js `view`: the furniture shop camera works without a home plan (1.71.3). Workshop, showroom and barber no longer look for the removed `#toast` (1.71.2).

# 1.71.1 notes

- creatures.js: tails follow the mood (raised when happy, streaming in a run), a broken tabby coat. main.js `bubbles`: the two nearest voices only.

# 1.71.0 notes

- Home: `prep(b)` in interior.js builds the rooms, uploads pictures one by one and compiles shaders while the player is within 75 m; `enter` only swaps the scene (a short curtain `#veil` if it is not ready). Leaving keeps the rooms (`made` signature).
- Places: `inPlace(id)` (main.js) accepts the yard and the edge of the building, `placeNear` picks the nearest door. `G.more` holds everything that can be done here; `choices.js` lists it (button, Y key, d-pad right).
- goods.js: sections of 100+ things per shop. Ids are section + index, so lines are only appended. notice.js: `say` and `got` replace the old toast. wants.js: three small wishes.
- steer.js: look-ahead steering, body collision and a trail of the player's steps, used by pets and friends.
- exhaust.js: 29 voices have an equaliser fitted to the tone balance measured in a clip the owner sent. No recorded sound is in the game.
- variants.js: finishes, sizes and colours that fill the workshop lists. decor.js: finishes and sizes of the same licensed models (`of`, `tn`, `sz`).

# 1.70.0 notes

- Self-driving: `roadWay` (map.js) gives the roads, `pilot` (ai.js) puts the car on the same route follower as the traffic, `film.js` films it. Any steering, throttle or brake hands the car back. The taxi uses the same code (`cabRide`).
- `kerb()` finds a parking place by the real size of the car: every length is checked against walls, posts, hedges, cars, sea and asphalt.
- Porches (`porch` in buildings.js) are as deep as the street allows and never stand inside a neighbour; a block of flats under the roof of a petrol station is cut back (map.js).
- Engines: 14 new kinds and 5 systems in exhaust.js. All are computed from firing order and recorded pipes; none is a recording of a real car.
- Tyres `ty` (RUB: grip, sand, wet), new rims and add-ons in looks.js; options are only ever appended.

# 1.69.0 notes
- main.js `pace()`: tells a 30 Hz cap (battery saver) from a slow chip, touch devices no longer drop below full CSS resolution, a context lost in the background does not lower the quality.
- glsafe.js: varyings are `centroid`. buildings.js: seeds are unsigned (`>>>`), or some fence panels had no colour.
- ai.js: `into()` keeps bodies apart, `round1()` drives round whoever stands in the lane.

# 1.68.0 notes
- `src/drones.js`: nightly light show (20:00 to 22:00), pictures drawn on a small canvas and shared out among the drones. `src/camp.js`: the evening fire, seats and riddles. `src/studio.js`: photo mode; filters are CSS on screen and the same matrices in the saved picture.
- `W.mark(x,z,h,draw,far)` places a small hand-built place in the world.

# 1.67.0 notes
- `src/pitches.js`: football grounds from the map areas (kind 6), goals, lines, lamps. `src/match.js`: the match itself; `p.kick` in motion.js swings the leg.
- world.js: lamps round the forecourts of the big places (`M.pois`), landmarks wait for their shaders (`stat.soft`, `g.wait`).

# 1.66.0 notes
- world.js `quit()`: a quarter left half built is given back (arrays after 17 places: 743 MB before, 382 MB after).
- Shaders of a new scene are compiled ahead without blocking (`post.warm`, `ready()` in main.js); error checks only with `?debug`.
- `TUB`, `FILL`, `hung` in realcars.js: closed wheel arches on 16 more cars, refilled tyres, stray liners removed.
- `col.hedges`: verge hedges slow cars and walkers, rustle and shed leaves.
- pad.js: a scrolling list is walked to its end before the buttons outside it.

# 1.65.0 notes
- `Collision.pad/low` in `world.js`: raised platforms that stop wheels and lift feet (`P.pads`). Used by villa porches (`porch`), City Centre planters and the college steps.
- `normS` in `glsafe.js`: normalize() of a zero vector no longer gives NaN (black squares with a halo under bloom).
- `tidy(M)` in `yards.js`: no car slot in a yard that another house is drawn into. `TUB` in `realcars.js` closes open wheel arches.
- Classes `.pl-pi/.pl-pn/.pl-pm` replace `.pi/.pn/.pm`, which clashed with the phone's posts.

# 1.64.0 notes
- Camera: yards were marked 1.75 m high all over, which pushed the camera onto the roof of a car standing in one. Only the wall is high now, L-shaped houses use their real outline (`high(...,has)` in `world.js`), and the camera swings to the open side (`C.sw` in `cam`).
- `entry()` in `buildings.js`: glass door portals. New karak kiosk (`cafe`). Lot lamps keep 8 m from place doors.
- Place cards: header with icon, money and close (`panel(html,acts,ico)`), treatment at the hospital.

# 1.63.0 notes
- Home: bathroom (4th room of `planOf`), wardrobe, water, training mat and treadmill, floating signs (`signs` in `interior.js`); `basics()` upgrades rooms saved before. The cover is draped over the real body (`drape`).
- Workshop: 16 tabs, new add-on keys `fb,bn,ra,sk,rr` and wheel fit `of,or,tw`; tuning only inside the garage.
- Street: `poles.js` keeps signals, lamps and cameras off every carriageway; `radar.js` speed and red-light cameras.
- Driving: grip-limited steering for the player's car in `physics.js`. Friends ride along (`friends.js`), mood in `life.js`.

# 1.62.0 notes
- `friends.js`: contacts, chats, meeting, visits (also as a guest inside the home). `yards.js`: cars behind the garden wall, for the player and the neighbours.
- `rest.js`: seats are measured on the furniture itself; lying in bed under a cover. The camera at home follows walls exactly.
- `clothes.js`/`boutique.js`: single pieces (`BOTS`, `SHOES`, `SHYS`, `choose`, `mix`); shoes, bare legs and shorts are cut from the licensed bodies in `folk.js` (`islands`, `piece`). Clothes are no longer sold on the phone.
- Automatic quality also climbs (`LADDER`, `pace` in main.js). The first screen asks the server for changes made elsewhere (`freshMe`).

# 1.61.0 notes
- Slow chips (`weak`): no multisampling, a 32 bit colour buffer and edge smoothing in the last pass (`post.js`, `lite`); cheaper matt shading (`lighten()` in `textures.js`); saved quality level starts afresh.
- All devices: city quads are indexed (a third fewer points), near walls first and ground and sky last, only nearby signal lamps are drawn and switched.
- Climbing and vaulting follow a plan of hands, hips and feet (`climbPlan`, `vaultPlan` in `parkour.js`); hands have finger joints (`people.js`, `folk.js`, `motion.js`).
- Skin weights under the arms were evened out in the clothing files.

# 1.60.2 notes
- `sendName` in `src/main.js`: a name changed on the first screen was lost for the record when the server held a newer copy, because only a running game tried again.

# 1.60.1 notes
- The owner's page can set a new password for a player whose current one is known (`resetPass` in `src/admin.js`).
- Signing in again keeps the newer copy on the device when the server has not changed since.

# 1.60.0 notes
- `src/account.js` is the account page (new name, new password, WhatsApp help). The first name stays the sign-in id at Firebase; a later name is an entry in `names` that leads to the same account, and an empty account holds the new name so nobody else can register it.
- `accounts` keeps the game password for the owner's page and `events` who changed what; only the owner can read them. **`firestore.rules` changed: paste it into Firestore > Rules and publish.** Until then saving works as before, a new name is shown but signing in stays with the first one, and the owner's page says what is missing.
- `admin.html` refreshes itself every half minute with a few reads.

# 1.59.0 notes
- `src/crossings.js` places every pedestrian crossing (lights, roundabouts, street mouths, public places, humps, long stretches), says on which side of a road people may walk, how they go round a corner, and when a crossing is clear. `crossGeo` in `src/world.js` draws them.
- `over`, `claims` and `updatePeds` in `src/ai.js` walk people over; drivers read `G.xa` and stop at the line. The player on foot counts too.
- `arch` in `src/realcars.js` cuts rough wheel arches round again (used for must65).

# 1.58.0 notes
- Signals are lit inside the lamp glass: `SIGNAL` and `bakeLamp` in `src/finish.js`, `src/tail.js` for drawn lamps, `src/moto.js` for motorcycles. One number per car: reverse 1, signal on +x 2, on -x 4.
- `LAMPS` and `BIKES` in `src/lamps.js` hold the lamps a model lacked; `TRACK` in `src/realcars.js` corrects the wheel track of a few models.
- The touch layout is sized by CSS variables at the top of the touch rules in `src/style.css`; cards and dialogs replace the action buttons.
- Fonts are bundled in `src/assets/fonts`.

# 1.57.0 notes
- `src/clothes.js` holds every garment as data (name, price, look, shelf); `look.pat` is one of `PAT`, drawn by `CLOTH` in `src/folk.js`. `src/boutique.js` is the shop, the phone shop and the wardrobe.
- `src/soundscape.js` decides what is heard at a place; `src/siren.js` gives each service its own siren with direction and distance.
- `src/wheelfix.js` puts wheels right on loading; `python3 scripts/models/wheels.py` measures the tyres again after a new car is added.
- The first screen flies over `TTL` in `src/main.js`; the update sign and the news page are `verShow` and `drawNews`.

# 1.56.0 notes
- `scripts/models/heal.py` closes small holes that thinning left in a body, with the corners already in the file. Run it once on a new car (`--dry` counts).
- `PL` in `src/cars.js` moves number plates that sat inside a bumper; `cut` in `src/realcars.js` removes foreign plates and lettering of a model.
- Open cars have their own `seat` in `src/cars.js`.

# 1.55.0 notes
- `src/springs.js`: every car has a stock set (`stockOf`) and may carry a kit (`look.jm`, height `dh` in cm, stiffness `jh`, camber `cb`). `ride()` puts each wheel on its own ground (`W.ground`) in `c.wy` and moves the body with `c.bh`, `c.bpt`, `c.br`. (`c.gw` and `c.bp` belong to the traffic and the reversing beep.)
- `src/lamps.js` is written by `scripts/models/lamps.py`: rectangles read from pictures of every nose and tail. `src/tail.js` lays the lens on the body by rays. A new car needs an entry; `tests/lamps.test.js` checks it. Take the pictures with the camera near, the far model has no bumpers or grilles.
- Clear glass far behind the nose is dead (`bakeLamp`): mirrors used to light up with the headlamps.
- Window film: `tn` how dark, `gk` which kind, `gw` the windscreen.
- `src/pace.js`: even steps for the world, and a steady 30 for machines that cannot hold more.

# 1.54.0 notes
- `src/pool.js`: the street carries a few kinds at a time and swaps one a minute (`turnPool`), without repeats until all have been out. A new car needs an entry in `RARE`, a bike or lorry one in `ai.js`; `tests/pool.test.js` checks it.

# 1.53.0 notes
- A city cell is built (`CityGeo.builds`, `emits`) and sent to the graphics card in shares of about 45 000 points per frame; `make` yields 1 when the rest must wait for the next frame.
- `edgeDir` is remembered on the edge: do not change the array it returns.
- `fleet.trim(cars,max)` lets go of car models nobody uses (20 on weak devices, 30 on touch, 80 otherwise); the last three made for the showroom stay.
- `fwd:1` in `cars.js`: a van without a modelled cabin whose driver sits over or near the front wheel; `dlen` is a shorter door.

# 1.52.0 notes
- Traffic (`src/ai.js`): the front axle follows the route and the rear axle is drawn after it, so the car's place is the only state. A route point holds `[x, z, road speed, rank, dir x, dir z, signal, bend speed]`. `Route.plan` picks the road after next early, so that `lane(e,n,k,k2)` can move over in time; `side` tells left from right.
- At a dead end (`Route.home`) a car parks at the side instead of turning on the spot.
- Buses: `bus:[z0,z1,y0,y1,seat]` in `cars.js` is the front door on the right; it slides (`custom.js`) and `plan` in `board.js` has its own walk to the seat.

# 1.51.0 notes
- Boarding: `plan(t,e,a,r,H)` in `src/board.js` gives hips, feet and hands in car metres for a moment `e` (0 beside the car, 1 seated); `limbs` in `src/motion.js` solves the body. Getting out plays the same plan backwards. `doorGeo` is the one source for the door, `custom.js` cuts the same box; lorries need `doorY:[sill, top, belt]` in `cars.js`. `p.bd` marks a person who is boarding: nothing else may push him.
- `roadLight` in `src/vehicles.js` draws the light on the road; the blending ignores alpha, so the picture must fade to black. Row 0 is the near end in front, the far end behind.
- `src/aside.js`: pedestrians go round standing cars and each other (`tests/aside.test.js`).

# 1.50.0 notes
- Safari loses the colour under alpha 0. Any picture with a mask in alpha goes through `scripts/models/splitalpha.py` (colour above, mask below, `*.s.webp`), its name into `SPLIT` in `src/rgba.js`.
- `src/glsafe.js` rewrites `pow` and `smoothstep` in every shader (Metal gives NaN for a negative base).
- `CityGeo.give()` drops its builder arrays. Never drop the arrays of car geometries after upload: they are shared, and disposing one copy makes three.js upload them again.
- Weak devices: `G.q` is trimmed in `applyQ`, shadows every third frame, `W.pace` is the time a frame may spend on building the city.

# 1.46.0 notes
- 50 vehicles (eighth batch), 196 for sale. `cars.py` learned `mc` (colours for untextured materials), `rimr` (rim told by its radius) and `wv` (wheel parts face outwards); `skins.py ... 8` makes the pictures of the Crown Victoria and the Uno.
- `moto.py`: `tint` finds a green body in a baked picture; spokes must be in the wheel group or thinning tears them. A new bike needs a row in `moto_pose.py` (output goes to `SIT`) and in `LIE`.

# 1.45.0 notes
- Removed after Naji's approval: `legacy/`, the old men (`man1-7`, `gulf`), the first version (`classic.html`), the old car mesh in `models.js`, three unused fabrics and a few unused functions.
- `src/salon.js` is the barber (it shares the `#tune` panel with the workshop). `HAIR` in `src/folk.js` holds the cuts; `hair.json` (from `scripts/models/hairmask.py`) says which vertices of a head carry hair; `strands` grows the shells. Beard cuts: `uStyle`/`beardAt` 0 full, 1 goatee, 2 moustache, -1 thin line, -2 no moustache.
- Skin: `uTg` is the one colour of a person, used by head and body; the pictures only give pores and creases. `own` varies it a little per person.

# 1.44.0 notes
- Beard shells (`furMat`) are blended, inner to outer, instead of cut out; far away each shell becomes a soft layer. `beardAt` and the painted beard in `head` share the neck line and the slope of the moustache: change both.
- `skiff`, `trap` (gargoor) and `net` in `src/sights.js`; `k.rock` in the world kit.

# 1.43.0 notes
- 20 vehicles (seventh batch). `cars.py` learned `flip`, `vol` and `pw`; `skins.py … 7` makes the pictures of this batch (`hued` finds the paint by its hue).

# 1.42.0 notes
- Verge beds are leaf cards plus `peri` flora; the farm shows the lawn surface with earth banks; `seaMat` has four long swells and a normal that calms with distance.

# 1.41.0 notes
- `folk.py police|women|men|hats` rebuild parts of the wardrobe: `beret`, uniform details in `outfit`, `under` (the cap below a scarf, marked by alpha 0 in the head picture), `brown` (irises).
- Beard strands in `furMat` grow with distance so that each stays about a pixel wide; `fold` no longer has steps, which drew dotted lines.

# 1.40.0 notes
- The story has 100 missions: part 1 in `src/story.js`, parts 2-3 in `src/saga1.js`, 4-5 in `src/saga2.js`. `m.part` names the part (`PARTS`).
- New steps in `step`/`missionUpdate` (`main.js`): `sky`, `work`, `gather`, `photo`, `guard`, `tail`; a scene may carry `crowd:n`. `src/things.js` builds what is picked up.
- `src/speech.js` turns goal lines into the feminine for a woman player. `{m|f}` still marks spoken lines.
- Scene cameras test the whole line of sight, fences included.

# 1.39.0 notes
- `src/roster.js`: 128 people built from numbers, the same everywhere. `G.swap` in `main.js` gives a walker who left the area another identity.
- `src/folk.js`: `features`/`morph` reshape a skull per person (`fm`), `bristle`/`furMat` grow a beard in shells (not on weak devices), `fold` creases cloth.
- `folk.py hats` rebuilds the turban; `wraps` is shared by its shape and its picture.

# 1.38.0 notes
- `src/ai.js`: routes are smooth curves through their points (`bend`, Hermite in `at`) and carry a comfortable speed for each bend; `idm` sets the acceleration from the road and the car ahead; `nature` gives each driver his own habits; `along` measures obstacles along the road.
- Lane changes are a damped swing (`po`, `pv`); the body rides on springs; `c.sig` (-1 left, 1 right, 2 both) lights the indicators in `vehicles.js`.

# 1.37.0 notes
- `src/exhaust.js` works out engine loops: firing pulses, header reflections, then recorded pipe responses (`pipes.bin`, from engine-sim, MIT; built by `scripts/sound/pipes.py`). `exhaust.worker.js` runs it off the main thread.
- `src/engines.js`: two loops a voice (low and high revs), limiter, pops on the overrun, valve, blow-off. Look keys: `xs`, `hh`, `pp`, `lc`.

# 1.36.0 notes
- Vehicles can wear a picture on the painted body: `img=1` in `cars.py` keeps the uvs, `skins.py` prepares the `.webp` (alpha = where the chosen colour goes), `pictured` in `src/realcars.js` mixes them.
- `giveWay` in `src/ai.js`: cars look 25 m along their own and other routes and let the roundabout, the wider road, then the first to arrive go.
- `become` in `src/people.js` fills in joints that an older body lacks.

# 1.35.0 notes
- `folk.py`: `robe` builds the abaya and the embroidered dress in one length with feet and trousers inside; `b.still` keeps feet and legs off the hem bone.
- `DRAPE` in `src/folk.js` lifts robe cloth over the thighs and shins in the vertex shader.
- `e.lv` in `world.js` gives roads that meet different heights, so overlaps never flicker.

# 1.34.0 notes
- Fifth batch: nine cars and two motorcycles (120 vehicles for sale). `zup` in `cars.py` turns models drawn with z upwards; `exv2.py` now reads skinned meshes where they stand.
- `reach` in `src/moto.js` solves arms and legs on the rider's real joints, to the grips (`H`) and pegs (`G`) in `SIT`.
- Models whose parts carry the names of other games or of paid model shops were left out.

# 1.33.0 notes
- `SU.push` holds up to four movers (x, z, radius, strength); grass and shrubs bend away from them in the vertex shader.
- Lawns drawn with the solid material are recognised by their colour and no longer get paving slabs (`solidMat`).
- `fx.track` presses wheel furrows into sand; `ambience.foot` leaves footprints.

# 1.32.0 notes
- `src/sounds.js` plays recordings: beds (`src/assets/snd/*.mp3`, fetched when first needed, seamed at decode) and a strip of single sounds with `shots.json`. `scripts/sound/bank.py` builds both. The old synthesis stays as the fallback.
- `src/ambience.js` owns weather you can see (GPU rain, splashes, umbrellas, leaves, lightning, rainbow, wheel spray) and decides how loud every bed is (`hear`). `p.umb`/`p.umK` raise the arm in `motion.js`.
- Car lamps come on in rain, fog and dust.

# 1.31.0 notes
- `world.js`: lane lines and pavements stop where another carriageway lies (`onOther`, `cutAt`); every road and pavement has its own hair's-breadth of height, so nothing flickers.
- Roundabouts carry a coffee pot, a Dhofari incense burner or a dhow; their islands are real lawn (`M.isles`).
- `scripts/models/folk.py`: the dishdasha is one garment (`skirt`), legs are whole under it, and `relax` bends the fingers of every body.
- Twin triangles were removed from palms, shrubs and bougainvillea.

# 1.30.0 notes
- `src/probe.js` renders the surroundings of the player into a cube, one side every few frames (`probe` in the quality table; high and ultra only), and gives the result to paint, chrome and car glass (`fleet.shiny`). `fleet.hide` keeps vehicles out of their own reflection.

# 1.29.0 notes
- Fourth batch: 36 licensed cars and lorries and five motorcycles. The fire engine and the tipper now use licensed models; their own-design entries left `TYPES` (the shapes stay in `src/truck.js`).
- `zr2` on a type gives a third axle; `rw[k].per` counts wheels per vehicle. `barY` sets the height of the light bar.
- `scripts/models/moto.py <name>` converts bikes listed in `SPIN`; rider poses come from `moto_pose.py`.
- Models that any copy on the net marks as non-commercial were left out.

# 1.28.0 notes
- Thirteen more licensed vehicles (third batch in `src/cars.js`), 64 car models and two motorcycles in all. New class `t` for lorries with its own tab in the showroom.
- `scripts/models/cars.py` learned: `gd`/`gx` drop clear covers over lamps, `wh` gives wheel positions when a model has no separate tyres, `hub` turns a steel rim, `big` stores vehicles taller than 3.2 m (scale `s` in the file header).

# 1.27.0 notes
- `solidMat` in `src/textures.js` lays photographed render coat, sandstone facing and dark wood over walls near the camera (`g_plaster`, `g_tiles`, `g_wood`, built by `scripts/models/walls.py`). The colour of a wall decides which one it gets.
- `src/flora.js` gained `boug` and `peri`; `kit.hedge` draws clipped hedges; `door` in `src/buildings.js` is a carved Omani double door.
- `src/grass.js`: 13 fine blades a tuft; amounts per level in `applyQ`.

# 1.26.0 notes
- `src/motion.js` moves the realistic people. `motion.bin` holds 81 motion-capture clips (Microsoft Rocketbox, MIT) read by `scripts/models/mocap.py` and packed by `mobake.py`. Walking and running blend by speed, changes of clip melt into each other, and `legacy` in `src/people.js` still handles climbing, riding and dancing.
- The rig grew from 13 to 24 bones: chest, head, hands, jaw, eyes, lids, mouth corners, brows and the hem of a robe (bone 21, a spring).
- `pose='fall'` runs a small ragdoll; the body follows it and then stands up.
- `folk.js` read vertex normals two bytes off when a model had an odd number of points; they are now read from the end of the file.

# 1.25.0 notes
- Eight more people in `src/assets/folk` (`folk.py more`): heads talal, yusuf, hamdan, khalfan, amin, zain, and the girl (`girl` body, `h_reem`). `own` in a look keeps the face's own beard; `own` in a head file means child-sized already.

# 1.24.0 notes
- `src/flora.js` replaces `src/palms.js`: palm, samr, sidr, bush and rock share one instanced drawer with three grades by distance; `KIND` holds sizes and limits. `kit.palm`, `kit.tree`, `kit.bush` only record a plant.
- `scripts/models/trees.py` bakes leaf cards from the real leaves of the Poly Haven trees; `rock.py` makes the boulder.

# 1.23.0 notes
- `src/palms.js`: every date palm is one instance in three grades by distance (`reach(near,mid)` per quality level). `kit.palm` only records position, turn and size; `single` gives a loose palm for when a car knocks one over. Files built by `scripts/models/palm.py`.
- `bump` in `src/physics.js`: contact impulse with spin and friction; `safeSpeed`: distance keeping in traffic.
- `GROUND.near` in `src/textures.js`: photographed asphalt and sand close to the camera (off on weak devices and the low level). Built by `scripts/models/ground.py`.

# 1.22.0 notes
- `src/folk.js`: realistic people. `specOf(look)` turns the old clothes descriptions into body, head, headwear and colours; `dressUp(p,look)` loads and wears them; the old drawn body stays until the files arrive.
- Files are built by `scripts/models/rbx.py` then `folk.py build`. Weak tablets load half-size pictures and no normal maps.

# 1.21.0 notes
- Main story «رسالة من البحر»: `src/story.js` (ten chapters as data), run between the older jobs by `ORDER`; `progress(done)` finds the next piece, so old saves continue.
- `src/cinema.js`: scenes (actors, camera, memories, dhow). New mission steps: cine, ask, walk, meet, have, find, pay, do, dhow, fire.
- `src/family.js`: getting to know people, proposal, wedding, home life (rules only; adults, man and woman). `src/calls.js`: calls, messages, loans, neighbours.
- Saves: `tale`, `fam`, `ev`, `loans`, `fund`, all checked in `readState`.

# 1.20.0 notes
- `src/engines.js`: engine sounds worked out from firing pulses per engine type; `traffic` places up to six cars in space with pitch bend.
- Home: `src/decor.js` (data, saved room, pure), `src/furniture.js` (models and made pieces), `src/interior.js` (rooms, arranging, two shops). `S.room` holds the furniture.

# 1.19.0 notes
- Memory: streamed cells are written by `CityGeo` (8 bit normals, 16 bit colours, no copy left in memory once uploaded); a broken lamp is patched through a short lived array (`poke` in `src/world.js`).
- Devices: `weak` in `src/main.js` recognises small graphics chips; `AIM`, `PIX` set the frame target and pixel budget. A session closed by the device, or a lost graphics context, comes back one step lighter in the same place.
- Controller: `keepFocus`/`moveFocus`/`createKeys` in `src/pad.js`; every menu page, the phone, the agency and text boxes work without mouse or keyboard.
- Motorcycles: `src/moto.js` (model, lean, rider, helmet), converted by `scripts/models/moto.py`, riding pose from `scripts/models/moto_pose.py`.
- People: `react` in `src/ai.js`.  Icon source: `scripts/icon`.

# 1.18.0 notes
- 28 more licensed real cars, 51 models in all; `scripts/models/cars.py` converts them, `scripts/models/cars_table.py` writes their lines in `src/cars.js`.
- Car agency: a glass hall to walk into with cars on show, and a sales screen (`sale` in `src/shop.js`) with every car on the turntable, cheapest first, by class and colour.

# 1.17.0 notes
- Installable app (`src/app.js`, `public/sw.js`): install from the first screen, keep all files on the device, start offline. `vite.config.js` writes `version.json` with every build; running copies see it, download only what changed and offer the new version. Put what is new in `public/news.json` and raise the version in `package.json`.
- First screen: rules and how to play, settings with a device check that draws real frames at each quality level, install, full screen.
- The game saves every 15 seconds and on leaving, and starts again where the player stood (`S.pos`).
- Leaves, fronds and bark from photographs; hedges no longer stretched. Showroom list from cheapest to dearest.

# 1.16.0 notes
- Every car is now a licensed real model: 23 models, 27 kinds. New: Corolla 2020, Civic RS 2025, Creta 2023, Audi A5, Mercedes E, FJ Cruiser, BMW X5, F-150 Raptor R 2024, Challenger, GT500, Supra, Skyline R34, AMG GT, Corvette C8, R8, Sprinter. Taxi, patrol, ambulance, road service and minibus wear their colours (`src/livery.js`) over the same models.
- The workshop tunes all of them. Its parts are laid on the real body: the surface is sampled first (`skin` in `src/custom.js`), so splitter, skirts, wings, bull bar, rack and pipes follow each car.
- Data in `src/cars.js`; `OLD` there moves garages, colours and tuning of earlier saves to the real cars.
- Each session draws rare cars by lot, fewer on lighter quality levels (`setPool`).
- Admin page renamed «إدارة لعبة حياة مسقط», lists every car by class with price, the player's current car and tuned cars.

# 1.15.0 notes
- Seven real cars from licensed 3D models: Porsche 911 (930) Turbo 1975, 911 Turbo S, Ferrari F40, Land Cruiser 300 GR, Mercedes G, Toyota Hilux, Toyota Camry. Loaded on demand; they make up most of the traffic, and can be bought. Everyone gets a Camry.
- Map: one style at every zoom, whole map visible when zoomed out, names beside places, tap a place to pick it, double tap to zoom, smooth pinch and drag.
- Wording: running is now «اركض» everywhere.

# 1.14.0 notes
- Every car body rebuilt as a continuous, curved surface (`src/body.js`): real shoulder lines, flared arches, modern lamps with LED lines, grilles, light bars, diffusers, tinted glass. About 25,000 triangles near the camera and a lighter copy further away.
- برق and سلطانة now have their own bodies. Drivers are no longer visible behind the tinted glass.
- Smoother asphalt.

# 1.13.0 notes
- Buildings: windows, doors and shopfronts are cut out of the walls with real depth, frames, sills and arches; glass balustrades; framed upper bays on modern villas; tall porches with lattice and lantern; rain pipes; finer plaster.
- Night: lamps wash villas, boundary walls, mosques, flats and City Centre; shop light falls on the pavement.
- Lorries: new cab and five bodies (water tanker, fire engine, recovery truck, box lorry, tipper) with their own steel wheels; box lorries, tippers and tankers now drive in traffic.
- Fixed: white speckled patches on some roads (an invalid number in the reflection), and walls showing through the notch of L-shaped buildings.

# 1.12.0 notes

- Traffic with manners (`manners` in `src/ai.js`): cars overtake, flash and hoot at slow cars, swerve from a head-on car and slip past obstacles; impatient drivers in fast cars. Lamps glare at night.
- Seven more cars of this game's own design: V8 coupe, rear engine turbo, sport saloon, super SUV, boxy luxury 4x4, hot hatch, electric saloon.
- The player's car waits beside the road, never on it.
- People: rounded shoulders, relaxed hands, warmer skin, blinking, cloth in the wind, gestures while standing. Dressed stone on cladding.

# 1.11.0 notes

- Tuning workshop (`src/shop.js`, `src/custom.js`, `src/looks.js`): paint with five finishes, stripes, carbon, five wheel designs in three sizes, calipers, body kits, wings, ride height, exhausts, tint, lamp colour, underglow, own number plate and engine stages, all shown live on a turntable. Saved with the player.
- Roads: wheel tracks, oil line, sealed cracks and blown sand along the kerb. Crisper picture.
- New front for the workshop building.

# 1.10.0 notes

- Everyday cars: cabin with seats, dashboard and wheel behind smoked glass, drivers in dishdasha or abaya, LED lamps, exhaust trims, air dams.
- Open ground (`src/open.js`): houses under construction, walled plots, ghaf trees and wheel ruts where a cell has room.
- Lighter: distant cars drop their fittings, view distance trimmed where the haze already hides it.

# 1.9.0 notes

- Picture: calmer film grade, softer shadows, distance haze, puddles instead of an even wet film, glass and paint that mirror a skyline, lamp and headlight pools that light the surface under them.
- Roads: green verges, clipped hedges, seasonal flower beds and denser date palms with real bark and fruit; bilingual direction signs; lamps in car parks.
- Cars: number plates, light bar, twin pipes, diffuser and wing on the sports cars, round tyres, contact shadow and a complete sun shadow.
- City Centre redrawn after a published photograph of its long front (own drawing, no logo). Al Mawaleh central market (`src/souq.js`): shade hall, shops, lorries with imported goods, containers, forklifts. Al Jamea roundabout is now the four-way signalled junction the municipality is building (`jamea` in `src/map.js`).

# 1.8.0 notes

- Moving over things (`src/parkour.js`): vault rails, climb and balance along garden walls, get onto low roofs, kick off a wall, land and roll. Reach depends on fitness, strength, weight and breath; hard landings hurt.
- Landmarks after what is published about them: Al Seeb Stadium (after its photograph on Wikimedia Commons), Jami' Al Sayyida Mazoon (one dome, two minarets, two storeys, arches; details are this game's own), Al Sahwa Park (six gardens, dancing fountain, hedge maze, playground, coffee shop).
- Driving: gearbox, wet roads, one budget of grip shared by braking, pulling and turning, wheelspin, flight over crests with suspension on landing. People who are knocked down fly, bounce and slide.

# 1.7.0 notes

- Real places (`src/realplaces.js`): 180 named places of the area from OpenStreetMap (stations, clinics, mosques, schools, hotels, malls, parks) are destinations with name boards on the road, a searchable list sorted by distance, services and a visit count.

# 1.6.0 notes

- Architecture: garden walls with pilasters and screens, arched relief on traditional villas, canopies and louvres on modern ones, timber screens over shops, missing shop signs fixed, windows on the distant skyline.
- Streets: shade trees with branching crowns, municipal bins, steel and concrete highway rails (`src/rails.js`), darker layered mountains, gravel in the sand, wider lamp light at night.
- People: natural shoulders, folds and creases in the cloth. Horses carry their tails naturally.
- Map: any spot can be opened in Google Street View in a new tab. No Google imagery is stored in or copied into the game.

# 1.5.0 notes

- Animals (`src/pets.js`, `src/creatures.js`): cats, dogs, goats, camels, horses, hens and birds live where they belong on the map. Feed one until it trusts you, or buy one; name it, house it, feed and water it. It grows, guards you and the home from theft, finds hidden burners, carries you or gives eggs and milk, and dies if neglected.
- Phone: animals app and life app (time, distance, money, things done).
- Weather: cloud, rain, thunder, morning fog and dust.
- Burj Al Sahwa rebuilt after photographs (`src/sahwa.js`); living grass (`src/grass.js`); trees and palms move with the wind.
- Tapping the small map opens the large one with quick places.

# 1.4.0 notes

- Homes (`src/homes.js`): choose the family home anywhere on the map, then rent, buy or pay by instalments for any villa or flat. Prices follow 2026 asking prices in the area.
- Phone (`src/phone.js`, Q / D-pad up): map, cars, homes, bank, messages, contacts, taxi rides, food orders, neighbourhood feed, camera.
- Zoomable map (`src/mapview.js`) with street names and houses.

# 1.1.0 notes

- Realistic heads and hands (CC0), a detailed sports car and wheels (CC BY 4.0), see `ASSET_REGISTER.md`. Rebuild with `scripts/models/build.py`.
- Controllers (`src/pad.js`): Xbox, PlayStation and generic pads, with a button setup wizard. Mouse look, full screen (G), installable as an app.
- Quality levels low / mid / high / ultra. Laptops start at ultra, tablets at high; a speed check steps down when needed.
- Omani wording, player-name filter (`src/names.js`), footprints no longer overlap streets or neighbours.

# MUSCAT LIFE — OMAN EDITION · 1.0.0

## 1.49.0
- `src/pumpman.js`: the station attendant with hose and company colours. Neighbours get into parked cars and drive off (`neighbours` in `src/main.js`).

## 1.48.0
- `src/board.js`: walking to the driver's door, opening it (the body is clipped into a hinged door in `src/custom.js`), sitting down, ignition; and the way out.
- `src/signals.js`: turn signals and hazards; traffic uses them too. `src/guide.js`: rings, arrows, light columns, pointers, chevrons on the road.
- `src/cardeal.js`: instalments and resale. Pump prices of December 2026.

## 1.47.0
- 28 petrol stations at the places of the open map (`src/stations.js`, `src/stationart.js`): islands, pumps, price signs; tank, quarter / half / full, repair while filling.
- `src/doors.js`: mat, arrows, lamps and floating name at every door that can be used; a gateway for the player's home.
- `src/gigs.js`: endless side missions from seeds (22 kinds). `src/finish.js`: 14 paint finishes, 7 two-colour modes, lamps.
- 16 off-roaders (212 vehicles for sale).

## 1.0.0
- **Living city (`src/city.js`)**: lamps, palms, trees and barriers break and fall by speed, walls crack; each costs a public-property fine, paid at once or kept as a debt in the bank app (10% more after three days, then the police look for you). A road crew closes the spot with cones and repairs it. People who are hit get an ambulance. Accidents, house fires, police stops and lamp repairs happen around the player. A dead car needs a flatbed to the garage or a dearer repair on the spot.
- **Own look**: clothes, headwear, hair and beard are bought and chosen apart; hair and beard grow; food, training, sleep and washing change the body, face and way of walking. Meals show energy and calories and can be carried in the phone.
- **Vehicles (`src/carbody.js`)**: 2- and 4-door off-roaders, pickups, tuned versions and service vehicles, all unbranded designs of the game; they dent where they are hit, float on springs and can be tuned.
- **Real city, 9 km x 10 km**: South and North Al Mawaleh, South and North Al Hail, Al Khoud, Al Mouj and the Al Sahwa junction from OpenStreetMap: about 28,000 buildings, 1,226 km of streets, 22 real flyover carriageways, the coast. `python3 scripts/build-map.py a.osm b.osm && node scripts/tidy-map.mjs` regenerates `src/mawaleh.js`. The city streams in 128 m cells. Burj Al Sahwa, its park, Al Hail beach, the marina and City Centre stand on their real positions but are drawn by the game from descriptions. The edge of the map is closed by visible barriers. Some landmarks (fort, drilling site, college, hotel and others) are fictional and stand only on empty ground.
- Cells of the city are built around the player a few milliseconds per frame and released behind them.
- Careers: study at the college, then engineer, drilling engineer, doctor, pilot, lecturer or manager, each with five ranks.
- **Accounts (optional)**: name + password over Firebase's free plan, progress continues on any device. `admin.html` lists players and edits money, cars, shops, diplomas, hours and more.

### Switching accounts on
1. Create a free Firebase project (Spark plan, no card). Enable Authentication > Email/Password, and create Firestore.
2. Add yourself in Authentication > Users with your e-mail and a strong password, **before** publishing.
3. Paste `firestore.rules` into Firestore > Rules, with your own User UID (Authentication > Users) in `admin()`.
4. Put the web API key and project id in `src/cloud-config.js`.

The client was tested against an in-memory stand-in for Firebase, not yet against a live project.

# 0.5.0 notes

Play free in any browser: https://naji94.github.io/Muscat-life-oman/.

## 0.5.0
- Player registration: own name, man or woman, skin tone, clothing, trait. Up to six players per device, each with a separate save.
- Sculpted faces, hands, cloth folds and rigged clothing in `people.js`; dialogue follows the player's gender (`{m|f}` and `{N}` markers in `missions.js`).
- Saves are local to the browser. Cross-device accounts would need a backend; GitHub Pages cannot store player data.

# 0.4.0 notes

## 0.4.0
- `textures.js`: generated PBR surfaces (asphalt, plaster, paving, sand, rock, foliage) and parallax window interiors.
- `mirror.js`: planar street reflections. `post.js`: ambient occlusion, sun shafts, aerial haze, bloom, grade.
- Rain cycle with wet roads, eroded mountains, clear-coat paint, shaped lamps, street lights.
- Two playable characters with separate saves (`muscat-life-v3`, `muscat-life-v3-hamad`).

# Notes for 0.3.0

Arabic, mobile-first 3D open-world game (Three.js r160, ES modules, no other runtime dependency).

## Run
`npm install` · `npm run dev` · `npm test` · `npm run build`. `index.html` also runs from any static server: an import map loads Three.js from jsDelivr.

## What changed from 0.2.0
- The game no longer waits for Overpass. A built-in district plan (`src/map.js`), **inspired by** South Al Mawaleh, replaces the runtime download. It is not a survey map.
- Fixed in the new build: the `assetRegistry` start-up error, empty desert when OSM fails, overlapping phone controls, side-stepping lane offset, shortcuts that failed on an Arabic keyboard.

## Modules
| File | Role |
|---|---|
| `map.js` | roads, junction graph, landmarks, lots, routing, drivable navigation field |
| `world.js` `buildings.js` `geo.js` | merged scenery, Omani architecture, lighting, sky, sea, collisions |
| `vehicles.js` `physics.js` | 13 original vehicles, instanced drawing, handling model |
| `people.js` | rigged characters, clothing, animation |
| `ai.js` | traffic, signals, pedestrians, patrols |
| `life.js` | health, fitness, shifts, income (pure functions) |
| `missions.js` | story, jobs, shops, food, as data |
| `audio.js` `fx.js` `post.js` | synthesised sound, particles, bloom and grade |
| `main.js` | loop, player, camera, interface, saves |

## Known limits
- Not yet tested on a physical iPhone. Automatic quality lowers resolution, effects and shadows when the frame rate drops.
- `npm run build` was not run for 0.3.0 (the npm registry was unreachable); the module graph was bundled with esbuild and `npm test` passes.
- Vehicles are original and unbranded. Real makes need licensed models: see `ASSET_REGISTER.md`.
- Saves live in the browser (`muscat-life-v3`). Settings has a save code for moving between devices. Shift times trust the device clock.

## Release policy
Do not merge into `main` before review.

---

# Notes carried over from 0.2.0 (removed in 1.45; see the branch `backup-0.2.0`)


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
