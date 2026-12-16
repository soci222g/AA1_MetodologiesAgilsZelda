# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Guía de estilo Phaser: cómo programa el profesor

Documento de referencia para que cualquier LLM (Opus 5.5 u otro) genere código Phaser **idéntico en estructura, estilo y decisiones técnicas** al proyecto base del profesor (`platformer`). El proyecto Zelda ALTTP hereda esta arquitectura.

Instrucción para el LLM: sigue este documento al pie de la letra. Si hay varias formas de hacer algo en Phaser, usa **solo** la que se indica aquí. Si algo no está cubierto, extiende el patrón más parecido que sí lo esté; no introduzcas sistemas nuevos (Groups, registry, atlas, plugins, TypeScript, bundlers) sin que se pida.

---

## Cómo ejecutar

- No hay `package.json`, build, linter ni tests. El juego se ejecuta abriendo `index.html` desde un **servidor HTTP estático** con raíz en esta carpeta (`Zelda ALTTP/`), por ejemplo Live Server de VS Code o `python -m http.server`. Con `file://` no funciona (ES Modules y carga de assets).
- La verificación es manual en el navegador: consola de DevTools para errores y `PHYSICS.DEBUG: true` para ver los bodies.
- El repositorio git está en la carpeta padre (`AA1_MetodologiesAgilsZelda/`); este proyecto es la subcarpeta `Zelda ALTTP/`.

## Estado actual del código

- El código jugable sigue siendo el `platformer` del profesor (`Hero`, `Jumper`, `Slime`, `Door`, `Gem`, gravedad 1000, `level1` con tilesets `tileset_walls`/`tileset_moss`). La sección 16 describe el **objetivo** Zelda, todavía no implementado: al migrar una pieza, sigue la sección 16.
- Varios archivos heredados (`Level1.js`, `Hero.js`, `main.js`, `events.js`, `constants.js`) aún contienen comentarios en español, JSDoc y código comentado del profesor. No es el estilo a imitar (sección 13); límpialos solo en el código que toques por la tarea.
- `index.html` aún tiene el título `PLATFORMER`.

## Patrones ya implementados que extienden la guía

- **Inventario** (`src/core/Inventory.js`): cada objeto del inventario se describe en `INVENTORY` de `constants.js` como `{KEY, EVENT, START, MAX}`. `KEY` es la clave de `localStorage` y `EVENT` es el **nombre de la clave** de `EVENTS` (no su valor): `setAmount` hace `EVENTS[_item.EVENT]`. Para añadir un objeto: entrada en `INVENTORY` + evento `XXX_CHANGED` en `EVENTS` + `onXxxChanged`/`updateXxxUI` en `Hud`. Las escenas crean `new Inventory(this)` y llaman a `addItem`/`spendItem`; nadie escribe en `localStorage` directamente.
- **Limpieza de listeners**: `game.events` sobrevive a las escenas, así que todo lo que se suscribe con `on` se desuscribe con `off` en un método `removeListeners()`. En escenas se engancha con `this.events.once(Phaser.Scenes.Events.SHUTDOWN,this.removeListeners,this)`; en game objects con `this.once(Phaser.GameObjects.Events.DESTROY,this.removeListeners,this)`. Las suscripciones `once` de setup no lo necesitan.
- **HUD en píxeles SNES**: `Hud` hace `this.cameras.main.setOrigin(0).setZoom(HUD.SCALE)`, por lo que todas sus coordenadas están en píxeles del original (256x224) y el ancho/alto útil es `this.scale.width/HUD.SCALE`. Usa sus propias fuentes bitmap `'HudFont'` y `'DialogFont'` (no `'UIFont'`). El contador de rupias avanza de una en una con un `time.addEvent` en bucle (`rollRupees`).
- **Diálogos** (`src/ui/DialogBox.js`): `Container` que vive dentro de `Hud`. Se abre emitiendo `EVENTS.DIALOG_OPENED` con el texto; pagina por `DIALOG.LINES`, escribe letra a letra y avanza con espacio (`JustDown`). Al cerrarse emite `EVENTS.DIALOG_CLOSED`.
- **Audio** (`src/audio/AudioManager.js`): escena con `active:true` que arranca con el juego y no se para nunca, así la música sobrevive a los cambios de escena. Los audios se cargan en `Menu.preload` desde `assets/audio/music` y `assets/audio/sfx` (key = nombre del archivo, sufijo `Music`/`Sfx`) y sus keys van en `AUDIO` de `constants.js`. Cada escena pide su música en `create` con `this.game.events.emit(EVENTS.MUSIC_PLAY,AUDIO.MUSIC.XXX)`; un efecto suelto con `EVENTS.SFX_PLAY`. Los sonidos ligados a un evento de juego existente (daño, diálogo) los dispara el propio `AudioManager` escuchando ese evento, sin que la entidad sepa de audio.

---

## 0. Reglas no negociables

1. **Phaser 4.2.1** cargado como script global (`libs/phaser.min.js`). Nunca `import Phaser from 'phaser'`. `Phaser` es una variable global.
2. **JavaScript con ES Modules nativos**, sin bundler. Imports relativos **siempre con extensión `.js`**.
3. **Una clase por archivo**, `export class Nombre` (export nombrado, nunca `export default`). Nombre del archivo = nombre de la clase.
4. **Llaves estilo Allman** (la llave `{` en su propia línea) en clases, métodos, `if`, `else`, `switch`, funciones.
5. **Indentación de 4 espacios**. Punto y coma al final de cada sentencia.
6. **Nada de números ni strings mágicos**: valores de juego en `core/constants.js`, nombres de eventos en `core/events.js`.
7. **La lógica de cada entidad vive en su clase** (`preUpdate`), no en el `update()` de la escena.
8. **Las entidades no tocan la UI directamente**: emiten eventos por `game.events` y el HUD escucha.
9. **Comentarios**: ver sección 13. En inglés, mínimos, simples. Sin JSDoc, sin resúmenes, sin emojis, sin código comentado.

