import { EVENTS } from '../core/events.js';
import { HERO } from '../core/constants.js';
import { ISPRESSED } from '../Managers/LinkManagers/InputHandler.js';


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

        
            this.cursors = this.scene.input.keyboard.createCursorKeys();
                console.log(this.cursors);
    }
  
    create(){


            this.setColliders();
     }; 


    setColliders()
    {
        if(this.scene.walls)
        {//Por si hemos instanciado al Hero antes de crear la capa walls
            //Asignamos físicas del Hero
            this.scene.physics.add.collider
            (
                this,
                this.scene.walls
            )   
        }
    }

    preUpdate (time,delta)
    {
        super.preUpdate(time,delta); 
     
        if(ISPRESSED(this.cursors.left))
        { //ME MUEVO A LA IZQUIERDA
            console.log('MOVIENDOME A LA IZQUIERDA');

            this.body.setVelocityX(-HERO.SPEED); // ← negativo a la izquierda    
            this.setFlipX(true);
            this.anims.play('walk_side_link',true);
        }
        else if(ISPRESSED(this.cursors.right))
        { //ME MUEVO A LA DERECHA
            console.log('MOVIENDOME A LA derecha');
            this.body.setVelocityX(HERO.SPEED); 
            this.setFlipX(false);
            this.anims.play('walk_side_link',true);
        }
        else{
            this.body.setVelocityX(0);
        }

        if(ISPRESSED(this.cursors.down))
        { //ME MUEVO A LA IZQUIERDA
            this.body.setVelocityY(HERO.SPEED); //
            this.anims.play('walk_down_link',true);
        }
        else if(ISPRESSED(this.cursors.up))
        { //ME MUEVO A LA DERECHA
            this.body.setVelocityY(-HERO.SPEED);
            this.anims.play('walk_up_link',true);
        }
        else
        {
            this.body.setVelocityY(0);
        }

        if(this.body.velocity.x==0
           && this.body.velocity.y==0)
        {
            this.anims.stop().setFrame(0); // first frame of the last direction's sheet
        }

    }; // updatea los assets
}