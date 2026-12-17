export class IEnemyState
{
    constructor(_enemy)
    {
        if(new.target===IEnemyState)
        {
            throw new Error('IEnemyState is abstract');
        }
        this.enemy = _enemy;
        this.canBeInterrupted = true; // false blocks forced changes such as taking damage
    }

    enter(_data)
    {
        throw new Error(`${this.constructor.name}.enter() not implemented`);
    }

    exit()
    {
        throw new Error(`${this.constructor.name}.exit() not implemented`);
    }

    update(_time,_delta)
    {
        throw new Error(`${this.constructor.name}.update() not implemented`); // returns an EnemyStates key to change state
    }
}