---

## 1. Estructura de carpetas

```
project/
├── index.html
├── libs/
│   └── phaser.min.js
├── assets/
│   ├── fonts/                  pixelFont.png + pixelFont.fnt (bitmap font)
│   ├── sprites/
│   │   ├── backgrounds/        imágenes de fondo (tileSprite)
│   │   ├── spritesheets/       un spritesheet por entidad
│   │   └── ui/                 imágenes sueltas del HUD
│   └── tiled/
│       ├── maps/               levelN.tmx (fuente) + levelN.json (exportado)
│       └── tilesets/           tileset_xxx.png
└── src/
    ├── main.js                 crea Phaser.Game y registra escenas
    ├── types/phaser.d.ts       intellisense
    ├── core/
    │   ├── config.js           buildConfig({scenes})
    │   ├── constants.js        objetos de constantes en MAYÚSCULAS
    │   └── events.js           tabla EVENTS
    ├── scenes/                 Menu.js, Level1.js, GameOver.js...
    ├── entities/               Hero.js, Door.js, Gem.js...
    │   └── enemies/            BaseEnemy.js + subclases
    └── ui/
        └── Hud.js              escena de UI lanzada en paralelo
```

Reglas:
- Escenas de juego en `src/scenes/`. La escena de HUD es una escena, pero va en `src/ui/`.
- Toda entidad con comportamiento es una clase en `src/entities/`. Familias (enemigos, NPCs, items) en subcarpeta con una clase base.

---

## 2. Arranque: `index.html`, `main.js`, `core/`

### index.html

```html
<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8" />
        <title>ZELDA ALTTP</title>
        <script src="libs/phaser.min.js"></script>
        <script type=module src="src/main.js"></script>
        <style>
            body
            {
                background-color: darkslategrey;
                margin: 0px;
                overflow: hidden;
            }
        </style>
    </head>
    <body></body>
</html>
```

### src/main.js

Solo importa la config y las escenas, y crea el juego. El orden del array es el orden de registro; la primera escena es la que arranca.

```js
/// <reference path="./types/phaser.d.ts" />

import { buildConfig } from './core/config.js';
import { Menu } from './scenes/Menu.js';
import { Level1 } from './scenes/Level1.js';
import { GameOver } from './scenes/GameOver.js';
import { Hud } from './ui/Hud.js';

const game = new Phaser.Game(
    buildConfig({
        scenes:[
            Menu,
            Level1,
            Hud,
            GameOver
        ]
    })
);
```

### src/core/config.js

Función `buildConfig` que recibe las escenas por parámetro y lee todo lo demás de `constants.js`. La clave es `scene` (singular).

```js
import { GAME_SIZE, PHYSICS, RENDER, SCALE } from "./constants.js";

export function buildConfig ({scenes=[]} = {})
{
    return{
        type: Phaser.AUTO,
        width: GAME_SIZE.WIDTH,
        height: GAME_SIZE.HEIGHT,
        scene: scenes,
        render: {pixelArt:RENDER.PIXEL_ART},
        physics:{
            default: PHYSICS.TYPE,
            arcade:{
                gravity: {y: PHYSICS.GRAVITY},
                debug: PHYSICS.DEBUG
            }
        },
        scale:{
            mode: Phaser.Scale[SCALE.MODE],
            autoCenter: Phaser.Scale[SCALE.AUTO_CENTER],
            zoom: SCALE.ZOOM,
        }
    };
}
```

### src/core/constants.js

Un `export const` por dominio. Nombre del objeto y de sus claves en `UPPER_SNAKE_CASE`. Valores puros, sin depender de Phaser.

```js
export const GAME_SIZE =
{
    WIDTH: 960,
    HEIGHT: 540
};

export const HERO =
{
    SPEED: 200,
    JUMP_FORCE: -450,
    MAX_LIVES: 3
};

export const ENEMY =
{
    SPEED: 150
};

export const LEVEL_SIZE =
{
    LEVEL1_WIDTH: 1280,  // 40 * 32
    LEVEL1_HEIGHT: 800   // 25 * 32
};

export const PHYSICS =
{
    TYPE:'arcade',
    GRAVITY: 1000,
    DEBUG: true
};

export const RENDER =
{
    PIXEL_ART: true
};

export const SCALE =
{
    MODE: 'FIT',
    AUTO_CENTER: 'CENTER_BOTH',
    ZOOM: 2
};
```

- Los tamaños de nivel se escriben como resultado, con el cálculo `tiles * tileSize` en un comentario corto.
- Los modos de escala se guardan como string y se resuelven en config con `Phaser.Scale[...]`.
- `DEBUG: true` durante desarrollo; se pone a `false` para la entrega.

### src/core/events.js

Tabla única de nombres de eventos. Valor con formato `'entidad:accion'`.

```js
export const EVENTS =
{
    HERO_READY: 'hero:ready',         // payload: (hero)
    GEM_COLLECTED: 'gem:collected',   // payload: (value)
    HERO_DAMAGED: 'hero:damaged',     // payload: (health)
    HERO_DIED: 'hero:died'            // payload: (hero)
};
```

Cada evento lleva un comentario corto con su payload, nada más.

