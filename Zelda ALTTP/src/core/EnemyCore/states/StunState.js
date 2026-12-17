import { ENEMY_AI, ENEMY_DEBUG_TINT } from '../../constants.js';
import { IEnemyState } from '../IEnemyState.js';

// Like TakingDamage but without losing health or knockback: the enemy just stands still.
export class StunState extends IEnemyState
{
    enter(_data)
    {
        this.elapsed = 0;
        this.duration = _data?.duration ?? ENEMY_AI.STUN_DURATION;
        this.returnKey = this.enemy.getResumeState(_data?.from);
        this.enemy.stopMoving();
        this.enemy.anims.stop();
        this.enemy.setTint(ENEMY_DEBUG_TINT.STUN);
    }

    exit()
    {
        this.enemy.clearTint();
    }

    update(_time,_delta)
    {
        this.elapsed += _delta;
        if(this.elapsed<this.duration)
        {
            return;
        }
        return this.returnKey;
    }
}
