/**
 * Classe base de tots els estats del Link (ALTTP-18).
 * JavaScript no té classes abstractes: si una subclasse no sobreescriu
 * enter(), exit() o update(), es llança un error per detectar-ho de seguida.
 */
export class IState
{
    /**
    * @param {import('../../entities/Link.js').Link} _link - el Link que controla aquest estat
    * @param {import('../../Managers/LinkManagers/LinkInput.js').LinkInput} _input - l'input del Link
    */
    constructor(_link, _input)
    {
        if (new.target === IState)
        {
            throw new Error('IState és abstracta: no es pot instanciar directament');
        }
        this.link = _link;
        this.input = _input;
        // Si és false, un canvi forçat (per exemple, rebre mal) no pot sortir d'aquest estat
        this.canBeInterrupted = true;
    }

    /**
    * Es crida en entrar a l'estat.
    * @param {object} [_data] - dades opcionals del canvi (per exemple, la direcció del knockback)
    */
    enter(_data)
    {
        throw new Error(`${this.constructor.name}.enter() no implementat`);
    }

    /** Es crida en sortir de l'estat. */
    exit()
    {
        throw new Error(`${this.constructor.name}.exit() no implementat`);
    }

    /**
    * Es crida a cada frame mentre l'estat està actiu.
    * @returns {string|undefined} una clau de PlayerStates per canviar d'estat, o res per quedar-s'hi
    */
    update(_time, _delta)
    {
        throw new Error(`${this.constructor.name}.update() no implementat`);
    }
}