---

## 3. Plantilla de escena

```js
import { GAME_SIZE } from "../core/constants.js";

export class GameOver extends Phaser.Scene
{
    constructor()
    {
        super({key:'GameOver'});
    }

    preload()
    {
        this.cameras.main.setBackgroundColor('#F00');
    }

    create()
    {
        this.add.tileSprite(0,0,GAME_SIZE.WIDTH,GAME_SIZE.HEIGHT,'bg').setOrigin(0);
    }

    update()
    {
    }
}
```

Reglas:
- `super({key:'NombreClase'})`: la key de la escena es el nombre de la clase. (El profesor usa `'hud'` en minúscula para el HUD; en nuestro proyecto usamos `'Hud'` para ser consistentes.)
- Orden de métodos: `constructor` → `preload` → `create` → métodos auxiliares (`loadAnimations`, `setListeners`, comportamientos) → `update` → métodos de transición de escena.
- `preload` empieza con `this.cameras.main.setBackgroundColor('#F00')` (rojo = se ve si falta algo).
- `create` empieza pintando el fondo con `this.add.tileSprite(0,0,ancho,alto,'bg').setOrigin(0)`. En niveles el tamaño es `LEVEL_SIZE`, en pantallas fijas `GAME_SIZE`.
- Solo se escribe `update()` en la escena si la escena en sí necesita lógica por frame (ej. leer input en el menú). Nunca para mover entidades.
- Lo que crea la escena y otras clases necesitan se guarda como propiedad: `this.map`, `this.walls`, `this.hero`. Lo que no, como variable local (`const ts_walls`, `let _jumper`).

---

## 4. Carga de assets (`preload`)

Siempre `this.load.setPath(carpeta)` antes de cada bloque, y luego el nombre de archivo sin ruta.

```js
preload()
{
    this.cameras.main.setBackgroundColor('#F00');

    this.load.setPath('assets/sprites/backgrounds');
    this.load.image('bg','bg_green_tile.png');

    this.load.setPath('assets/sprites/spritesheets');
    this.load.spritesheet('hero','hero.png',
    {frameWidth:32,frameHeight:32});
    this.load.spritesheet('entry','entry.png',
    {frameWidth:32,frameHeight:40});

    this.load.setPath('assets/fonts/');
    this.load.bitmapFont('UIFont','pixelFont.png','pixelFont.fnt');
}
```

Dónde se carga cada cosa:
| Asset | Escena que lo carga |
|---|---|
| Fondos, spritesheets de personajes/enemigos/items, fuente | `Menu` (primera escena). Quedan en la caché global y sirven para todas las escenas. |
| Tilesets y mapa Tiled del nivel | La escena del nivel (`Level1`). |
| Imágenes y spritesheets del HUD + fuente | `Hud` en su propio `preload`. |

Convenciones de keys:
- Key de textura = nombre del archivo sin extensión (`'hero'`, `'slime'`, `'gem'`). Excepción permitida si el archivo tiene nombre genérico (`entry.png` → `'entry'`, `bg_green_tile.png` → `'bg'`).
- Assets de UI con sufijo `UI`: `'healthUI'`, `'gemUI'`, `'UIFont'`.
- Key de tileset = **exactamente** el nombre del tileset en Tiled (`'tileset_walls'`).
- Key del mapa = nombre del nivel (`'level1'`).
- Sprites animados siempre como **spritesheet** con `frameWidth/frameHeight`. No se usan atlas JSON ni Aseprite.
- El objeto `{frameWidth,frameHeight}` va en la línea siguiente al `spritesheet(...)`, sin indentar más.

---

## 5. Animaciones

Se crean **una sola vez**, en `Menu.create()`, dentro de un método `loadAnimations()`. Como el gestor de animaciones es global, quedan disponibles en todas las escenas. Ninguna otra escena ni entidad crea animaciones.

```js
loadAnimations()
{
    this.anims.create(
    {
        key: 'run_hero',
        frames:this.anims.generateFrameNumbers('hero',
        {start:2, end: 5}),
        frameRate: 10,
        repeat: -1
    });

    this.anims.create(
    {
        key: 'run_slime',
        frames:this.anims.generateFrameNumbers('slime',
        {start:0, end: 3}),
        frameRate: 10,
        repeat: -1
    });
}
```

Reglas:
- Siempre `generateFrameNumbers(textura,{start,end})` sobre un spritesheet.
- `frameRate: 10` y `repeat: -1` por defecto.
- Key con formato `accion_textura` (`'run_hero'`, `'run_jumper'`). Así una clase base puede reproducir la animación concatenando: `this.anims.play('run_'+_texture,true)`. El profesor también usa `textura_accion` en `'gem_idle'` (`this.anims.play(_texture+"_idle")`); para animaciones nuevas usamos `accion_textura`.
- **Estados de un solo frame no son animaciones**: idle, salto, disparo, puerta cerrada se hacen con `setFrame(n)`:

```js
this.anims.stop().setFrame(0);
```

- Reproducir en bucle desde `preUpdate` con `ignoreIfPlaying = true`:

```js
this.anims.play('run_hero',true);
```

- Dirección horizontal con `this.setFlipX(true/false)`, no con animaciones duplicadas.
- Variantes de color de una misma entidad con `this.setTint(0xD4AF37)`, no con otro spritesheet.

---

## 6. Entidades (clases de sprite)

Toda entidad extiende `Phaser.Physics.Arcade.Sprite`, aunque no use físicas. No se usa `this.physics.add.sprite(...)` ni `this.add.sprite(...)` dentro de niveles para entidades con comportamiento (en el menú sí, para sprites decorativos).

