# phaser-rewind-patrol

**Rewind Patrol**: a roguelike vertical arcade shooter. Neon City, 1986: Vega grabs a prototype time drive and gets thrown across time. Fight through each timeline, fill a backpack with gear between levels, beat the bosses, and get home.

Two versions live here, no build step for either:

- **The new game** (main address): plain HTML and canvas 2D. Its page is `index.html`, everything else is in `next/`. See "The new game" below.
- **The classic game** (`/classic/`): the Phaser 3 original, with the daily patrol, seeds, endless mode and bonus chases the new one doesn't have yet, and its own leaderboards. Its page is `classic/index.html`, its code is `js/` and `assets/`. The sections about runs, sprites, layout and `tools/playtest.js` describe this one.

Google sign-in for both returns to the main address, which passes the classic game's on to `/classic/` (`rewind-signin` in localStorage says who asked).

- **Play:** https://craigsubnarine.github.io/phaser-rewind-patrol/ (classic: https://craigsubnarine.github.io/phaser-rewind-patrol/classic/)
- **Repo:** https://github.com/CraigSubnarine/phaser-rewind-patrol
- **Run locally:** the `gamedev` preview server at http://localhost:8765/phaser-rewind-patrol/ (opening `index.html` directly also works until you add your own sprites: browsers won't load images from `file://`)
- **Controls:** phone: drag anywhere (Vega walks towards your finger's movement, so your finger never covers him). Computer: Vega follows the mouse, or use arrow keys / WASD. He fires automatically. Active item: tap the item button (bottom right) or press Space / E when it glows. Pause with the top-right button or Esc / P.

## How a run works (classic)

- **11 timelines, 5 per run:** seven in the past (Rome 44 BC, England 1250, the Caribbean 1715, the Wild West 1881, Feudal Japan 1600, Scandinavia 900 (Vikings) and the Stone Age) and four in the future (Chrome City 2049, the Wasteland 2150, Mars Colony 2300 and the Star Empire 3000 AD). The run's seed picks 5 of them, in a random order, for **waves 1-50** (10 waves each), each on a scrolling top-down road themed to its period. A "time jump" plays between timelines. Enemies and bosses get tougher with how far along you are, whichever timelines you got: soldier health rises by a quarter every level (5 waves), from 1x at wave 1 to 3.25x by wave 50, and each boss has more health than the last.
- **Levels:** each timeline is two levels of **5 waves played back to back**: a card at the start of the level (timeline, year, level, waves), then just a quick "WAVE n" call between waves, no stopping. The 5th wave is the boss:
  - Level 1 ends with a mid-boss (Arena Champion, Siege Engine, Kraken, Gatling Wagon, Oni, Berserker, Woolly Mammoth, Spider Tank, Scrap Crawler, Dust Wyrm, Battle Cruiser): coffee (full heal) and coins.
  - Level 2 ends with the timeline's boss (Iron Centurion, Sir Grimhelm, Captain Blackpowder, Colonel Rattler, Iron Shogun, Frost Giant, King Lizard, OMNI the rogue mainframe, King Scrap, the Drill Walker, Warlord Zarnax): one of the 5 time-drive parts.
  - Other waves: formations that fly in and sway, and snaking lines, drawn as rows of letters in `STAGES`. Level 1 brings in one new soldier type per wave; level 2 mixes them all, busier towards the boss.
- **Soldiers:** every army has 4 types (`ROLES`), each with its own sprite and health (the run's toughness times a multiplier, so some take far more hits than others):
  - **Charger** (×0.5 health): never shoots; shakes for a moment, then runs down at Vega.
  - **Sharpshooter** (×1): flashes red, then fires a fast shot aimed straight at Vega.
  - **Grunt** (×1.5): lobs shots roughly Vega's way.
  - **Heavy** (×4, bigger): fires a spread of 3, worth 3× the points, always drops a coin.
  - Soldiers that take more than one hit show a health bar once hit. Rome: archer, gladiator, praetorian. England: longbowman, pikeman, mace knight. Caribbean: musketeer, swashbuckler, powder-keg brute. West: rifleman, bandito, bruiser. Japan: yumi archer, ashigaru, samurai. Scandinavia: spear thrower, raider, huscarl. Stone Age: slinger, sabre-tooth, club brute. Chrome City: patrol droid (grunt), sniper drone, street punk, riot mech. Wasteland: road raider, scav rifleman, mutant hound, scrap juggernaut. Mars: mining bot, surveyor drone, rock crawler, hauler mech. Star Empire: space trooper, marksman, jet trooper, battle droid.
- **Bosses:** big animated sprites (two idle frames and a hurt pose) that fight in **phases**: a mid-boss changes at half health, a timeline boss at 2/3 and 1/3, each time with a taunt, a hurt pose and a new set of attacks (`phases` in `ERAS`). Attacks (`Play.bossAttack`): fan, aimed burst, ring, spiral, wall with a gap, rain from the top, mortars lobbed at a marked spot that burst into stones, a sweeping gun, lane slams (columns flash red first), a charge down at Vega, and summoning soldiers from their army. Examples: the Kraken submerges and slams tentacles down lanes; the Siege Engine lobs boulders; Captain Blackpowder fires broadside walls and barrels; the Iron Shogun blinks around in a shuriken spiral; the King Lizard charges and sweeps its tail; OMNI glitches around the screen firing laser lanes; the Dust Wyrm burrows and bursts out of the ground.
- **Bonus levels:** a mini-boss level sometimes (`BONUS_CHANCE`, 50%, seeded) leads into a 45-second side-view **bonus chase** on the timeline's ride (chariot, horse, rowboat or longboat, raptor, hoverbike, dune buggy, Mars rover, starfighter): riders ahead look back to shoot at you, and you shoot ahead. The timeline boss's level never has one. Riders keep coming, weave and try to ram you; rocks, barrels, cacti, icebergs, traffic barriers, tire piles or asteroids come at you from ahead and soak up shots. Every rider you take down pays $0.50 at the end (`BONUS_PAY`, so $1 for every two; riders also drop coins like any enemy), and a hit costs $1, never HP, so a bonus chase can't end your run.
- **After wave 50:** with all 5 parts, choose **Return to 1986** (the ending) or **Go endless**: the run keeps going with a new seeded timeline every 10 waves (never the same twice in a row), tougher each time; bosses drop coffee and coins instead of parts.
- **Health:** 3 HP on Normal (5 on Easy). Donuts heal 1. When HP runs out, the run is over.
- **Coins and the shop:** 1 enemy in 5 drops a coin (`COIN_CHANCE`); clearing waves, bosses and bonus levels pays out too. After every level (twice per timeline) you visit that timeline's market: 4 cards (up to 2 pieces of that timeline's gear, the rest general gear), plus Reroll and Coffee (+1 HP). Each tier of an item costs 50% more than the last.
- **Backpack** (`SHAPES`, `BACKPACK` and `pack()` in `js/data.js`): every upgrade is a shaped piece (1x1 ammo and sights, 1x2 triggers and companions, 2x1 barrels and boots, 1x3 long weapons like the Longbow, 2x2 armour and heavy weapons, L-shaped thrown weapons) that has to fit in your backpack, a grid that starts 4x3 and gains a row after each timeline's boss (up to 4x8). So you can't carry everything.
  - Buying a new item puts it in a free spot (turned if that helps); if it only fits after rearranging, its card says so and buying it repacks the backpack; if it can't fit at all, the card says "No room". In the shop you arrange the backpack yourself: drag a piece to move it (a cyan outline shows where it lands, red if it won't fit), tap one to pick it, then **Turn** it or **Sell** it for half of what it cost.
  - Buying something you already have merges it into the next tier (I, II, III): stronger, no extra room. Everything carries over from timeline to timeline. At most two companions (they walk on your left and right); the active item rides on its button, not in the backpack.
  - The shop and pause menu show the backpack, each piece with its pixel icon and tier; tap a piece to read what it does.
