import { LINK_HITBOX } from '../constants.js';

/**
 * Tipus de hitbox del Link. Qui rebi el cop pot mirar hitbox.kind per saber què l'ha tocat.
 */
export const HITBOX_KINDS = Object.freeze(
{
    SWORD: 'sword',     // atac i càrrega
    SPIN:  'spin',      // atac giratori
    ITEM:  'item'       // màgia / ítem
});

const MODES = Object.freeze({ OFF: 'off', FRONT: 'front', AROUND: 'around' });

/**
 * Hitbox d'atac del Link (ALTTP-18).
 * És una Zone invisible amb cos de física. Els estats només diuen quan s'activa
 * i de quin tipus és; aquesta classe s'encarrega de posar-la al lloc a cada frame.
 * Amb PHYSICS.DEBUG activat, es veu el requadre del cos.
 */
export class LinkHitbox
{
    /**
    * @param {Phaser.Scene} _scene
    * @param {Phaser.Physics.Arcade.Sprite} _link
    */
    constructor(_scene, _link)
    {
        this.link = _link;
        this.zone = _scene.add.zone(_link.x, _link.y, 1, 1);
        _scene.physics.add.existing(this.zone);
        this.zone.body.setAllowGravity(false);
        this.zone.body.moves = false;   // la posició la posem nosaltres
        this.zone.hitbox = this;        // per saber el tipus des d'un callback d'overlap

        this.mode = MODES.OFF;
        this.kind = null;
        this.depth = 0;
        this.deactivate();

        // Es recol·loca després del pas de física, així no va un frame endarrere
        this.scene = _scene;
        this.scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this.update, this);
    }

    /** Activa una hitbox davant del Link, cap on mira. */
    activateFront(_kind, _depth = LINK_HITBOX.FRONT_DEPTH)
    {
        this.mode = MODES.FRONT;
        this.kind = _kind;
        this.depth = _depth;
        this.setEnabled(true);
        this.update();
    }

    /** Activa una hitbox que envolta tot el Link. */
    activateAround(_kind)
    {
        this.mode = MODES.AROUND;
        this.kind = _kind;
        this.setEnabled(true);
        this.update();
    }

    deactivate()
    {
        this.mode = MODES.OFF;
        this.kind = null;
        this.setEnabled(false);
    }

    /**
    * Activa o desactiva el cos. Arcade dibuixa el debug dels cossos encara que estiguin
    * desactivats, així que també amaguem el requadre per no confondre.
    */
    setEnabled(_value)
    {
        this.zone.body.enable = _value;
        this.zone.body.debugShowBody = _value;
    }

    isActive()
    {
        return this.mode !== MODES.OFF;
    }

    /** Es crida a cada frame (POST_UPDATE de l'escena) perquè la hitbox segueixi el Link. */
    update()
    {
        if (this.mode === MODES.FRONT) this.placeFront();
        else if (this.mode === MODES.AROUND) this.placeAround();
    }

    placeFront()
    {
        const body = this.link.body;
        const facing = this.link.facing;
        const cx = body.center.x;
        const cy = body.center.y;

        // Si mira en diagonal, mana el vertical (com l'animació)
        if (facing.y !== 0)
        {
            const w = LINK_HITBOX.FRONT_WIDTH;
            const h = this.depth;
            this.setRect(cx, cy + facing.y * (body.halfHeight + h / 2), w, h);
        }
        else
        {
            const w = this.depth;
            const h = LINK_HITBOX.FRONT_WIDTH;
            this.setRect(cx + facing.x * (body.halfWidth + w / 2), cy, w, h);
        }
    }

    placeAround()
    {
        const body = this.link.body;
        const size = Math.max(body.width, body.height) + LINK_HITBOX.AROUND_MARGIN * 2;
        this.setRect(body.center.x, body.center.y, size, size);
    }

    setRect(_x, _y, _w, _h)
    {
        this.zone.setSize(_w, _h);
        this.zone.body.setSize(_w, _h);
        this.zone.setPosition(_x, _y);
        this.zone.body.reset(_x, _y);
    }

    destroy()
    {
        this.scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this.update, this);
        this.zone.destroy();
    }
}