### Plantilla

```js
import { EVENTS } from '../core/events.js';
import { HERO } from '../core/constants.js';

export class Hero extends Phaser.Physics.Arcade.Sprite
{
    constructor(_scene,_posX,_posY,_texture='hero')
    {
        super(_scene,_posX,_posY,_texture);
        _scene.add.existing(this);
        _scene.physics.world.enable(this);

        this.setFrame(0);

        this.health = HERO.MAX_LIVES;
        this.startX = _posX;
        this.startY = _posY;

        this.cursors = this.scene.input.keyboard.createCursorKeys();

        this.setColliders();
    }

    setColliders()
    {
        if(this.scene.walls)
        {
            this.scene.physics.add.collider
            (
                this,
                this.scene.walls
            );
        }
    }

    preUpdate(time,delta)
    {
        super.preUpdate(time,delta);
    }
}
```

### Orden fijo dentro del constructor

1. `super(_scene,_posX,_posY,_texture);`
2. `_scene.add.existing(this);`
3. `_scene.physics.world.enable(this);` (omitir solo si la entidad es decorativa, como `Door`)
4. Configuración del body: `this.body.setAllowGravity(...)`, `this.body.setCollideWorldBounds(...)`, `setImmovable`...
5. Frame o animación inicial: `this.setFrame(0)` o `this.anims.play(...)`.
6. Estado inicial: `this.health`, `this.direction`, `this.startX/startY`, velocidad inicial.
7. Input (solo el jugador): `this.cursors = this.scene.input.keyboard.createCursorKeys();`
8. `this.setColliders();`
9. Suscripción a eventos: `this.scene.game.events.once(EVENTS.HERO_READY,this.onHeroReady,this);`

### Orden de métodos en la clase

`constructor` → `setColliders` → handlers de eventos (`onHeroReady`) → setters de configuración (`setHealth`, `setValue`) → acciones (`hitHero`, `getGem`, `openDoor`) → hooks sobreescribibles (`howItpatrols`) → `preUpdate` al final.

### Convenciones

- Parámetros con prefijo `_`: `_scene`, `_posX`, `_posY`, `_texture`, `_value`, `_hero`, `_enemy`. También variables locales temporales dentro de bucles (`let _jumper`).
- La textura es siempre el último parámetro del constructor, con valor por defecto igual a la key del spritesheet de esa entidad.
- Toda la lógica por frame en `preUpdate(time,delta)`, llamando **primero** a `super.preUpdate(time,delta)` (si no, las animaciones dejan de funcionar).
- Datos que vienen del mapa (vida, valor, etc.) se aplican tras construir, con setters: `_slime.setHealth(...)`, `_gem.setValue(...)`. El setter puede aplicar además un efecto visual (`setTint`) si el valor es especial.
- Usar `this.scene` para acceder a la escena (Phaser lo asigna en `super`). En el constructor se puede usar `_scene` o `this.scene` indistintamente.

---

## 7. Herencia: familia de enemigos

Clase base con todo el comportamiento común y un método hook que las subclases sobreescriben. Las subclases son mínimas: constructor con textura por defecto + el override.

```js
import { ENEMY } from '../../core/constants.js';
import { EVENTS } from '../../core/events.js';

export class BaseEnemy extends Phaser.Physics.Arcade.Sprite
{
    constructor(_scene,_posX,_posY,_texture)
    {
        super(_scene,_posX,_posY,_texture);
        _scene.add.existing(this);
        _scene.physics.world.enable(this);

        this.body.setAllowGravity(true);
        this.body.setCollideWorldBounds(false);

        this.anims.play('run_'+_texture,true);

        this.health = 1;
        this.direction = 1; // 1 right, -1 left
        this.body.setVelocityX(ENEMY.SPEED*this.direction);

        this.setColliders();

        this.scene.game.events.once(EVENTS.HERO_READY,this.onHeroReady,this);
    }

    onHeroReady(_hero)
    {
        this.scene.physics.add.collider
        (
            this,
            _hero,
            _hero.hitHero,
            null,
            _hero
        );
    }

    setHealth(_value)
    {
        this.health = _value;
        if(_value>1)
        {
            this.setTint(0xEEEEEE);
        }
    }

    setColliders()
    {
        if(this.scene.walls)
        {
            this.scene.physics.add.collider
            (
                this,
                this.scene.walls
            );
        }
    }

    howItpatrols()
    {
        return (this.body.blocked.left || this.body.blocked.right);
    }

    preUpdate(time,delta)
    {
        super.preUpdate(time,delta);
        if(this.howItpatrols())
        {
            this.direction *=-1;
            this.flipX = !this.flipX;
            this.body.setVelocityX(ENEMY.SPEED*this.direction);
        }
    }
}
```

```js
import { BaseEnemy } from "./BaseEnemy.js";

export class Slime extends BaseEnemy
{
    constructor(_scene,_posX,_posY,_texture='slime')
    {
        super(_scene,_posX,_posY,_texture);
    }

    howItpatrols()
    {
        return (this.body.blocked.left || !this.body.blocked.down);
    }
}
```

Reglas:
- La base no tiene textura por defecto; cada subclase la fija.
- La base decide **cuándo** se llama al hook (`preUpdate`), la subclase decide **qué** devuelve. Para nuevos comportamientos variables, crear un nuevo hook en la base con el comportamiento por defecto, y sobreescribirlo donde haga falta.
- Una subclase que no cambia nada solo tiene el constructor.

---

## 8. Colisiones y overlaps

