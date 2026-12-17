import { ENEMY_AI } from '../../constants.js';
import { IEnemyState } from '../IEnemyState.js';
import { EnemyStates } from '../EnemyStates.js';

// Behaviour after spotting the player. Each enemy overrides behave() with its own reaction.
export class ChaseState extends IEnemyState
{
    enter(_data)
    {
        this.timeWithoutSight = 0;
    }

    exit()
    {
        this.enemy.stopMoving();
    }

    update(_time,_delta)
    {
        if(!this.enemy.isInArea() || !this.enemy.isTargetAlive())
        {
            return EnemyStates.RETURN;
        }

        if(this.enemy.canSeeTarget())
        {
            this.timeWithoutSight = 0;
        }else
        {
            this.timeWithoutSight += _delta;
            if(this.timeWithoutSight>=ENEMY_AI.LOSE_SIGHT_TIME)
            {
                return EnemyStates.RETURN;
            }
        }

        if(this.enemy.getAttackInRange())
        {
            return EnemyStates.ATTACK;
        }

        this.behave(_time,_delta);
    }

    behave(_time,_delta)
    {
        this.enemy.moveTowards(this.enemy.target.x,this.enemy.target.y,ENEMY_AI.CHASE_SPEED);
    }
}
