import { AUDIO, GAME_SIZE, INVENTORY } from "../core/constants.js";
import { EVENTS } from "../core/events.js";
import { Inventory } from "../core/Inventory.js";

export class GameOver extends Phaser.Scene
{
    constructor()
    {
        super({key:'GameOver'});
    }
    
    preload()
    { //Carga assets en memoria
        this.cameras.main.setBackgroundColor('#F00');
    }

    create()
    {//Pinta assets en pantalla
        //Pintamos el fondo
        this.add.tileSprite(0,0,GAME_SIZE.WIDTH, GAME_SIZE.HEIGHT,'bg').setOrigin(0); 

        this.actualScore = new Inventory(this).getAmount(INVENTORY.RUPEES);

        this.actualScoreText = this.add.bitmapText
        (
            GAME_SIZE.WIDTH/2,
            80,
            'UIFont',
            "Has recogido " + this.actualScore + " gemas.",
            24
        )
        .setCenterAlign()
        .setOrigin(.5);

        if(localStorage.getItem('highScore')==null || localStorage.getItem('highScore')<this.actualScore)
        {
            localStorage.setItem('highScore',this.actualScore);   
        }



        this.highScoreText = this.add.bitmapText
        (
            GAME_SIZE.WIDTH/2,
            150,
            'UIFont',
            "Tu record era de " + localStorage.getItem('highScore') + " gemas.",
            24
        )
        .setCenterAlign()
        .setOrigin(.5);

        this.game.events.emit(EVENTS.MUSIC_PLAY,AUDIO.MUSIC.GAME_OVER);
    }
}