Cada entidad registra **sus propias** colisiones. La escena no crea colliders entre entidades.

### Contra el escenario (tilemap)
Dentro de `setColliders()`, protegido por `if(this.scene.walls)`:

```js
setColliders()
{
    if(this.scene.walls)
    {
        this.scene.physics.add.collider
        (
            this,
            this.scene.walls
        );
    }
}
```

### Contra el jugador
Nunca accediendo a `this.scene.hero` desde el constructor (puede no existir aún). Se espera al evento `HERO_READY` y se registra en `onHeroReady(_hero)`:

- Cosas que se recogen → `overlap`, callback en la propia entidad, contexto `this`:

```js
onHeroReady(_hero)
{
    this.scene.physics.add.overlap
    (
        _hero,
        this,
        this.getGem,
        null,
        this
    );
}
```

- Cosas que hacen daño → `collider`, callback en el héroe (`_hero.hitHero`), contexto `_hero`. El orden de argumentos del callback es el mismo que el del collider (`hitHero(_enemy,_hero)`).

### En la capa de colisión del mapa
```js
this.walls.setCollisionByExclusion([-1]);
```
No usar `setCollisionBetween` ni `setCollisionByProperty`.

### Daño y respuesta
```js
hitHero(_enemy,_hero)
{
    if(_hero.body.touching.down && _enemy.body.touching.up)
    {
        if(--_enemy.health<=0)
        {
            _enemy.destroy();
        }
        this.body.setVelocityY(HERO.JUMP_FORCE);
    }else
    {
        if(--this.health<0)
        {
            this.scene.scene.start('GameOver');
        }
        else
        {
            this.scene.game.events.emit(EVENTS.HERO_DAMAGED,this.health);
            this.body.reset(this.startX,this.startY);
            this.scene.cameras.main.shake(500,0.05);
            this.scene.cameras.main.flash(250,255,0,0);
        }
    }
}
```

- Decremento y comprobación en la misma línea: `if(--this.health<0)`.
- Respawn con `this.body.reset(this.startX,this.startY)`.
- Feedback de golpe con la cámara principal: `shake(500,0.05)` + `flash(250,255,0,0)`.
- Eliminar con `destroy()`.

---

## 9. Comunicación entre objetos y escenas: bus de eventos global

Toda comunicación entre entidades, nivel y HUD pasa por **`game.events`** (bus global compartido por todas las escenas), con nombres de `EVENTS`.

| Acción | Código |
|---|---|
| Emitir desde una escena | `this.game.events.emit(EVENTS.HERO_READY,this.hero);` |
| Emitir desde una entidad | `this.scene.game.events.emit(EVENTS.GEM_COLLECTED,this.value ?? 1);` |
| Escuchar una sola vez (setup) | `this.scene.game.events.once(EVENTS.HERO_READY,this.onHeroReady,this);` |
| Escuchar siempre (HUD) | `this.game.events.on(EVENTS.HERO_DAMAGED,this.onHeroDamaged,this);` |

Reglas:
- Siempre pasar el contexto (`this`) como tercer argumento de `on/once`.
- Handlers con prefijo `on` + nombre del evento: `onHeroReady`, `onGemCollected`, `onHeroDamaged`.
- El payload es un valor simple (número, la instancia del héroe). No objetos montados a mano.
- No usar `this.registry`, `this.data`, `this.events` de escena ni referencias directas entre escenas (`this.scene.get(...)`) para esto.
- Datos que deben sobrevivir al cambio de escena (puntuación, récord) van a `localStorage`:

```js
localStorage.setItem('actualScore',this.gems);
this.actualScore = localStorage.getItem('actualScore');
```

### Secuencia de arranque de un nivel
1. Se crean todas las entidades (cada una se suscribe con `once` a `HERO_READY`).
2. Se crea el héroe.
3. Al terminar el bucle de entidades, la escena emite `HERO_READY` con el héroe.
4. Cada entidad registra su collider/overlap con el héroe en su `onHeroReady`.

---

## 10. Niveles desde Tiled

### Convenciones en Tiled
- Mapa: `assets/tiled/maps/levelN.tmx`, exportado a `levelN.json` (es el que se carga).
- Nombre de tileset en Tiled = nombre del png = key en Phaser (`tileset_walls`).
- Capas de tiles: `levelN_layer_<nombre>` (`level1_layer_walls`, `level1_layer_moss_up`).
- Capa de objetos: `levelN_entities`.
- Cada objeto tiene `type` = nombre de la clase (`Jumper`, `Slime`, `Door`, `Gem`), `name` = tipo + número (`Slime01`) y **una** propiedad personalizada (`health`, `value`, `opened`).
- Capas de referencia (imagen del juego original) se pueden dejar en el .tmx; no se crean en Phaser.

### Carga (en `preload` del nivel)
```js
this.load.setPath('assets/tiled/tilesets');
this.load.image('tileset_walls','tileset_walls.png');
this.load.image('tileset_moss','tileset_moss.png');

this.load.setPath('assets/tiled/maps');
this.load.tilemapTiledJSON('level1','level1.json');
```

