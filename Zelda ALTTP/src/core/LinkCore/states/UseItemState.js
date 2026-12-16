import { IState } from '../IState.js';
import { PlayerStates } from '../PlayerStates.js';
import { LINK, LINK_DEBUG_TINT, LINK_HITBOX } from '../../constants.js';
import { HITBOX_KINDS } from '../LinkHitbox.js';

/** Fent servir un ítem. Es pot rebre mal. Torna a IdleMove en acabar. */
export class UseItemState extends IState
{
    enter(_data)
    {
        this.elapsed = 0;
        this.link.body.setVelocity(0, 0);
        // TODO: fer servir l'ítem equipat i la seva animació
        this.link.setTint(LINK_DEBUG_TINT.USE_ITEM);
        this.link.hitbox.activateFront(HITBOX_KINDS.ITEM, LINK_HITBOX.ITEM_DEPTH);
    }

    exit()
    {
        this.link.clearTint();
        this.link.hitbox.deactivate();
    }

    update(_time, _delta)
    {
        this.elapsed += _delta;
        if (this.elapsed >= LINK.USE_ITEM_DURATION) return PlayerStates.IDLE_MOVE;
    }
}
