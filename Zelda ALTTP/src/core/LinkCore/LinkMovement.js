/**
 * Funcions de moviment compartides pels estats del Link (ALTTP-18).
 * Les fan servir IdleMoveState i ChargeState.
 */

/**
 * @param {Phaser.Physics.Arcade.Sprite} _link
 * @param {{x:number, y:number}} _dir - cada eix val -1, 0 o 1
 * @param {number} _speed
 */
export function applyVelocity(_link, _dir, _speed)
{
    _link.body.setVelocity(_dir.x * _speed, _dir.y * _speed);
}

/**
 * Tria l'animació de caminar segons la direcció i guarda cap on mira el Link.
 * Si no es mou, s'atura al primer frame de l'última direcció.
 */
export function playWalkAnimation(_link, _dir)
{
    if (_dir.x === 0 && _dir.y === 0)
    {
        _link.anims.stop();
        _link.setFrame(0);
        return;
    }

    _link.facing = { x: _dir.x, y: _dir.y };

    if (_dir.x !== 0)
    {
        _link.setFlipX(_dir.x < 0);
        _link.anims.play('walk_side_link', true);
    }
    // Com abans: si es mou en vertical, l'animació vertical mana
    if (_dir.y > 0)
    {
        _link.anims.play('walk_down_link', true);
    }
    else if (_dir.y < 0)
    {
        _link.anims.play('walk_up_link', true);
    }
}