### Construcción (en `create` del nivel)
```js
create()
{
    this.add.tileSprite(0,0,LEVEL_SIZE.LEVEL1_WIDTH,LEVEL_SIZE.LEVEL1_HEIGHT,'bg').setOrigin(0);

    this.map = this.make.tilemap({key:'level1'});

    const ts_walls = this.map.addTilesetImage('tileset_walls');
    const ts_moss = this.map.addTilesetImage('tileset_moss');

    this.walls = this.map.createLayer('level1_layer_walls',ts_walls);
    this.map.createLayer('level1_layer_moss_up',ts_moss);
    this.map.createLayer('level1_layer_moss_down',ts_moss);

    this.walls.setCollisionByExclusion([-1]);

    this.entities = this.map.getObjectLayer('level1_entities');
    this.entities.objects.forEach(function(entity)
    {
        switch(entity.type)
        {
            case 'Jumper':
                let _jumper = new Jumper(this,entity.x,entity.y).setOrigin(0.5,1);
                _jumper.setHealth(entity.properties[0].value);
            break;
            case 'Slime':
                let _slime = new Slime(this,entity.x,entity.y);
                _slime.setHealth(entity.properties[0].value);
            break;
            case 'Door':
                let _door = new Door(this,entity.x,entity.y).setOrigin(0.5,1);
                _door.openDoor();
                if(!entity.properties[0].value)
                {
                    this.hero = new Hero(this,entity.x,entity.y,'hero').setOrigin(0.5,1);
                }
            break;
            case 'Gem':
                let _gem = new Gem(this,entity.x,entity.y);
                _gem.setValue(entity.properties[0].value);
            break;
            default:
                console.log('Unknown entity');
            break;
        }
    },this);

    this.game.events.emit(EVENTS.HERO_READY,this.hero);

    this.scene.launch('Hud');

    this.cameras.main.startFollow(this.hero).setBounds(0,0,
        LEVEL_SIZE.LEVEL1_WIDTH,LEVEL_SIZE.LEVEL1_HEIGHT);
}
```

Reglas:
- Pasos siempre en este orden: fondo → `make.tilemap` → `addTilesetImage` → `createLayer` → colisión de la capa → entidades → emitir `HERO_READY` → `launch` del HUD → cámara.
- Solo la capa con colisión se guarda en propiedad (`this.walls`); las decorativas se crean sin guardar.
- `addTilesetImage` con un solo argumento (nombre en Tiled = key cargada).
- Recorrido con `forEach(function(entity){...},this)` (función clásica + `this` como segundo argumento), no arrow function.
- `switch(entity.type)` con un `case` por clase, `break;` alineado con `case`, y `default` con `console.log`.
- Propiedad del objeto con `entity.properties[0].value` (cada tipo tiene una sola propiedad).
- Origen `setOrigin(0.5,1)` para entidades que se apoyan en el suelo y se colocaron en Tiled por la base.
- El héroe nace en la puerta de entrada (la que tiene `opened = false`).
- La cámara se configura en una sola cadena: `startFollow(...)` + `setBounds(...)`.

---

## 11. Input y movimiento

- Teclado con `createCursorKeys()`, guardado en la clase que lo usa (`this.cursors` en `Hero`, `this.cursores` en `Menu`). No se usa `addKey` ni `on('keydown')`.
- Lectura en `preUpdate`/`update` con `.isDown`.
- Ratón/clic solo en UI, con `setInteractive({useHandCursor:true}).on('pointerdown',this.metodo,this)`.

```js
preUpdate(time,delta)
{
    super.preUpdate(time,delta);

    if(this.cursors.left.isDown)
    {
        this.body.setVelocityX(-HERO.SPEED);
        this.setFlipX(true);
        this.anims.play('run_hero',true);
    }else
    if(this.cursors.right.isDown)
    {
        this.body.setVelocityX(HERO.SPEED);
        this.setFlipX(false);
        this.anims.play('run_hero',true);
    }else
    {
        this.body.setVelocityX(0);
        this.anims.stop().setFrame(0);
    }

    if(this.cursors.space.isDown
       && this.body.onFloor()
       && Phaser.Input.Keyboard.DownDuration(this.cursors.space,250))
    {
        this.body.setVelocityY(HERO.JUMP_FORCE);
    }

    if(!this.body.onFloor())
    {
        this.anims.stop().setFrame(6);
    }
}
```

- Movimiento siempre por velocidad del body (`this.body.setVelocityX/Y`), nunca modificando `x/y` directamente ni con `setAcceleration`.
- Cadena de `if / else if` con el formato del profesor: `}else` en una línea e `if(...)` en la siguiente.
- Condiciones largas: una condición por línea, empezando con `&&`.
- Primero las acciones de movimiento, después las que sobrescriben el frame (aire, ataque).

---

## 12. UI: HUD, textos, tweens y temporizadores

### HUD como escena paralela
```js
import { HERO } from '../core/constants.js';
import { EVENTS } from '../core/events.js';

export class Hud extends Phaser.Scene
{
    constructor()
    {
        super({key:'Hud'});
    }

    preload()
    {
        this.load.setPath('assets/sprites/ui');
        this.load.image('gemUI','spr_gui_gem_0.png');

        this.load.setPath('assets/sprites/spritesheets');
        this.load.spritesheet('healthUI','health.png',
        {frameWidth:128,frameHeight:28});

        this.load.setPath('assets/fonts/');
        this.load.bitmapFont('UIFont','pixelFont.png','pixelFont.fnt');
    }

    create()
    {
        const wide = this.scale.width;

        this.gems = 0;
        this.currentHealth = HERO.MAX_LIVES;

        this.healthUI = this.add.sprite(10,10,'healthUI',HERO.MAX_LIVES)
        .setOrigin(0)
        .setScrollFactor(0);

        this.gemUIText = this.add.bitmapText
        (
            wide-10,12,
            'UIFont',
            'x00',
            20
        )
        .setOrigin(1,0)
        .setScrollFactor(0);

        this.setListeners();
    }

    setListeners()
    {
        this.game.events.on(EVENTS.HERO_DAMAGED,this.onHeroDamaged,this);
        this.game.events.on(EVENTS.GEM_COLLECTED,this.onGemCollected,this);
    }

    onHeroDamaged(_newHealth)
    {
        this.currentHealth = _newHealth;
        this.updateHealthUI();
    }

    updateHealthUI()
    {
        this.healthUI.setFrame(this.currentHealth);
    }

    onGemCollected(_value)
    {
        this.gems +=_value;
        localStorage.setItem('actualScore',this.gems);
        this.updateGemUI();
    }

    updateGemUI()
    {
        this.gemUIText.text = 'x'+('0'+this.gems).slice(-2);
    }
}
```

