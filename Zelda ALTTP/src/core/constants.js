/**
* Constantes globales del juego.
* No dependen de Phaser ni de instancias específicas.
* Son valores inmutables que describen el "mundo" del juego.
*/

export const GAME_SIZE = 
{
    WIDTH: 960,
    HEIGHT: 540
};

export const HERO = 
{
    SPEED: 200,
    JUMP_FORCE: -450,
    MAX_LIVES: 0
};

export const ENEMY = 
{
    SPEED: 150,
    // Si luego cada tipo de enemigo necesita su propia constante:
    // JUMPER_SPEED: 150,
    // SLIME_SPEED: 120
};

export const LEVEL_SIZE = 
{
    LEVEL1_WIDTH: 1280,  // 40 * 32
    LEVEL1_HEIGHT: 800   // 25 * 32
};

export const INVENTORY =
{
    RUPEES: {KEY:'inventoryRupees', EVENT:'RUPEES_CHANGED', START:0, MAX:999},
    BOMBS: {KEY:'inventoryBombs', EVENT:'BOMBS_CHANGED', START:0, MAX:10},
    ARROWS: {KEY:'inventoryArrows', EVENT:'ARROWS_CHANGED', START:0, MAX:30},
    MAGIC: {KEY:'inventoryMagic', EVENT:'MAGIC_CHANGED', START:128, MAX:128}, // 128 is a full bar
    KEYS: {KEY:'inventoryKeys', EVENT:'KEYS_CHANGED', START:0, MAX:9}
};

export const HUD =
{
    SCALE: 3, // HUD sprites keep the original 256x224 pixels
    RUPEE_DELAY: 16 // ms per rupee while the counter rolls
};

export const HEARTS =
{
    START: 3, // Link starts the game with three heart containers
    MAX: 20,
    PER_ROW: 10,
    HALVES: 2, // health is counted in half hearts
    SIZE: 8, // heart width and gap between hearts
    HEIGHT: 7
};

export const DIALOG =
{
    WIDTH: 190,
    HEIGHT: 62,
    PADDING: 8,
    LINES: 3,
    LETTER_DELAY: 40
};

export const AUDIO =
{
    MUSIC_VOLUME: .5,
    SFX_VOLUME: 1,
    MUSIC:
    {
        MENU: 'menuMusic',
        LEVEL1: 'level1Music',
        GAME_OVER: 'gameOverMusic'
    },
    LOOPED_MUSIC: ['level1Music'], // the rest of the music plays once
    SFX:
    {
        HURT: 'hurtSfx',
        DIALOG: 'dialogSfx'
    }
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
    MODE: 'FIT',                // Phaser.Scale.FIT (responsive)
    AUTO_CENTER: 'CENTER_BOTH', // Phaser.Scale.CENTER_BOTH
    ZOOM: 2                     //Para pixelart: escala lógica x2 sin deformar
}

/**
* Link (ALTTP-18). Los tiempos van en milisegundos.
*/
export const LINK =
{
    SPEED: 200,
    CHARGE_SPEED: 100,      // se mueve más lento mientras carga el ataque
    MAX_HEALTH: 6,          // 3 hearts, counted in half hearts like the HUD
    ATTACK_DURATION: 250,
    CHARGE_TIME: 1000,      // tiempo para tener la carga completa
    SPIN_DURATION: 500,
    USE_ITEM_DURATION: 400,
    DAMAGE_DURATION: 400,
    KNOCKBACK_SPEED: 250
};

/**
* Hitboxes de ataque del Link, en píxeles.
*/
export const LINK_HITBOX =
{
    FRONT_WIDTH: 20,    // ancho de la hitbox frontal
    FRONT_DEPTH: 14,    // cuánto sobresale por delante (espada)
    ITEM_DEPTH: 24,     // cuánto sobresale por delante (magia / ítem)
    AROUND_MARGIN: 12   // margen alrededor del Link en el ataque giratorio
};

/**
* Teclas del Link (acción → tecla de Phaser).
*/
export const LINK_KEYS =
{
    ATTACK: 'K',
    USE_ITEM: 'L',
    INTERACT: 'I'
};

/**
* Colores temporales para ver el estado mientras no haya animaciones.
*/
export const LINK_DEBUG_TINT =
{
    ATTACK: 0xffff00,
    CHARGE: 0x00ffff,
    CHARGE_FULL: 0x0000ff,
    SPIN_ATTACK: 0xff00ff,
    USE_ITEM: 0x00ff00,
    TAKING_DAMAGE: 0xff0000,
    STUN: 0x8888ff,
    DEAD: 0x555555
};

export const ENEMY_AI =
{
    MAX_HEALTH: 2,
    PATROL_SPEED: 60,
    CHASE_SPEED: 90,
    RETURN_SPEED: 60,
    SIGHT_RANGE: 120,       // px
    AREA_RADIUS: 200,       // px around the start position
    PATROL_POINT_TOLERANCE: 2, // px, close enough to a patrol point
    HOME_TOLERANCE: 4,      // px, close enough to the start
    LOSE_SIGHT_TIME: 2000,  // ms without seeing Link before returning
    DAMAGE_DURATION: 300,
    STUN_DURATION: 2000,
    KNOCKBACK_SPEED: 200,
    DEATH_DELAY: 300
};

export const ENEMY_ATTACK =
{
    MELEE_RANGE: 20,
    MELEE_DURATION: 400,
    RANGED_RANGE: 100,
    RANGED_DURATION: 600
};

export const ENEMY_DEBUG_TINT =
{
    ATTACK: 0xffff00,
    TAKING_DAMAGE: 0xff0000,
    STUN: 0x8888ff,
    DEAD: 0x555555
};
