/**
 * Tabla centralizada de nombres de eventos del juego.
 * Evita "strings mágicos" repartidos por el código.
 */

export const EVENTS =
{
    /**
    * Se emite cuando el héroe está creado y listo para usarse en la escena.
    * payload: (hero: Hero)
    *
    * Ejemplo de emisión:
    *   this.game.events.emit(EVENTS.HERO_READY, this.hero);
    */
    HERO_READY: 'hero:ready',
    RUPEES_CHANGED: 'rupees:changed', // payload: (amount)
    BOMBS_CHANGED: 'bombs:changed',   // payload: (amount)
    ARROWS_CHANGED: 'arrows:changed', // payload: (amount)
    MAGIC_CHANGED: 'magic:changed',   // payload: (amount)
    KEYS_CHANGED: 'keys:changed',     // payload: (amount)
    DIALOG_OPENED: 'dialog:opened',   // payload: (text)
    DIALOG_CLOSED: 'dialog:closed',   // no payload
    MUSIC_PLAY: 'music:play',         // payload: (key)
    MUSIC_STOP: 'music:stop',         // no payload
    SFX_PLAY: 'sfx:play',             // payload: (key)
    HERO_DAMAGED: 'hero:damaged',     // payload: (health) in half hearts
    HERO_HEALED: 'hero:healed',       // payload: (health) in half hearts
    ENEMY_DAMAGED: 'enemy:damaged',   // payload: (enemy)
    ENEMY_DIED: 'enemy:died',         // payload: (enemy)
    HERO_MAX_HEALTH_CHANGED: 'hero:maxHealthChanged', // payload: (maxHealth) in half hearts
    /**
    * Se emite cuando el héroe muere.
    * payload: (hero: Hero)
    */
    HERO_DIED: 'hero:died'
};