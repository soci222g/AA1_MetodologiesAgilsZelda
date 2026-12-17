import { AUDIO, GAME_SIZE } from "../core/constants.js";
import { EVENTS } from "../core/events.js";
import { Inventory } from "../core/Inventory.js";

export class Menu extends Phaser.Scene
{
    constructor()
    {
        super({key:'Menu'});
    }
    
    preload()
    { //Carga assets en memoria
        this.cameras.main.setBackgroundColor('#F00');
        
        this.load.setPath('assets/sprites/backgrounds');
        this.load.image('bg','bg_green_tile.png');

        this.load.setPath('assets/sprites/spritesheets');
        this.load.spritesheet('hero','hero.png',
        {frameWidth:32,frameHeight:32});
        this.load.spritesheet('slime','slime.png',
        {frameWidth:32,frameHeight:32});
        this.load.spritesheet('jumper','jumper.png',
        {frameWidth:32,frameHeight:32});
        this.load.spritesheet('entry','entry.png',
        {frameWidth:32,frameHeight:40});
        this.load.spritesheet('gem','gem.png',
        {frameWidth:32,frameHeight:32});
        this.load.spritesheet('link_walk_down','link_walk_down.png',
        {frameWidth:17,frameHeight:23});
        this.load.spritesheet('link_walk_up','link_walk_up.png',
        {frameWidth:17,frameHeight:23});
        this.load.spritesheet('link_walk_side','link_walk_side.png',
        {frameWidth:17,frameHeight:23});

        this.load.setPath('assets/fonts/');
        this.load.bitmapFont('UIFont','pixelFont.png','pixelFont.fnt');

        this.load.setPath('assets/audio/music');
        this.load.audio('menuMusic','menuMusic.mp3');
        this.load.audio('level1Music','level1Music.mp3');
        this.load.audio('gameOverMusic','gameOverMusic.mp3');

        this.load.setPath('assets/audio/sfx');
        this.load.audio('hurtSfx','hurtSfx.mp3');
        this.load.audio('dialogSfx','dialogSfx.mp3');
    }

    create()
    { //Pinta assets en pantalla
        //Pintamos el fondo
        this.add.tileSprite(0,0,GAME_SIZE.WIDTH, GAME_SIZE.HEIGHT,'bg').setOrigin(0); 

        this.loadAnimations();

        this.hero = this.add.sprite(GAME_SIZE.WIDTH/2 -200,GAME_SIZE.HEIGHT/2,'hero')
        .setScale(5);
        //this.hero.anims.play('run_hero');
        this.slime = this.add.sprite(GAME_SIZE.WIDTH/2 +200,GAME_SIZE.HEIGHT/2, 'slime')
        .setScale(5)
        .setFlipX(true);
        this.slime.anims.play('run_slime');
        
        this.titleText = this.add.bitmapText
        (
            GAME_SIZE.WIDTH/2,
            80,
            'UIFont',
            "ENTI-UB's adventure\nin a far old planet",
            24
        )
        .setCenterAlign()
        .setOrigin(.5);
    
        this.cursores = this.input.keyboard.createCursorKeys();

        this.buttonText = this.add.bitmapText
        (
            GAME_SIZE.WIDTH/2,
            GAME_SIZE.HEIGHT-40,
            'UIFont',
            "Press SPACE\nto start!",
            20
        )
        .setCenterAlign()
        .setOrigin(.5)
        .setInteractive({useHandCursor:true})
        .on
        (
            'pointerdown',
            this.iniciaJuego,
            this
        );

        this.add.tween
        ({
            targets:this.buttonText,
            duration:1000, //1000 es 1 segundo
            alpha:0,
            x:this.buttonText.x+50,
            yoyo:true,
            repeat:-1
        });

        this.heroBehaviour();

        this.game.events.emit(EVENTS.MUSIC_PLAY,AUDIO.MUSIC.MENU);
    }

    heroBehaviour()
    {
        this.hero.anims.play('run_hero',true);
        this.time.addEvent
        ({
            delay:2*1000,
            callback:this.shootHero,
            callbackScope:this,
            repeat:0
        });
    }

    shootHero()
    {
        this.hero.setFrame(1); //Frame de disparo
        this.hero.anims.stop();
        this.time.addEvent
        ({
            delay:2*1000,
            callback:this.heroBehaviour,
            callbackScope:this,
            repeat:0
        });
    }

    loadAnimations()
    {
        this.anims.create(
        {
            key: 'run_hero',
            frames:this.anims.generateFrameNumbers('hero', 
            {start:2, end: 5}),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create(
        {
            key: 'walk_down_link',
            frames:this.anims.generateFrameNumbers('link_walk_down',
            {start:0, end: -1}), // -1 takes every frame in the sheet
            frameRate: 10,
            repeat: -1
        });

        this.anims.create(
        {
            key: 'walk_up_link',
            frames:this.anims.generateFrameNumbers('link_walk_up',
            {start:0, end: -1}),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create(
        {
            key: 'walk_side_link',
            frames:this.anims.generateFrameNumbers('link_walk_side',
            {start:0, end: -1}),
            frameRate: 10,
            repeat: -1
        });
            
        this.anims.create(
        {
            key: 'run_jumper',
            frames:this.anims.generateFrameNumbers('jumper', 
            {start:0, end: 3}),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create(
        {
            key: 'run_slime',
            frames:this.anims.generateFrameNumbers('slime', 
            {start:0, end: 3}),
            frameRate: 10,
            repeat: -1
        });

        this.anims.create(
        {
            key: 'openedDoor',
            frames:this.anims.generateFrameNumbers('entry', 
            {start:1, end: 3}),
            frameRate: 10,
            repeat: -1
        });
        
        this.anims.create(
        {
            key: 'gem_idle',
            frames:this.anims.generateFrameNumbers('gem', 
            {start:0, end: 4}),
            frameRate: 10,
            repeat: -1
        });
    }

    update()
    {
        if(this.cursores.space.isDown)
        {
            this.iniciaJuego();
        }   
    }

    iniciaJuego()
    {
        new Inventory(this).resetItems();
        this.scene.start('Level1');    
    }
}