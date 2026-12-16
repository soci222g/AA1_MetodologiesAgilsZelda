import { IState } from '../IState.js';
import { PlayerStates } from '../PlayerStates.js';
import { LINK } from '../../constants.js';
import { LINK_ACTIONS } from '../../../Managers/LinkManagers/LinkInput.js';
import { applyVelocity, playWalkAnimation } from '../LinkMovement.js';

/** Quiet o caminant. És l'estat inicial i on tornen tots els altres. */
export class IdleMoveState extends IState
{
    enter(_data)
    {
        this.link.body.setVelocity(0, 0);
    }

    exit()
    {
        this.link.body.setVelocity(0, 0);
    }

    update(_time, _delta)
    {
        if (this.input.justPressed(LINK_ACTIONS.ATTACK)) return PlayerStates.ATTACK;
        if (this.input.justPressed(LINK_ACTIONS.USE_ITEM)) return PlayerStates.USE_ITEM;
        // Només entrem a Interact si hi ha alguna cosa amb què interactuar
        if (this.input.justPressed(LINK_ACTIONS.INTERACT) && this.link.canInteract())
        {
            return PlayerStates.INTERACT;
        }

        const dir = this.input.direction();
        applyVelocity(this.link, dir, LINK.SPEED);
        playWalkAnimation(this.link, dir);
    }
}