Reglas:
- El HUD guarda su propio estado (`this.gems`, `this.currentHealth`).
- Patrón doble por cada dato: `onXxx(_valor)` guarda el estado y llama a `updateXxxUI()`, que solo pinta.
- Todos los listeners en un método `setListeners()` llamado al final de `create`.
- Elementos fijos en pantalla con `.setScrollFactor(0)`.
- Barras de vida como spritesheet: un frame por cantidad de vida, `setFrame(vida)`.
- Contadores con ceros a la izquierda: `'x'+('0'+n).slice(-2)`.

### Textos
Siempre `bitmapText` con la fuente `'UIFont'`. No se usa `this.add.text`.

```js
this.titleText = this.add.bitmapText
(
    GAME_SIZE.WIDTH/2,
    80,
    'UIFont',
    "ENTI-UB's adventure\nin a far old planet",
    24
)
.setCenterAlign()
.setOrigin(.5);
```

Argumentos: `x, y, fuente, texto, tamaño`, uno por línea. Posiciones relativas a `GAME_SIZE` (o `this.scale.width` en el HUD).

### Tweens
```js
this.add.tween
({
    targets:this.buttonText,
    duration:1000,
    alpha:0,
    x:this.buttonText.x+50,
    yoyo:true,
    repeat:-1
});
```

### Temporizadores y comportamientos encadenados
Con `this.time.addEvent`, nunca `setTimeout`. Para ciclos de estados, dos métodos que se llaman uno al otro:

```js
heroBehaviour()
{
    this.hero.anims.play('run_hero',true);
    this.time.addEvent
    ({
        delay:2*1000,
        callback:this.shootHero,
        callbackScope:this,
        repeat:0
    });
}

shootHero()
{
    this.hero.setFrame(1);
    this.hero.anims.stop();
    this.time.addEvent
    ({
        delay:2*1000,
        callback:this.heroBehaviour,
        callbackScope:this,
        repeat:0
    });
}
```

- Tiempos en ms escritos como `segundos*1000`.

### Flujo de escenas
- Cambiar de escena: `this.scene.start('Level1')` (desde una entidad: `this.scene.scene.start('GameOver')`).
- Escena en paralelo (HUD): `this.scene.launch('Hud')`.
- La transición va en un método propio con nombre de verbo (`startGame()`), llamado desde `update` (tecla) y desde `pointerdown` (clic).

---

## 13. Comentarios

El código del profesor está lleno de comentarios didácticos en español y de código comentado. **No se replica.** Nuestro código lleva:

- Comentarios **solo** donde el código no se entiende por sí solo: un número que necesita explicación, un orden que importa, una peculiaridad de Phaser o de Tiled.
- **En inglés**, una línea, frase simple, al final de la línea o justo encima.
- Sin JSDoc (`/** @param ... */`), sin resúmenes de archivo, clase o método, sin separadores ni banners, sin emojis, sin TODOs decorativos.
- Sin código comentado: lo que no se usa se borra.

Bien:
```js
this.direction = 1; // 1 right, -1 left
this.walls.setCollisionByExclusion([-1]); // -1 is an empty tile
super.preUpdate(time,delta); // keeps animations running
LEVEL1_WIDTH: 1280,  // 40 * 32
```

Mal:
```js
/**
 * Creates the hero and sets up physics, input and colliders.
 * @param {Phaser.Scene} _scene
 */
// Move left
this.body.setVelocityX(-HERO.SPEED);
//this.hero.body.reset(entity.x,entity.y);
// ===== ANIMATIONS =====
```

---

## 14. Formato de código (resumen exacto)

- Llave de apertura en línea propia (Allman). Excepción: `return{` en `buildConfig` y los objetos literales en línea.
- `if(cond)`, `switch(x)`, `forEach(function(e)` sin espacio antes del paréntesis.
- `}else` pegado, y `if(...)` en la línea siguiente para encadenar.
- Llamadas con muchos argumentos o con objeto de configuración: nombre del método, y en la línea siguiente `(` o `({`; un argumento por línea; cierre `)` o `});` en su propia línea:
  ```js
  this.scene.physics.add.collider
  (
      this,
      this.scene.walls
  );
  ```
- Métodos encadenados: cada `.metodo()` en su propia línea, sin indentar más que el objeto:
  ```js
  this.healthUI = this.add.sprite(10,10,'healthUI',HERO.MAX_LIVES)
  .setOrigin(0)
  .setScrollFactor(0);
  ```
- Argumentos cortos sin espacios tras la coma: `new Slime(this,entity.x,entity.y)`, `setOrigin(0.5,1)`.
- Decimales sin cero inicial permitidos: `.setOrigin(.5)`.
- Strings con comillas simples para keys y eventos; dobles aceptadas para textos mostrados.
- Imports: primero `core/` (constants, events), línea en blanco, luego entidades/escenas.
- Nombres: clases `PascalCase`; métodos y variables `camelCase` en inglés; constantes `UPPER_SNAKE_CASE`; parámetros con `_`; locales de un solo uso dentro de `switch` con `_`.
- Métodos con nombre verbal descriptivo: `setColliders`, `loadAnimations`, `setListeners`, `openDoor`, `getGem`, `hitHero`, `updateGemUI`.

