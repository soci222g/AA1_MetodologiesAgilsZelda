import { IState } from '../IState.js';
import { PlayerStates } from '../PlayerStates.js';
import { LINK, LINK_DEBUG_TINT } from '../../constants.js';
import { LINK_ACTIONS } from '../../../Managers/LinkManagers/LinkInput.js';
import { HITBOX_KINDS } from '../LinkHitbox.js';
import { applyVelocity } from '../LinkMovement.js';

/**
 * Carregant l'atac giratori. El Link es pot moure més lent i sense girar-se.
 * Si deixa anar amb la càrrega plena fa SpinAttack, si no torna a IdleMove.
 */
export class ChargeState extends IState
{
    enter(_data)
    {
        this.elapsed = 0;
        this.link.setTint(LINK_DEBUG_TINT.CHARGE);
        // L'espasa continua activa davant del Link mentre carrega
        this.link.hitbox.activateFront(HITBOX_KINDS.SWORD);
    }

    exit()
    {
        this.link.clearTint();
        this.link.hitbox.deactivate();
        this.link.body.setVelocity(0, 0);
    }

    update(_time, _delta)
    {
        this.elapsed += _delta;
        const charged = this.elapsed >= LINK.CHARGE_TIME;

        if (!this.input.isHeld(LINK_ACTIONS.ATTACK))
        {
            return charged ? PlayerStates.SPIN_ATTACK : PlayerStates.IDLE_MOVE;
        }

        if (charged) this.link.setTint(LINK_DEBUG_TINT.CHARGE_FULL);
        applyVelocity(this.link, this.input.direction(), LINK.CHARGE_SPEED);
    }
}
