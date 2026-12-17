import { IEnemyState } from '../IEnemyState.js';
import { EnemyStates } from '../EnemyStates.js';

export class PatrolState extends IEnemyState
{
    enter(_data)
    {
        this.enemy.startPatrol();
    }

    exit()
    {
        this.enemy.stopMoving();
    }

    update(_time,_delta)
    {
        if(this.enemy.canSeeTarget())
        {
            return EnemyStates.CHASE;
        }
        this.enemy.patrol(_delta);
    }
}
