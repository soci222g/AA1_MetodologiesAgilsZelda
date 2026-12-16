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
    MAX_HEALTH: 6,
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
    DEAD: 0x555555
};
