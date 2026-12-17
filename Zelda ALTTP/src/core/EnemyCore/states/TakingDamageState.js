import { ENEMY_AI, ENEMY_DEBUG_TINT } from '../../constants.js';
import { EVENTS } from '../../events.js';
import { IEnemyState } from '../IEnemyState.js';
import { EnemyStates } from '../EnemyStates.js';

export class TakingDamageState extends IEnemyState
{
    constructor(_enemy)
    {
        super(_enemy);
        this.canBeInterrupted = false; // invulnerable while knocked back
    }

    enter(_data)
    {
        this.elapsed = 0;
        this.returnKey = this.getReturnKey(_data?.from);
        const amount = _data?.amount ?? 1;
        const dir = _data?.knockbackDir ?? {x:0, y:0};

        this.enemy.health = Math.max(0,this.enemy.health-amount);
        this.enemy.scene.game.events.emit(EVENTS.ENEMY_DAMAGED,this.enemy);

        this.enemy.body.setVelocity(dir.x*ENEMY_AI.KNOCKBACK_SPEED,dir.y*ENEMY_AI.KNOCKBACK_SPEED);
        this.enemy.setTint(ENEMY_DEBUG_TINT.TAKING_DAMAGE);
    }

    exit()
    {
        this.enemy.clearTint();
        this.enemy.stopMoving();
    }

    update(_time,_delta)
    {
        this.elapsed += _delta;
        if(this.elapsed<ENEMY_AI.DAMAGE_DURATION)
        {
            return;
        }
        return this.enemy.health<=0 ? EnemyStates.DEAD : this.returnKey;
    }

    getReturnKey(_from)
    {
        if(!_from)
        {
            return this.enemy.getRestState();
        }
        return _from===EnemyStates.ATTACK ? EnemyStates.CHASE : _from;
    }
}
