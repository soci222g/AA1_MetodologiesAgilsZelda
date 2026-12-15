import { HUD } from '../core/constants.js';
import { EVENTS } from '../core/events.js';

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

        this.load.setPath('assets/fonts/');
        this.load.bitmapFont('HudFont','hudFont.png','hudFont.fnt');
    }

    create()
    {
        this.cameras.main.setOrigin(0).setZoom(HUD.SCALE); // positions below are original SNES pixels

        const wide = this.scale.width/HUD.SCALE;

        this.gems = 0;

        this.add.image(20,15,'frameUI')
        .setOrigin(0);

        this.keyUI = this.add.image(144,15,'keyUI')
        .setOrigin(0);

        this.add.image(wide-78,15,'lifeUI')
        .setOrigin(0);

        this.rupeesUIText = this.add.bitmapText(65,24,'HudFont','000');
        this.bombsUIText = this.add.bitmapText(97,24,'HudFont','00');
        this.arrowsUIText = this.add.bitmapText(121,24,'HudFont','00');
        this.keysUIText = this.add.bitmapText(145,24,'HudFont','0');

        this.setListeners();
    }

    setListeners()
    {
        this.game.events.on(EVENTS.GEM_COLLECTED,this.onGemCollected,this);
    }

    onGemCollected(_value)
    {
        this.gems +=_value;
        localStorage.setItem('actualScore',this.gems);
        this.updateRupeesUI();
    }

    updateRupeesUI()
    {
        this.rupeesUIText.text = ('00'+this.gems).slice(-3);
    }
}
