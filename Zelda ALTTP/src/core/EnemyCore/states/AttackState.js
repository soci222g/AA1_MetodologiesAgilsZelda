import { ENEMY_DEBUG_TINT } from '../../constants.js';
import { IEnemyState } from '../IEnemyState.js';
import { EnemyStates } from '../EnemyStates.js';

export class AttackState extends IEnemyState
{
    enter(_data)
    {
        this.elapsed = 0;
        this.attack = this.enemy.getAttackInRange();
        this.enemy.stopMoving();
        this.enemy.setTint(ENEMY_DEBUG_TINT.ATTACK);
        if(this.attack)
        {
            this.attack.start(this.enemy,this.enemy.target);
        }
    }

    exit()
    {
        this.enemy.clearTint();
        if(this.attack)
        {
            this.attack.stop(this.enemy);
        }
        this.attack = null;
    }

    update(_time,_delta)
    {
        this.elapsed += _delta;
        if(this.attack && this.elapsed<this.attack.duration)
        {
            return;
        }
        return EnemyStates.CHASE; // Chase decides whether to keep going or return
    }
}
