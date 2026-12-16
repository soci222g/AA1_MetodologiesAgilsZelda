import { ISPRESSED } from './InputHandler.js';
import { LINK_KEYS } from '../../core/constants.js';

/**
 * Accions del Link. Són les claus de LINK_KEYS (constants.js).
 */
export const LINK_ACTIONS = Object.freeze(
{
    ATTACK:   'ATTACK',
    USE_ITEM: 'USE_ITEM',
    INTERACT: 'INTERACT'
});

/**
 * Input del Link (ALTTP-18). Només llegeix tecles, no mou res.
 * update() s'ha de cridar un cop per frame, abans d'actualitzar els estats,
 * perquè justPressed() i justReleased() siguin correctes.
 */
export class LinkInput
{
    /** @param {Phaser.Scene} _scene */
    constructor(_scene)
    {
        this.cursors = _scene.input.keyboard.createCursorKeys();
        this.actions = _scene.input.keyboard.addKeys(LINK_KEYS);

        this.held = {};
        this.prevHeld = {};
        Object.values(LINK_ACTIONS).forEach(_action =>
        {
            this.held[_action] = false;
            this.prevHeld[_action] = false;
        });
    }

    update()
    {
        Object.values(LINK_ACTIONS).forEach(_action =>
        {
            this.prevHeld[_action] = this.held[_action];
            this.held[_action] = ISPRESSED(this.actions[_action]);
        });
    }

    isHeld(_action)
    {
        return this.held[_action];
    }

    justPressed(_action)
    {
        return this.held[_action] && !this.prevHeld[_action];
    }

    justReleased(_action)
    {
        return !this.held[_action] && this.prevHeld[_action];
    }

    /**
    * Direcció de les fletxes. Com abans: esquerra té prioritat sobre dreta, i avall sobre amunt.
    * @returns {{x:number, y:number}} cada eix val -1, 0 o 1
    */
    direction()
    {
        let x = 0;
        let y = 0;
        if (ISPRESSED(this.cursors.left)) x = -1;
        else if (ISPRESSED(this.cursors.right)) x = 1;
        if (ISPRESSED(this.cursors.down)) y = 1;
        else if (ISPRESSED(this.cursors.up)) y = -1;
        return { x, y };
    }
}