- **Upgrades** (`UPGRADES` in `js/data.js`, 55 in all): general gear (fire rate, damage, multi-shot, max HP, speed, coin magnet, crits, a backup partner) and timeline gear only sold in its own timeline:
  - Rome: piercing, a recharging shield, full-HP damage. England: longbow, armor, boss damage. Caribbean: cannon, ricochet, more coins.
  - Wild West: Six-Shooter fans, Dynamite (kills explode), Deadeye crits. Feudal Japan: Shuriken Ring (orbiting stars), Bushido (last-HP damage), Ninja Step. Scandinavia: Throwing Axes, Berserker Rage (faster when hurt), Hearth Fire (heal per stage). Stone Age: Fire (burning), Bone Boomerang, Mammoth Hide.
  - Chrome City: Smart Rounds (homing shots), Drone Buddy (a drone that shoots the nearest enemy), Cyber Arm. Wasteland: Scrap Armor, Molotov (a burning blast every 3 s), Scavenger (twice the coin drops). Mars: Plasma Drill (a piercing bolt), O2 Tank (heal after every wave), Jetpack. Star Empire: Blaster Rifle, Deflector (shield), Photon Torpedo (homing, explodes).
- **Active items:** charge up as you defeat enemies, then fire with the item button. One at a time (buying another replaces it, selling it back for half). Air Support (clear the screen), VCR Remote (skip the stage), Police Siren (freeze enemies), and one per timeline: Testudo, Trebuchet Call, Broadside, Stampede, Petal Storm, Thunder Hammer, Meteor Shower, EMP Blast (damage and freeze), Nitro (triple fire rate and double speed for 5 s), Orbital Strike (a beam on every enemy), Black Hole (pulls enemies together, then collapses).
- **Combos** (`COMBOS`, 29): owning both halves unlocks a bonus, e.g. Pilum + Longbow = Volley Fire, Dynamite + Ship's Cannon = Chain Reaction, Throwing Axes + Shuriken Ring = Returning Axes, Bushido + Berserker Rage = Last Stand, Molotov + Fire = Firebomb, Photon Torpedo + Smart Rounds = Torpedo Bay. Replace one half and the combo goes too. Since each run visits a different 5 timelines, which combos are even possible changes from run to run. Shop cards say which combo an item starts or completes.
- **Seeds:** every run has a seed (shown on the story screen, pause menu and end screen; you can type your own). The same seed gives the same 5 timelines, the same endless timelines and the same shop offers. The pause menu shows the run's route.
- The story shows before your first run only; after that Play starts at once, and **Story & seed** on the menu opens it again (to type a seed).
- Menu, story screen, settings (difficulty, sound, graphics), pause, game over and win screens. Best score kept per difficulty.
- **Saved runs:** a run is saved each time you leave the market; **Continue patrol** on the main menu picks it up at the next wave, on the same seed and difficulty. One slot, on this device only. Dying or finishing ends it. Quitting from pause takes a second tap and posts the score so far.
- **3D view (the default; Settings: Graphics switches between 3D and 2D, straight away):** the same game seen from a chase camera behind Vega, the road running off into the distance, with every character, shot and pickup drawn as its own pixel sprite standing in the 3D world (Craig's pick over 3D models). The camera frames the play area exactly: enemies come in at the top edge, Vega walks right down to the bottom. The camera moves with Vega from side to side, so he and his companions are never cut off at the road's edges (with a mouse, the pointer's place across the screen sets where on the road he goes). Phaser still runs everything; `js/view3d.js` (three.js 0.149 from a CDN) draws its objects in 3D every frame, with the HUD, banners and taunts as text on top. Bonus chases are still 2D.

## Replay and competition (Arcade standard)

- **Score:** yes; best kept per difficulty on this device.
- **Roguelike runs:** yes. Seeded route (5 of 11 timelines), seeded shop and bonus levels, upgrades, combos and active items bought between levels, endless mode.
- **Leaderboards:** yes (2026-11-16), through optional Google sign-in on the Arcade's shared backend (`js/arcade.js`). There's a board per difficulty (`easy`, `normal`, `hard`) and one per day for the **Daily patrol** (`daily-<UTC date>`): today's seed (`DAY261116`) for everyone, always on Normal. Signed in, a run posts its score (with its seed) and the end screen shows your rank. The main menu shows your player name (Change name / Sign out), and your best per difficulty is kept in a cloud save. Guests play as before, and their bests post the first time they sign in.
- **Co-op / versus:** not yet.

## The new game (`index.html` and `next/`)

A new version in plain HTML and canvas 2D, no Phaser and no three.js. **All 11 timelines are rebuilt.** A run visits 5 of them.

- `next/js/worlds/`: one file per timeline. `world.js` explains what each one brings (road, roadside scenery, army, two bosses, shots, light, market, tune) and holds the shared drawing helpers. To add a timeline, copy the shape of `england.js`, load it in `index.html`, and draw its gear in `icons.js`.
- `tools/playtest-next.js worlds` plays ten waves of every timeline and checks every boss attack, picture and piece of gear. `next/js/gadgets.js` holds the gear that works by itself and the special items; `tools/playtest-next.js gear` measures what each does to a boss. `tools/playtest-next.js scenery` checks that roadside pieces never flicker or jump as they scroll by.
- Play is seen from **straight above, at one scale**, so what you see is what gets hit: `HIT` in `people.js` holds the circles (Vega's is the ring drawn on the head; an enemy shot hurts at its ringed tip). The title screen keeps the road running up to the city.
- `pen.js` the shading (`slab` for flat, hard-edged planes; keep tubes and soft shine off people), `people.js` and `bosses.js` the characters from above, `top.js` the scenery from above, which leans outwards as it gets taller, `rome.js` the road and the title screen's city, `view.js` all drawing, `game.js` the rules, `icons.js`, `sound.js` (with Rome's music), `ui.js`. Rules data still comes from `js/data.js`.
- The road is 600 units wide on a phone held upright and up to 1,120 on wide screens (`half` in `view.js`, `setHalf` in `game.js`). The same soldiers come, more spread out, and Vega walks a little faster.
- The backpack keeps things where you put them (`packed`, `placed`, `turnPiece` in `game.js`; dragging, buying by dragging and turning on the card in `ui.js`). It starts at 12 tiles and ends at 20 (a row after the 2nd and 4th timelines), and **each tier of a piece takes one more tile** (`TIER_SHAPES` in `balance.js`), growing where it lies if it can. Gear carried from another timeline can be upgraded in any market (`rollOffers`).
- `balance.js` retunes the gear (and drops Smart Rounds, the homing shots: too strong) and adds caps and a **power limit** that grows every level (`powerLimit`); past it, more damage gear does nothing, and the market says so. `node tools/balance.js` hunts for the strongest build at each level and fails if a boss could fall in under 5 s.
- `node tools/playtest-next.js [rules|long|screens]`: bot runs, whole runs, and six screen sizes. Run the three parts side by side.
- `account.js`: the feedback flag, Google sign-in and leaderboards (one per difficulty), through the shared `js/arcade.js`. In the database this game is `rewind-patrol`, apart from the classic `phaser-rewind-patrol`. Reports get the wave, timeline and screen size added. supabase-js is kept in `next/js/vendor`.
- A run is saved on the device at every wave and every change in the market (`saveRun` and `continueRun` in `ui.js`), and cleared when it ends.
- `node tools/playtest-account.js`: the flag, saved runs, sign-in and leaderboards on four screens, against a stand-in for the database.
- Not in it yet: bonus chases, seeds, daily patrol, endless mode.

## Your own sprites

Any built-in sprite can be swapped for your own PNG: put it in `assets/sprites/` with the sprite's name and run `node tools/sprites.js list`. `assets/templates/` has every current sprite at its exact size to draw over, and `assets/templates/SPRITES.md` says what each one is. Full guide: [`assets/README.md`](assets/README.md).

## Code layout

- `classic/index.html`: the page, menus (HTML/CSS) and script tags.
- `js/data.js`: constants, timelines, stage table, difficulty, upgrades, combos, and the pure `computeStats` / `priceOf` helpers.
- `js/art.js`: pixel-art grids, Vega's walk frames, and the road tiles.
- `js/ui.js`: settings, sound, menus, the shop screen, the item button, input.
- `js/arcade.js`: Google sign-in, leaderboards and cloud saves through the Arcade's shared Supabase backend. The same file goes in every game (see `GameDev/CLAUDE.md`).
- `js/view3d.js`: the 3D view (three.js 0.149 from a CDN): Phaser's objects drawn from a chase camera, its text as HTML.
- `js/game.js`: the Phaser scene (stage flow, shooting, enemies, bosses, items). `preload()` loads your own sprites; `create()` generates the rest.
- `assets/`: your own sprites (`sprites/`) and the templates to draw them from (`templates/`).
- `tools/`: `playtest.js`, `sprites.js` (register / export sprites) and `server.js` (the local web server both use).

## Playtest

`node tools/playtest.js` plays the game headlessly on a phone and a desktop screen: menus, pause, seeds (same route and shop), stage cards, the shop (buy, reroll, heal, combos), every active item, the later and future timelines' gear and combos, every boss's phases and attacks, every timeline's road, army and bonus ride, all 50 stages of a seeded route through at least two future timelines (every vehicle stage, all 10 bosses, every timeline change), the stage-50 choice both ways (endless to stage 61, and home), and game over. It saves screenshots to `playtest-output/` (git-ignored) and fails on any page error. It needs the `playwright-core` package; on this PC it's in the npx cache:

```powershell
$env:NODE_PATH = "$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node tools/playtest.js
```

## Adding things

- **An upgrade:** add an entry to `UPGRADES` (give it `era` to make it timeline gear, `active` to make it an active item and handle its `effect` in `useActive()`), and maybe a `COMBOS` entry pairing it with something from another timeline.
- **A timeline:** add an entry to `ERAS` (name, year, road, colors, `army` (a sprite per soldier type) and shot sprite, mid-boss and boss with their `phases` and `taunts`, part name, vehicle, rider colors, sky, obstacle), draw its art in `js/art.js`, its road in `makeRoads` and its side-view scenery in `makeSides`, and give it some timeline gear. It joins the pool the seed picks from automatically.

## Lessons

- `this.textures.generate()` turns text grids into pixel-art textures: no image files or editor needed.
- Walk cycle: one top-down body drawing plus a helper that paints the shoes in three positions, played as a 4-frame loop while the road scrolls under Vega.
- Side-view riders are built from parts: one rider grid (recolored per timeline, mirrored to look backwards) composed onto a two-frame vehicle (legs or wheel spokes alternate). One `compose` helper, no hand-drawn combinations.
- Roads are a `tileSprite` whose `tilePositionY` slides every frame; each road is drawn once with Graphics into a 256px tile that repeats seamlessly (seeded random so it looks the same every time).
- Restarting the Phaser scene for a new game wipes every enemy, timer and tween from the last run in one go.
- Upgrades as data: stats are recomputed from scratch (`computeStats`) whenever something is bought, so stacking and combos can't drift out of sync.
- A seeded `RandomDataGenerator` only for the shop keeps runs reproducible without making enemy behaviour deterministic.
- Phaser tweens run on the wall clock while physics and timers run on frame time, so a test that steps frames manually has to feed tweens the same frame time.
- Testing in the Claude browser pane stalls when the pane is hidden (the page pauses itself, as it should). The headless playtest doesn't have that problem.
