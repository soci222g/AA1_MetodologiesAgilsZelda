/**
 * ManagerState del Link (ALTTP-18).
 * Guarda el registre clau → estat, sap quin estat està actiu i fa els canvis.
 * Els canvis s'apliquen sempre al final de update(), mai a mig update d'un estat.
 */
export class StateManager
{
    constructor()
    {
        this.states = {};
        this.current = null;
        this.currentKey = null;
        this.pending = null;
    }

    /**
    * @param {string} _key - clau de PlayerStates
    * @param {import('../../core/LinkCore/IState.js').IState} _state
    */
    register(_key, _state)
    {
        this.states[_key] = _state;
    }

    /** Entra al primer estat. */
    start(_key, _data)
    {
        this.applyChange(_key, _data);
    }

    /**
    * Canvi forçat des de fora (per exemple, rebre mal).
    * Només s'accepta si l'estat actual és interrompible.
    * @returns {boolean} true si el canvi s'aplicarà al final d'aquest update
    */
    forceChange(_key, _data)
    {
        if (!this.current || !this.current.canBeInterrupted) return false;
        this.pending = { key: _key, data: _data };
        return true;
    }

    update(_time, _delta)
    {
        if (!this.current) return;

        const next = this.current.update(_time, _delta);
        // Un canvi forçat té prioritat sobre el que demani l'estat
        if (next && !this.pending)
        {
            this.pending = { key: next, data: undefined };
        }

        if (this.pending)
        {
            const { key, data } = this.pending;
            this.pending = null;
            this.applyChange(key, data);
        }
    }

    applyChange(_key, _data)
    {
        const state = this.states[_key];
        if (!state)
        {
            throw new Error(`Estat no registrat: ${_key}`);
        }
        if (this.current) this.current.exit();
        this.current = state;
        this.currentKey = _key;
        this.current.enter(_data);
    }
}
