import { IEnemyState } from '../IEnemyState.js';
import { EnemyStates } from '../EnemyStates.js';

export class GuardState extends IEnemyState
{
    enter(_data)
    {
        this.enemy.stopMoving();
    }

    exit()
    {
    }

    update(_time,_delta)
    {
        if(this.enemy.canSeeTarget())
        {
            return EnemyStates.CHASE;
        }
    }
}
