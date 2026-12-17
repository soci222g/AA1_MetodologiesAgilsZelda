export class IEnemyAttack
{
    constructor(_range,_duration)
    {
        if(new.target===IEnemyAttack)
        {
            throw new Error('IEnemyAttack is abstract');
        }
        this.range = _range;
        this.duration = _duration;
    }

    isInRange(_distance)
    {
        return _distance<=this.range;
    }

    start(_enemy,_target)
    {
        throw new Error(`${this.constructor.name}.start() not implemented`);
    }

    stop(_enemy)
    {
    }
}
