import { ENEMY_ATTACK } from '../../constants.js';
import { IEnemyAttack } from './IEnemyAttack.js';

export class RangedAttack extends IEnemyAttack
{
    constructor(_range=ENEMY_ATTACK.RANGED_RANGE,_duration=ENEMY_ATTACK.RANGED_DURATION)
    {
        super(_range,_duration);
    }

    start(_enemy,_target)
    {
        _enemy.rangedShot(_target);
    }
}
