# CLAUDE.md

This file guides Claude Code (claude.ai/code) when it works with code in this repository.

## Project

This is a student project for an agile methodologies course (AA1). It is a top-down action game styled after *A Link to the Past*, built with **Phaser 3** in plain JavaScript (ES modules). The code started as a side-scrolling platformer template ("ENTI-UB's adventure"). Platformer leftovers (`Hero`, `Jumper`, `Slime`, `Door`, `Gem`, jump physics) still exist next to the new Zelda-style code (`Link`). Code comments and some identifiers are in Spanish. Keep that style when you edit nearby code.

### Team and rules

- This is a university game-development assignment, built by a **team of 4**. Other people work on the same files, so keep changes small and focused on one task, and don't refactor or reformat code outside your task.
- Work is split into tasks on the team's Jira board (project `ALTTP`): https://robotin.atlassian.net/jira/software/projects/ALTTP/boards/34/backlog. When a change is for a Jira task, mention the issue key (for example `ALTTP-12`) in commit messages.
- **The code must follow the SOLID principles.** This is a requirement of the assignment:
  - **S**ingle responsibility: each class or module does one job. For example, input reading lives in `Managers/LinkManagers/InputHandler.js` and not inside entities, and the HUD only draws UI.
  - **O**pen/closed: add behaviour by extending, not by editing base classes. For example, new enemies subclass `BaseEnemy` and override `howItpatrols()`.
  - **L**iskov substitution: subclasses must work anywhere their base class is used.
  - **I**nterface segregation: keep small, focused modules and methods. Don't make an object depend on methods it doesn't use.
  - **D**ependency inversion: objects talk through `EVENTS` on `this.game.events` and through injected values (`buildConfig({scenes})`, constants), not through hard references to other objects such as `scene.hero`.

## Running

There is no build step, no `package.json`, no bundler and no test suite. Phaser is vendored as a global script (`libs/phaser.min.js`). `index.html` loads `src/main.js` as `type="module"`.

ES modules and asset loading need HTTP, so `file://` does not work. Serve the project root with any static server and open `index.html`:

- VS Code "Live Server" extension (right-click `index.html` → Open with Live Server), or
- `npx http-server .` or `python -m http.server 8000` from the project root.

Debug the game in the browser DevTools console. Arcade physics debug drawing is on (`PHYSICS.DEBUG: true` in `src/core/constants.js`).

IntelliSense comes from `src/types/phaser.d.ts`, which `main.js` references with `/// <reference path>`. Phaser is **not** imported. Use the global `Phaser`.

## Architecture

- `src/main.js` creates `new Phaser.Game(buildConfig({ scenes: [...] }))`. Scene order matters: the first scene (`Menu`) starts automatically.
- `src/core/`
  - `config.js` has `buildConfig({scenes})`, which builds the Phaser game config from constants. Note: the key is `scene`, not `scenes`. That was a past bug.
  - `constants.js` holds all tunable values (`GAME_SIZE` 960×540, `HERO`, `ENEMY`, `LEVEL_SIZE`, `PHYSICS`, `SCALE` with zoom 2 and pixelArt). Put new magic numbers here.
  - `events.js` has the `EVENTS` table of global event names (`hero:ready`, `gem:collected`, `hero:damaged`, `hero:died`). Always use these constants and never raw strings.
- `src/scenes/`
  - `Menu.js` (key `'Menu'`) preloads **most shared assets** (spritesheets, `UIFont` bitmap font, `bg`) and creates **all animations** in `loadAnimations()`. Later scenes depend on this. Load new spritesheets and animations here, unless you add a Boot/preload scene (one is planned, commented out in `main.js`).
  - `Level1.js` (key `'Level1'`) loads the Tiled map `assets/tiled/maps/level1.json` and its tilesets, creates the layers, and sets collision on `level1_layer_walls` (stored as `this.walls`). It then reads the object layer `level1_entities` and builds entities by `entity.type` (`Jumper`, `Slime`, `Door`, `Gem`). Each object's `properties[0].value` sets health, value, or the door flag. Link spawns above the Door whose first property is false. After that, the scene emits `EVENTS.HERO_READY` with the player, launches the `'hud'` scene in parallel, and makes the camera follow Link.
  - `GameOver.js` (key `'GameOver'`) shows the score from `localStorage` (`actualScore`, `highScore`).
- `src/ui/Hud.js` (key `'hud'`, lowercase) is an overlay scene. It loads its own UI assets and listens on `this.game.events` for `HERO_DAMAGED` and `GEM_COLLECTED`. It writes `actualScore` to `localStorage`.
- `src/entities/` holds game objects. Each one extends `Phaser.Physics.Arcade.Sprite`, adds itself to the scene and enables physics in its constructor, and uses `preUpdate` for per-frame logic.
  - `Link.js` is the current player. It moves in 4 directions with the cursor keys through `ISPRESSED` and uses the animations `walk_down_link`, `walk_up_link` and `walk_side_link` (17×23 frames).
  - `Hero.js` is the legacy platformer player, with jump, `hitHero` damage logic and `GameOver` transition.
  - `enemies/BaseEnemy.js` patrols, flips on `howItpatrols()`, and plays `'run_' + texture`. `Jumper` and `Slime` subclass it and override `howItpatrols()`. The old pre-inheritance versions are left commented out under each class.
  - `Gem.js` and `Door.js` are pickups and level objects.
- `src/Managers/LinkManagers/InputHandler.js` has `ISPRESSED(input)`, which treats keyboard keys (`isDown`) and gamepad buttons (`pressed`) the same way.
- `src/components/`, `src/systems/` and `src/core/LinkCore/` are empty placeholders for planned refactors.

### Cross-object wiring pattern

Entities that need the player do not read `scene.hero` directly. They subscribe with `this.scene.game.events.once(EVENTS.HERO_READY, this.onHeroReady, this)` and add their colliders or overlaps in the handler. So any new entity that interacts with the player must be created **before** `Level1` emits `HERO_READY`. Entities that collide with walls check `this.scene.walls`, so the walls layer must exist first.

## Conventions

- Constructor params use a leading underscore: `(_scene, _posX, _posY, _texture='default')`.
- Texture keys match spritesheet keys. Animation keys follow `run_<texture>`, `<texture>_idle`, `walk_<dir>_link`.
- Tiled: the tileset names in Tiled must match the `addTilesetImage` / `load.image` keys (`tileset_walls`, `tileset_moss`). Layer names are `level1_layer_*`, and the object layer is `level1_entities`. Edit `level1.tmx` in Tiled and re-export `level1.json`.
- Scene keys are case-sensitive (`'hud'` is lowercase, the others are PascalCase).
- Arcade gravity is turned off in `config.js` (top-down game). Legacy code that calls `setAllowGravity` or jumps comes from the platformer version.

## Known gotchas

- `Link.setColliders()` is only called from `Link.create()`, which Phaser never calls on sprites. So right now Link does **not** collide with walls.
- `BaseEnemy.onHeroReady` registers `_hero.hitHero` as the collision callback, but `Link` has no `hitHero`. Enemy contact does nothing to Link.
- `HERO.MAX_LIVES` is `0`, so the first hit with `Hero` sends the player to `GameOver`.
- `Link.preUpdate` has `console.log` calls on every frame that a key is held.
- `assets/sprites/` also holds full ALTTP sprite-sheet rips (long `SNES - ...png` names). They are reference sheets and not loaded yet. Cut the frames into `assets/sprites/spritesheets/` before you use them.
