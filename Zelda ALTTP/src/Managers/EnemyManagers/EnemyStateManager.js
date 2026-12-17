export class EnemyStateManager
{
    constructor()
    {
        this.states = {};
        this.current = null;
        this.currentKey = null;
        this.pending = null;
    }

    register(_key,_state)
    {
        this.states[_key] = _state;
    }

    start(_key,_data)
    {
        this.applyChange(_key,_data);
    }

    forceChange(_key,_data)
    {
        if(!this.current || !this.current.canBeInterrupted)
        {
            return false;
        }
        this.pending = {key:_key, data:_data};
        return true;
    }

    update(_time,_delta)
    {
        if(!this.current)
        {
            return;
        }

        const next = this.current.update(_time,_delta);
        if(next && !this.pending)
        {// A forced change wins over the state's own request
            this.pending = {key:next, data:undefined};
        }

        if(this.pending)
        {
            const {key, data} = this.pending;
            this.pending = null;
            this.applyChange(key,data);
        }
    }

    applyChange(_key,_data)
    {
        const state = this.states[_key];
        if(!state)
        {
            throw new Error(`Enemy state not registered: ${_key}`);
        }
        if(this.current)
        {
            this.current.exit();
        }
        this.current = state;
        this.currentKey = _key;
        this.current.enter(_data);
    }
}
