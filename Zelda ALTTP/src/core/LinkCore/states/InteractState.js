import { IState } from '../IState.js';
import { PlayerStates } from '../PlayerStates.js';
import { LINK_ACTIONS } from '../../../Managers/LinkManagers/LinkInput.js';

/**
 * Interactuant amb un objecte o NPC. No es pot rebre mal.
 * IdleMove només hi entra si link.canInteract() és true.
 * Es surt tornant a prémer la tecla d'interactuar.
 */
export class InteractState extends IState
{
    constructor(_link, _input)
    {
        super(_link, _input);
        this.canBeInterrupted = false;
    }

    enter(_data)
    {
        this.link.body.setVelocity(0, 0);
        this.link.anims.stop();
        const target = this.link.interactTarget;
        if (target && typeof target.interact === 'function')
        {
            target.interact(this.link);
        }
        // TODO: pausar el joc mentre s'interactua (tasca del diàleg / NPC)
    }

    exit()
    {
    }

    update(_time, _delta)
    {
        if (this.input.justPressed(LINK_ACTIONS.INTERACT)) return PlayerStates.IDLE_MOVE;
    }
}
