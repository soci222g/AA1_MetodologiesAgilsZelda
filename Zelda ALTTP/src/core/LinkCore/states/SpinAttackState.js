import { IState } from '../IState.js';
import { PlayerStates } from '../PlayerStates.js';
import { LINK, LINK_DEBUG_TINT } from '../../constants.js';
import { HITBOX_KINDS } from '../LinkHitbox.js';

/** Atac giratori. No es pot rebre mal: empeny els enemics. */
export class SpinAttackState extends IState
{
    constructor(_link, _input)
    {
        super(_link, _input);
        this.canBeInterrupted = false;
    }

    enter(_data)
    {
        this.elapsed = 0;
        this.link.body.setVelocity(0, 0);
        // TODO: animació de spin i empènyer els enemics que toquin la hitbox
        this.link.setTint(LINK_DEBUG_TINT.SPIN_ATTACK);
        this.link.hitbox.activateAround(HITBOX_KINDS.SPIN);
    }

    exit()
    {
        this.link.clearTint();
        this.link.hitbox.deactivate();
    }

    update(_time, _delta)
    {
        this.elapsed += _delta;
        if (this.elapsed >= LINK.SPIN_DURATION) return PlayerStates.IDLE_MOVE;
    }
}
