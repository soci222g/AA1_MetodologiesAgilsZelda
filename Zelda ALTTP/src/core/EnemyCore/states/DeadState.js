import { ENEMY_DEBUG_TINT } from '../../constants.js';
import { EVENTS } from '../../events.js';
import { IEnemyState } from '../IEnemyState.js';

export class DeadState extends IEnemyState
{
    constructor(_enemy)
    {
        super(_enemy);
        this.canBeInterrupted = false;
    }

    enter(_data)
    {
        this.enemy.stopMoving();
        this.enemy.body.enable = false;
        this.enemy.setTint(ENEMY_DEBUG_TINT.DEAD);
        this.enemy.scene.game.events.emit(EVENTS.ENEMY_DIED,this.enemy);
        this.enemy.die();
    }

    exit()
    {
    }

    update(_time,_delta)
    {
    }
}
