import { DIALOG, HEARTS, HUD, INVENTORY } from '../core/constants.js';
import { EVENTS } from '../core/events.js';
import { Inventory } from '../core/Inventory.js';

import { DialogBox } from './DialogBox.js';

export class Hud extends Phaser.Scene
{
    constructor()
    {
        super({key:'Hud'});
    }

    preload()
    {
        this.load.setPath('assets/sprites/ui');
        this.load.image('frameUI','frameUI.png');
        this.load.image('keyUI','keyUI.png');
        this.load.image('lifeUI','lifeUI.png');
        this.load.image('dialogUI','dialogUI.png');
        this.load.spritesheet('heartUI','heartUI.png',
        {frameWidth:HEARTS.SIZE,frameHeight:HEARTS.HEIGHT});

        this.load.setPath('assets/fonts/');
        this.load.bitmapFont('HudFont','hudFont.png','hudFont.fnt');
        this.load.bitmapFont('DialogFont','dialogFont.png','dialogFont.fnt');
    }

    create()
    {
        this.cameras.main.setOrigin(0).setZoom(HUD.SCALE); // positions below are original SNES pixels

        const wide = this.scale.width/HUD.SCALE;
        const high = this.scale.height/HUD.SCALE;

        this.add.image(20,15,'frameUI')
        .setOrigin(0);

        this.keyUI = this.add.image(144,15,'keyUI')
        .setOrigin(0);

        this.add.image(wide-78,15,'lifeUI')
        .setOrigin(0);

        this.maxHealth = HEARTS.START*HEARTS.HALVES;
        this.health = this.maxHealth;
        this.heartsUI = [];
        for(let i=0;i<HEARTS.MAX;i++)
        {
            this.heartsUI.push
            (
                this.add.sprite
                (
                    wide-96+(i%HEARTS.PER_ROW)*HEARTS.SIZE,
                    24+Math.floor(i/HEARTS.PER_ROW)*HEARTS.SIZE,
                    'heartUI'
                )
                .setOrigin(0)
            );
        }

        const inventory = new Inventory(this);

        this.rupees = inventory.getAmount(INVENTORY.RUPEES);
        this.shownRupees = this.rupees;
        this.bombs = inventory.getAmount(INVENTORY.BOMBS);
        this.arrows = inventory.getAmount(INVENTORY.ARROWS);
        this.keys = inventory.getAmount(INVENTORY.KEYS);

        this.rupeesUIText = this.add.bitmapText(65,24,'HudFont');
        this.bombsUIText = this.add.bitmapText(97,24,'HudFont');
        this.arrowsUIText = this.add.bitmapText(121,24,'HudFont');
        this.keysUIText = this.add.bitmapText(145,24,'HudFont');

        this.updateHealthUI();
        this.updateRupeesUI();
        this.updateBombsUI();
        this.updateArrowsUI();
        this.updateKeysUI();

        this.dialogBox = new DialogBox(this,(wide-DIALOG.WIDTH)/2,high-DIALOG.HEIGHT-DIALOG.PADDING);

        this.time.addEvent
        ({
            delay:HUD.RUPEE_DELAY,
            callback:this.rollRupees,
            callbackScope:this,
            loop:true
        });

        this.setListeners();
    }

    setListeners()
    {
        this.game.events.on(EVENTS.HERO_DAMAGED,this.onHeroDamaged,this);
        this.game.events.on(EVENTS.HERO_HEALED,this.onHeroHealed,this);
        this.game.events.on(EVENTS.HERO_MAX_HEALTH_CHANGED,this.onHeroMaxHealthChanged,this);
        this.game.events.on(EVENTS.RUPEES_CHANGED,this.onRupeesChanged,this);
        this.game.events.on(EVENTS.BOMBS_CHANGED,this.onBombsChanged,this);
        this.game.events.on(EVENTS.ARROWS_CHANGED,this.onArrowsChanged,this);
        this.game.events.on(EVENTS.KEYS_CHANGED,this.onKeysChanged,this);

        this.events.once(Phaser.Scenes.Events.SHUTDOWN,this.removeListeners,this); // game.events outlives the scene
    }

    removeListeners()
    {
        this.game.events.off(EVENTS.HERO_DAMAGED,this.onHeroDamaged,this);
        this.game.events.off(EVENTS.HERO_HEALED,this.onHeroHealed,this);
        this.game.events.off(EVENTS.HERO_MAX_HEALTH_CHANGED,this.onHeroMaxHealthChanged,this);
        this.game.events.off(EVENTS.RUPEES_CHANGED,this.onRupeesChanged,this);
        this.game.events.off(EVENTS.BOMBS_CHANGED,this.onBombsChanged,this);
        this.game.events.off(EVENTS.ARROWS_CHANGED,this.onArrowsChanged,this);
        this.game.events.off(EVENTS.KEYS_CHANGED,this.onKeysChanged,this);
    }

    onHeroDamaged(_health)
    {
        this.health = Phaser.Math.Clamp(_health,0,this.maxHealth);
        this.updateHealthUI();
    }

    onHeroHealed(_health)
    {
        this.health = Phaser.Math.Clamp(_health,0,this.maxHealth);
        this.updateHealthUI();
    }

    onHeroMaxHealthChanged(_maxHealth)
    {
        this.maxHealth = Phaser.Math.Clamp(_maxHealth,HEARTS.HALVES,HEARTS.MAX*HEARTS.HALVES);
        this.health = Math.min(this.health,this.maxHealth);
        this.updateHealthUI();
    }

    updateHealthUI()
    {
        this.heartsUI.forEach(function(heart,index)
        {
            heart.setVisible(index*HEARTS.HALVES<this.maxHealth);
            heart.setFrame(Phaser.Math.Clamp(this.health-index*HEARTS.HALVES,0,HEARTS.HALVES)); // 0 empty, 1 half, 2 full
        },this);
    }

    onRupeesChanged(_amount)
    {
        this.rupees = _amount;
    }

    rollRupees()
    {
        if(this.shownRupees!=this.rupees)
        {
            this.shownRupees +=Math.sign(this.rupees-this.shownRupees);
            this.updateRupeesUI();
        }
    }

    updateRupeesUI()
    {
        this.rupeesUIText.text = ('00'+this.shownRupees).slice(-3);
    }

    onBombsChanged(_amount)
    {
        this.bombs = _amount;
        this.updateBombsUI();
    }

    updateBombsUI()
    {
        this.bombsUIText.text = ('0'+this.bombs).slice(-2);
    }

    onArrowsChanged(_amount)
    {
        this.arrows = _amount;
        this.updateArrowsUI();
    }

    updateArrowsUI()
    {
        this.arrowsUIText.text = ('0'+this.arrows).slice(-2);
    }

    onKeysChanged(_amount)
    {
        this.keys = _amount;
        this.updateKeysUI();
    }

    updateKeysUI()
    {
        this.keysUIText.text = String(this.keys);
    }
}
