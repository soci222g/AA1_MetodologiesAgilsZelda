import { ENEMY_ATTACK } from '../../constants.js';
import { IEnemyAttack } from './IEnemyAttack.js';

export class MeleeAttack extends IEnemyAttack
{
    constructor(_range=ENEMY_ATTACK.MELEE_RANGE,_duration=ENEMY_ATTACK.MELEE_DURATION)
    {
        super(_range,_duration);
    }

    start(_enemy,_target)
    {
        _enemy.meleeStrike(_target);
    }
}