---

## 15. Lo que NO se hace (alternativas de Phaser descartadas por el profesor)

El proyecto muestra la evolución del código: estas formas se probaron y se sustituyeron. No usarlas.

| No usar | Usar en su lugar |
|---|---|
| `this.physics.add.sprite(...)` para entidades del nivel | Clase propia que extiende `Phaser.Physics.Arcade.Sprite` |
| Lógica de movimiento en `Scene.update()` | `preUpdate()` de la entidad |
| `this.input.keyboard.createCursorKeys()` en la escena para el héroe | Dentro del constructor de `Hero` |
| Crear animaciones en cada nivel | `loadAnimations()` una vez en `Menu` |
| Colocar entidades con coordenadas a mano | Capa de objetos de Tiled + `switch(entity.type)` |
| `setCollisionBetween(1,11,...)` | `setCollisionByExclusion([-1])` |
| `this.physics.add.collider(hero,walls)` en la escena | `setColliders()` en cada entidad |
| `if(this.scene.hero)` en el constructor para registrar colliders | Evento `HERO_READY` + `onHeroReady(_hero)` |
| HUD dentro de la escena del nivel | Escena `Hud` lanzada con `scene.launch` |
| Entidades modificando la UI (`this.scene.gemUIText.text = ...`) | `emit` de un evento que escucha el HUD |
| `this.add.text(...)` con fuente del sistema | `this.add.bitmapText(...)` con `'UIFont'` |
| Copiar la clase entera para un enemigo nuevo | Subclase de `BaseEnemy` que sobreescribe un hook |
| Strings sueltos para eventos | `EVENTS.XXX` |
| Números sueltos (velocidades, tamaños) | `constants.js` |
| `body.blocked.down` para saber si está en el suelo | `this.body.onFloor()` |
| `setTimeout` / `setInterval` | `this.time.addEvent` |
| Groups, `registry`, `data`, atlas, plugins | No se usan en el proyecto |

### Fallos del proyecto del profesor que no hay que copiar
- `setTint('#EEE')`: `setTint` recibe un número. Usar `0xEEEEEE`.
- Key `'hud'` en minúscula: usamos la key igual al nombre de la clase (`'Hud'`).
- `HERO.MAX_LIVES: 0` y `PHYSICS.DEBUG: true` son valores de prueba.
- `console.log` de depuración en el bucle de entidades: quitarlos al cerrar la tarea (se puede dejar el del `default`).
- Nombres de métodos en español (`iniciaJuego`): en nuestro proyecto, todos en inglés (`startGame`).

---

## 16. Aplicación a Zelda ALTTP (top-down)

Mismos patrones, con estos ajustes mínimos derivados del tipo de juego:

- `PHYSICS.GRAVITY: 0` en `constants.js` (vista cenital). Sin `onFloor()` ni salto.
- Movimiento en 4 direcciones con `setVelocityX` y `setVelocityY` desde `this.cursors` en `Link.preUpdate`, mismo formato de `if / }else / if`.
- Animaciones por dirección con la misma convención `accion_textura`, añadiendo la dirección: `'walk_down_link'`, `'walk_up_link'`, `'walk_side_link'` (izquierda/derecha con `setFlipX`). Idle por dirección con `setFrame(n)`.
- Constantes nuevas en su propio objeto: `LINK`, `ENEMY`, `ITEM`, `LEVEL_SIZE`.
- Eventos nuevos en `EVENTS` con formato `'entidad:accion'` (`LINK_READY`, `RUPEE_COLLECTED`, `LINK_DAMAGED`, `KEY_COLLECTED`...). `LINK_READY` sustituye a `HERO_READY` con el mismo papel.
- Enemigos con `BaseEnemy` + subclases (`Soldier`, `Octorok`...) sobreescribiendo hooks (`howItpatrols`, y los que hagan falta con comportamiento por defecto en la base).
- Ítems recogibles como `Gem`: overlap registrado en `onLinkReady`, `emit` al recoger y `destroy()`.
- Cada zona/mapa como escena `LevelN` con su `.json` de Tiled, capa de colisión en `this.walls` y capa de objetos `levelN_entities`.
- HUD (corazones, rupias, magia) como `Hud` escuchando eventos, con spritesheets de UI y `bitmapText`.

---

## 17. Checklist para el LLM antes de entregar código

- [ ] Clase en su propio archivo, `export class`, imports con `.js`.
- [ ] Llaves Allman, 4 espacios, `;`, formato de llamadas multilínea y cadenas como en la sección 14.
- [ ] Constructor de entidad en el orden de la sección 6; lógica en `preUpdate` con `super.preUpdate` primero.
- [ ] Ningún valor numérico de gameplay ni nombre de evento escrito a mano.
- [ ] Colisiones con el mapa en `setColliders()`; con el jugador en `onXxxReady`.
- [ ] Comunicación con UI y otras escenas solo por `game.events`.
- [ ] Animaciones nuevas añadidas a `Menu.loadAnimations()`, assets nuevos en el `preload` que corresponde.
- [ ] Entidades nuevas añadidas como `case` en el `switch` del nivel y como objeto en Tiled.
- [ ] Comentarios solo donde hacen falta, en inglés, una línea, sin JSDoc ni emojis ni código comentado.
