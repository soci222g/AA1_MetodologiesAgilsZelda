/**
 * Claus dels estats del Link (ALTTP-18).
 * Cada estat retorna una d'aquestes claus des del seu update() per demanar un canvi.
 * El StateManager fa servir la clau per trobar l'estat al seu registre.
 */
export const PlayerStates = Object.freeze(
{
    IDLE_MOVE:      'idle_move',
    INTERACT:       'interact',
    ATTACK:         'attack',
    CHARGE:         'charge',
    SPIN_ATTACK:    'spin_attack',
    USE_ITEM:       'use_item',
    TAKING_DAMAGE:  'taking_damage',
    DEAD:           'dead'
});
