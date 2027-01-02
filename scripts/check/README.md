# Checks that play the game

They open the game in a real (headless) Chromium and play it. Needed: Python with `playwright` and `Pillow`, and `three` 0.160.0 (`npm install`, or point `THREE` at it).

| Check | What it does | What must come out |
| --- | --- | --- |
| `devices.py [devices] [levels]` | nine screen sizes by four quality levels: drives by day, at night and in rain, opens 34 screens, looks for buttons that overlap, are covered, cut off or too small | `errors []`, `findings 0` |
| `things.py ip 30` | goes to every door and to people, cars and streets, and does everything the button offers | `0` bad |
| `inside.py` | walks every corner of the house and uses everything in it | `bad: []` |
| `monkey.py <seed>` | presses things at random for a minute; the seed also picks the device | `O: []` |
| `chosen.py [WxH] [0/1 woman]` | 150 screens: chosen states show, words are clear, buttons reachable, a way out | no lines under the counts |
| `screens.py [WxH]` | opens and closes 57 screens | `ok: 57`, `bad: []` |
| `scenes.py` | starts the small street scenes, takes part in them and makes a sheet of pictures | each one ends, no errors |
| `barber.py hair\|beard\|len` | draws every cut, beard and length and looks for two that cannot be told apart | `0` |
| `home.py` | six drives home by autopilot and into the yard | `inY: true`, empty `wd` and `wy` |
| `memory.py high` | four long rounds through town on a phone | the last round is no higher than the one before |

| `seen.py <seed>` | stands at 46 places and looks from eight sides: is the player in the picture, or is a wall before the lens | at most a few of 368 |
| `grow.py h\|b <ids>` | draws a cut or a beard as it grows, from front and side | look at the sheet: longer every time, nothing over the eyes |
| `hs.py <ids> 0\|1` | draws cuts of men (0) or women (1) from three sides | look at the sheet |
| `mv.py jump,run,turn,wall` | film strips of the body in movement | look at the strip |
| `dots.py` | looks for letters whose lower dots are cut off by the box round them | nothing printed |
| `engines.mjs` | on GitHub after every push: the built game in Safari's and Firefox's engines, from the first screen into play | three notices, no warning |
| `soak.py` | ten rounds of walking and driving in far places | no errors, `nan 0`, counts that do not grow |

Device names: se, ip, ipl, max, pad, padl, tab, lap, pc. These run on a processor without a graphics card: they find faults, they do not tell the real speed or heat of a device.

`compat.py` opens the game in browsers and on chips that lack something (no wide colour formats, an old JavaScript, no picture decoder, no storage, no sound, small textures, no WebGL 2): every line but `nogl2` must show pictures and `badDraw 0` or `None`; `nogl2` must show the "update" message. `hasem.py` compares the stand-in for `:has()` with the real one: every list must be empty.
