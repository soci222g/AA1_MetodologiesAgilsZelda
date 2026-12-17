import { ENEMY_AI } from '../../core/constants.js';
import { EVENTS } from '../../core/events.js';

import { EnemyStateManager } from '../../Managers/EnemyManagers/EnemyStateManager.js';
import { EnemyStates } from '../../core/EnemyCore/EnemyStates.js';
import { PatrolState } from '../../core/EnemyCore/states/PatrolState.js';
import { GuardState } from '../../core/EnemyCore/states/GuardState.js';
import { ReturnState } from '../../core/EnemyCore/states/ReturnState.js';
import { ChaseState } from '../../core/EnemyCore/states/ChaseState.js';
import { AttackState } from '../../core/EnemyCore/states/AttackState.js';
import { TakingDamageState } from '../../core/EnemyCore/states/TakingDamageState.js';
import { DeadState } from '../../core/EnemyCore/states/DeadState.js';

// Base for the state-machine enemies. Subclasses override the hooks, never this class.
export class Enemy extends Phaser.Physics.Arcade.Sprite
{
    constructor(_scene,_posX,_posY,_texture)
    {
        super(_scene,_posX,_posY,_texture);
        _scene.add.existing(this);
        _scene.physics.world.enable(this);

        this.body.setAllowGravity(false);

        this.setFrame(0);

        this.health = ENEMY_AI.MAX_HEALTH;
        this.startX = _posX;
        this.startY = _posY;
        this.direction = 1; // 1 right, -1 left
        this.target = null;
        this.attacks = this.createAttacks();

        this.setColliders();

        this.stateManager = new EnemyStateManager();
        this.registerStates();
        this.stateManager.start(this.getRestState());

        this.scene.game.events.once(EVENTS.HERO_READY,this.onHeroReady,this);
    }

    setColliders()
    {
        if(this.scene.walls)
        {
            this.scene.physics.add.collider
            (
                this,
                this.scene.walls
            );
        }
    }

    registerStates()
    {
        Object.entries(this.getStateClasses()).forEach(([_key,_StateClass]) =>
        {
            this.stateManager.register(_key,new _StateClass(this));
        });
    }

    onHeroReady(_hero)
    {
        this.target = _hero;
        this.scene.physics.add.collider
        (
            this,
            _hero,
            _hero.hitHero,
            null,
            _hero
        );
    }

    setHealth(_value)
    {
        this.health = _value;
    }

    takeDamage(_amount,_knockbackDir)
    {
        return this.stateManager.forceChange
        (
            EnemyStates.TAKING_DAMAGE,
            {amount:_amount, knockbackDir:_knockbackDir, from:this.stateManager.currentKey}
        );
    }

    moveTowards(_posX,_posY,_speed)
    {
        this.scene.physics.moveTo(this,_posX,_posY,_speed);
        this.flipX = _posX<this.x;
    }

    stopMoving()
    {
        this.body.setVelocity(0,0);
    }

    distanceTo(_posX,_posY)
    {
        return Phaser.Math.Distance.Between(this.x,this.y,_posX,_posY);
    }

    distanceToTarget()
    {
        return this.distanceTo(this.target.x,this.target.y);
    }

    isTargetAlive()
    {
        return this.target!==null && this.target.active && this.target.health>0;
    }

    isInArea()
    {
        return this.distanceTo(this.startX,this.startY)<=ENEMY_AI.AREA_RADIUS;
    }

    isTargetInArea()
    {
        return this.isTargetAlive()
            && Phaser.Math.Distance.Between(this.startX,this.startY,this.target.x,this.target.y)<=ENEMY_AI.AREA_RADIUS;
    }

    isAtHome()
    {
        return this.distanceTo(this.startX,this.startY)<=ENEMY_AI.HOME_TOLERANCE;
    }

    getAttackInRange()
    {
        if(!this.isTargetAlive())
        {
            return null;
        }
        const distance = this.distanceToTarget();
        return this.attacks.find((_attack) => _attack.isInRange(distance)) ?? null; // first in the list has priority
    }

    getRestState()
    {
        return EnemyStates.GUARD;
    }

    getStateClasses()
    {
        return {
            [EnemyStates.PATROL]: PatrolState,
            [EnemyStates.GUARD]: GuardState,
            [EnemyStates.RETURN]: ReturnState,
            [EnemyStates.CHASE]: ChaseState,
            [EnemyStates.ATTACK]: AttackState,
            [EnemyStates.TAKING_DAMAGE]: TakingDamageState,
            [EnemyStates.DEAD]: DeadState
        };
    }

    createAttacks()
    {
        return [];
    }

    canSeeTarget()
    {
        return this.isTargetAlive() && this.distanceToTarget()<=ENEMY_AI.SIGHT_RANGE;
    }

    startPatrol()
    {
        this.body.setVelocityX(ENEMY_AI.PATROL_SPEED*this.direction);
    }

    howItpatrols()
    {
        return Math.abs(this.x-this.startX)>=ENEMY_AI.PATROL_DISTANCE;
    }

    patrol(_delta)
    {
        if(this.body.blocked.left || this.body.blocked.right)
        {
            this.direction *= -1;
        }else if(this.howItpatrols())
        {
            this.direction = this.x<this.startX ? 1 : -1; // always turn back towards the start
        }
        this.flipX = this.direction<0;
        this.body.setVelocityX(ENEMY_AI.PATROL_SPEED*this.direction);
    }

    meleeStrike(_target)
    {
    }

    rangedShot(_target)
    {
    }

    die()
    {
        this.scene.time.addEvent
        ({
            delay: ENEMY_AI.DEATH_DELAY,
            callback: () => this.destroy()
        });
    }

    preUpdate(time,delta)
    {
        super.preUpdate(time,delta); // keeps animations running
        this.stateManager.update(time,delta);
    }
}
