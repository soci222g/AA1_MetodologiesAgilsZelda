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
import { StunState } from '../../core/EnemyCore/states/StunState.js';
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
        this.patrolPoints = this.createPatrolPoints();
        this.patrolIndex = 0;
        this.patrolStep = 1; // 1 forwards, -1 backwards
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

    setPatrolPoints(_points)
    {
        this.patrolPoints = _points;
        this.patrolIndex = 0;
        this.patrolStep = 1;
    }

    takeDamage(_amount,_knockbackDir)
    {
        return this.stateManager.forceChange
        (
            EnemyStates.TAKING_DAMAGE,
            {amount:_amount, knockbackDir:_knockbackDir, from:this.getInterruptedState()}
        );
    }

    stun(_duration=ENEMY_AI.STUN_DURATION)
    {
        return this.stateManager.forceChange
        (
            EnemyStates.STUN,
            {duration:_duration, from:this.getInterruptedState()}
        );
    }

    getInterruptedState()
    {// A stunned enemy resumes what it was doing before the stun
        return this.stateManager.current?.returnKey ?? this.stateManager.currentKey;
    }

    getResumeState(_from)
    {
        if(!_from)
        {
            return this.getRestState();
        }
        return _from===EnemyStates.ATTACK ? EnemyStates.CHASE : _from;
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
            [EnemyStates.STUN]: StunState,
            [EnemyStates.DEAD]: DeadState
        };
    }

    createAttacks()
    {
        return [];
    }

    createPatrolPoints()
    {
        return [];
    }

    canSeeTarget()
    {
        return this.isTargetAlive() && this.distanceToTarget()<=ENEMY_AI.SIGHT_RANGE;
    }

    startPatrol()
    {
        this.patrol(0);
    }

    patrol(_delta)
    {
        if(this.patrolPoints.length===0)
        {// No points: stays still like a guard
            this.stopMoving();
            return;
        }

        const point = this.patrolPoints[this.patrolIndex];
        if(this.distanceTo(point.x,point.y)<=ENEMY_AI.PATROL_POINT_TOLERANCE)
        {
            this.setPosition(point.x,point.y);
            this.nextPatrolPoint();
            return;
        }
        this.moveTowards(point.x,point.y,ENEMY_AI.PATROL_SPEED);
    }

    nextPatrolPoint()
    {
        if(this.patrolPoints.length<2)
        {
            this.stopMoving();
            return;
        }
        const next = this.patrolIndex+this.patrolStep;
        if(next<0 || next>=this.patrolPoints.length)
        {// At either end, walk the route backwards: 1,2,3,2,1...
            this.patrolStep *= -1;
        }
        this.patrolIndex += this.patrolStep;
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
