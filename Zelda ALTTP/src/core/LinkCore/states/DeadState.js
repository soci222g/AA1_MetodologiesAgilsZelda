import { IState } from '../IState.js';
import { LINK_DEBUG_TINT } from '../../constants.js';
import { EVENTS } from '../../events.js';

/** Estat final. Atura el Link i avisa amb HERO_DIED; la Level1 decideix què fer. */
export class DeadState extends IState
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
        this.link.setTint(LINK_DEBUG_TINT.DEAD);
        this.link.scene.game.events.emit(EVENTS.HERO_DIED, this.link);
    }

    exit()
    {
    }

    update(_time, _delta)
    {
        // Estat final: no en sortim mai
    }
}
