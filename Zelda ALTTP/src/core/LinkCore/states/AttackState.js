import { IState } from '../IState.js';
import { PlayerStates } from '../PlayerStates.js';
import { LINK, LINK_DEBUG_TINT } from '../../constants.js';
import { HITBOX_KINDS } from '../LinkHitbox.js';
import { LINK_ACTIONS } from '../../../Managers/LinkManagers/LinkInput.js';

/** Cop d'espasa. Si en acabar encara es manté el botó, passa a carregar. */
export class AttackState extends IState
{
    enter(_data)
    {
        this.elapsed = 0;
        this.link.body.setVelocity(0, 0);
        // TODO: canviar el tint i la durada per l'animació d'atac quan tinguem els sprites
        this.link.setTint(LINK_DEBUG_TINT.ATTACK);
        this.link.hitbox.activateFront(HITBOX_KINDS.SWORD);
    }

    exit()
    {
        this.link.clearTint();
        this.link.hitbox.deactivate();
    }

    update(_time, _delta)
    {
        this.elapsed += _delta;
        if (this.elapsed < LINK.ATTACK_DURATION) return;

        return this.input.isHeld(LINK_ACTIONS.ATTACK)
            ? PlayerStates.CHARGE
            : PlayerStates.IDLE_MOVE;
    }
}
