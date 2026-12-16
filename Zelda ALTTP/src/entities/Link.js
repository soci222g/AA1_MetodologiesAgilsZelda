import { LINK } from '../core/constants.js';
import { LinkInput } from '../Managers/LinkManagers/LinkInput.js';
import { StateManager } from '../Managers/LinkManagers/StateManager.js';
import { LinkHitbox } from '../core/LinkCore/LinkHitbox.js';
import { PlayerStates } from '../core/LinkCore/PlayerStates.js';
import { IdleMoveState } from '../core/LinkCore/states/IdleMoveState.js';
import { InteractState } from '../core/LinkCore/states/InteractState.js';
import { AttackState } from '../core/LinkCore/states/AttackState.js';
import { ChargeState } from '../core/LinkCore/states/ChargeState.js';
import { SpinAttackState } from '../core/LinkCore/states/SpinAttackState.js';
import { UseItemState } from '../core/LinkCore/states/UseItemState.js';
import { TakingDamageState } from '../core/LinkCore/states/TakingDamageState.js';
import { DeadState } from '../core/LinkCore/states/DeadState.js';


export class Link extends Phaser.Physics.Arcade.Sprite {
    

    /**
    * @param {Phaser.Scene} _scene   - escena en la que se instanciará
    * @param {number} _posX          - posición X del sprite
    * @param {number} _posY          - posición Y del sprite
    * @param {string} _texture       - key/spriteTag del spritesheet/atlas
    */
    constructor(_scene,_posX,_posY,_texture='link_walk_down')
    { //instanciar el objeto
        super(_scene,_posX,_posY,_texture);
        // Añadir a la escena y habilitar físicas
        this.scene.add.existing(this);
        this.scene.physics.world.enable(this);
        this.setFrame(0);

        //Estado del Link
        this.health = LINK.MAX_HEALTH;
        this.facing = { x: 0, y: 1 };   // hacia dónde mira (abajo)
        this.interactTarget = null;     // objeto/NPC con el que puede interactuar

        //Colisiones (create() no lo llama Phaser en los sprites)
        this.setColliders();

        //Hitbox de ataque (la activan los estados)
        this.hitbox = new LinkHitbox(this.scene, this);
        this.once(Phaser.GameObjects.Events.DESTROY, () => this.hitbox.destroy());

        //Máquina de estados (ALTTP-18)
        // OJO: no usar this.input, Phaser lo usa para la interactividad del GameObject
        this.linkInput = new LinkInput(this.scene);
        this.stateManager = new StateManager();
        this.registerStates();
        this.stateManager.start(PlayerStates.IDLE_MOVE);
    }

    registerStates()
    {
        const states =
        {
            [PlayerStates.IDLE_MOVE]:     IdleMoveState,
            [PlayerStates.INTERACT]:      InteractState,
            [PlayerStates.ATTACK]:        AttackState,
            [PlayerStates.CHARGE]:        ChargeState,
            [PlayerStates.SPIN_ATTACK]:   SpinAttackState,
            [PlayerStates.USE_ITEM]:      UseItemState,
            [PlayerStates.TAKING_DAMAGE]: TakingDamageState,
            [PlayerStates.DEAD]:          DeadState
        };
        Object.entries(states).forEach(([_key, _StateClass]) =>
        {
            this.stateManager.register(_key, new _StateClass(this, this.linkInput));
        });
    }

    setColliders()
    {
        if(this.scene.walls)
        {//Por si hemos instanciado al Link antes de crear la capa walls
            this.scene.physics.add.collider
            (
                this,
                this.scene.walls
            )   
        }
    }

    /** Lo usarán los objetos/NPC (por overlap) para avisar de que se puede interactuar. */
    setInteractTarget(_target)
    {
        this.interactTarget = _target;
    }

    canInteract()
    {
        return this.interactTarget !== null;
    }

    /**
    * Callback de colisión que ya registra BaseEnemy.onHeroReady.
    * @param {Phaser.GameObjects.GameObject} _enemy
    */
    hitHero(_enemy, _link)
    {
        const dir = new Phaser.Math.Vector2(this.x - _enemy.x, this.y - _enemy.y).normalize();
        this.takeDamage(1, { x: dir.x, y: dir.y });
    }

    /**
    * Pide un cambio forzado a TakingDamage. Si el estado actual no se puede
    * interrumpir (Spin, Interact, TakingDamage, Dead), no pasa nada.
    */
    takeDamage(_amount, _knockbackDir)
    {
        return this.stateManager.forceChange(PlayerStates.TAKING_DAMAGE,
            { amount: _amount, knockbackDir: _knockbackDir });
    }

    preUpdate (time,delta)
    {
        super.preUpdate(time,delta); 
        this.linkInput.update();
        this.stateManager.update(time,delta);
    }; // updatea los assets
}
