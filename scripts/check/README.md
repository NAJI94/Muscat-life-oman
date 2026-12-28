# Checks that play the game

They open the game in a real (headless) Chromium and play it. Needed: Python with `playwright` and `Pillow`, and `three` 0.160.0 (`npm install`, or point `THREE` at it).

| Check | What it does | What must come out |
| --- | --- | --- |
| `devices.py [devices] [levels]` | nine screen sizes by four quality levels: drives by day, at night and in rain, opens 34 screens, looks for buttons that overlap, are covered, cut off or too small | `errors []`, `findings 0` |
| `things.py ip 30` | goes to every door and to people, cars and streets, and does everything the button offers | `0` bad |
| `inside.py` | walks every corner of the house and uses everything in it | `bad: []` |
| `monkey.py <seed>` | presses things at random for a minute; the seed also picks the device | `O: []` |
| `screens.py [WxH]` | opens and closes 57 screens | `ok: 57`, `bad: []` |
| `scenes.py` | starts the small street scenes, takes part in them and makes a sheet of pictures | each one ends, no errors |
| `barber.py hair\|beard\|len` | draws every cut, beard and length and looks for two that cannot be told apart | `0` |
| `home.py` | six drives home by autopilot and into the yard | `inY: true`, empty `wd` and `wy` |
| `memory.py high` | four long rounds through town on a phone | the last round is no higher than the one before |

Device names: se, ip, ipl, max, pad, padl, tab, lap, pc. These run on a processor without a graphics card: they find faults, they do not tell the real speed or heat of a device.

`compat.py` opens the game in browsers and on chips that lack something (no wide colour formats, an old JavaScript, no picture decoder, no storage, no sound, small textures, no WebGL 2): every line but `nogl2` must show pictures and `badDraw 0` or `None`; `nogl2` must show the "update" message. `hasem.py` compares the stand-in for `:has()` with the real one: every list must be empty.
