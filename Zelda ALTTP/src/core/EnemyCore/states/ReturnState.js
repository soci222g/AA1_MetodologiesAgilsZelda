import { ENEMY_AI } from '../../constants.js';
import { IEnemyState } from '../IEnemyState.js';
import { EnemyStates } from '../EnemyStates.js';

export class ReturnState extends IEnemyState
{
    enter(_data)
    {
        this.enemy.moveTowards(this.enemy.startX,this.enemy.startY,ENEMY_AI.RETURN_SPEED);
    }

    exit()
    {
        this.enemy.stopMoving();
    }

    update(_time,_delta)
    {
        if(this.enemy.canSeeTarget() && this.enemy.isTargetInArea())
        {
            return EnemyStates.CHASE;
        }
        if(this.enemy.isAtHome())
        {
            this.enemy.setPosition(this.enemy.startX,this.enemy.startY);
            return this.enemy.getRestState();
        }
        this.enemy.moveTowards(this.enemy.startX,this.enemy.startY,ENEMY_AI.RETURN_SPEED);
    }
}
