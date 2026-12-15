import { DIALOG } from '../core/constants.js';
import { EVENTS } from '../core/events.js';

export class DialogBox extends Phaser.GameObjects.Container
{
    constructor(_scene,_posX,_posY,_texture='dialogUI')
    {
        super(_scene,_posX,_posY);
        _scene.add.existing(this);

        this.dialogUIText = _scene.add.bitmapText(DIALOG.PADDING,DIALOG.PADDING,'DialogFont')
        .setMaxWidth(DIALOG.WIDTH-DIALOG.PADDING*2);

        this.add([_scene.add.image(0,0,_texture).setOrigin(0),this.dialogUIText]);
        this.setVisible(false);

        this.cursors = this.scene.input.keyboard.createCursorKeys();

        this.setListeners();
    }

    setListeners()
    {
        this.scene.game.events.on(EVENTS.DIALOG_OPENED,this.onDialogOpened,this);
        this.once(Phaser.GameObjects.Events.DESTROY,this.removeListeners,this); // game.events outlives the scene
    }

    removeListeners()
    {
        this.scene.game.events.off(EVENTS.DIALOG_OPENED,this.onDialogOpened,this);
    }

    onDialogOpened(_text)
    {
        this.setPages(_text);
        this.setVisible(true);
        Phaser.Input.Keyboard.JustDown(this.cursors.space); // drops the press that opened the dialog
        this.showPage();
    }

    setPages(_text)
    {
        this.dialogUIText.text = _text;
        const lines = this.dialogUIText.getTextBounds().wrappedText.split('\n');

        this.pages = [];
        while(lines.length>0)
        {
            this.pages.push(lines.splice(0,DIALOG.LINES).join('\n'));
        }
    }

    showPage()
    {
        this.page = this.pages.shift();
        this.letters = 0;
        this.updateDialogUI();

        this.typeEvent?.remove();
        this.typeEvent = this.scene.time.addEvent
        ({
            delay:DIALOG.LETTER_DELAY,
            callback:this.typeLetter,
            callbackScope:this,
            loop:true
        });
    }

    typeLetter()
    {
        this.letters++;
        this.updateDialogUI();
        if(this.letters>=this.page.length)
        {
            this.typeEvent.remove();
        }
    }

    updateDialogUI()
    {
        this.dialogUIText.text = this.page.slice(0,this.letters);
    }

    nextPage()
    {
        if(this.letters<this.page.length)
        {
            this.letters = this.page.length;
            this.updateDialogUI();
            this.typeEvent.remove();
        }else
        if(this.pages.length>0)
        {
            this.showPage();
        }else
        {
            this.closeDialog();
        }
    }

    closeDialog()
    {
        this.setVisible(false);
        this.scene.game.events.emit(EVENTS.DIALOG_CLOSED);
    }

    preUpdate(time,delta)
    {
        if(this.visible && Phaser.Input.Keyboard.JustDown(this.cursors.space))
        {
            this.nextPage();
        }
    }
}
