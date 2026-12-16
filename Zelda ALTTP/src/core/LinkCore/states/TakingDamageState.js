import { IState } from '../IState.js';
import { PlayerStates } from '../PlayerStates.js';
import { LINK, LINK_DEBUG_TINT } from '../../constants.js';
import { EVENTS } from '../../events.js';

/**
 * Rebent mal. Només s'hi entra amb un canvi forçat (Link.takeDamage).
 * No és interrompible, cosa que dona invulnerabilitat mentre dura.
 */
export class TakingDamageState extends IState
{
    constructor(_link, _input)
    {
        super(_link, _input);
        this.canBeInterrupted = false;
    }

    /** @param {{amount:number, knockbackDir:{x:number, y:number}}} _data */
    enter(_data)
    {
        this.elapsed = 0;
        const amount = _data?.amount ?? 1;
        const dir = _data?.knockbackDir ?? { x: 0, y: 0 };

        this.link.health = Math.max(0, this.link.health - amount);
        this.link.scene.game.events.emit(EVENTS.HERO_DAMAGED, this.link.health);

        this.link.anims.stop();
        this.link.body.setVelocity(dir.x * LINK.KNOCKBACK_SPEED, dir.y * LINK.KNOCKBACK_SPEED);
        this.link.setTint(LINK_DEBUG_TINT.TAKING_DAMAGE);
    }

    exit()
    {
        this.link.clearTint();
        this.link.body.setVelocity(0, 0);
    }

    update(_time, _delta)
    {
        this.elapsed += _delta;
        if (this.elapsed < LINK.DAMAGE_DURATION) return;

        return this.link.health <= 0 ? PlayerStates.DEAD : PlayerStates.IDLE_MOVE;
    }
}
