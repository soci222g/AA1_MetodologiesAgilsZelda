export class Link extends Phaser.Physics.Arcade.Sprite {
    

    /**
    * @param {Phaser.Scene} _scene   - escena en la que se instanciará
    * @param {number} _posX          - posición X del sprite
    * @param {number} _posY          - posición Y del sprite
    * @param {string} _texture       - key/spriteTag del spritesheet/atlas
    */
    constructor(_scene,_posX,_posY,_texture='hero')
    { //instanciar el objeto
        super(_scene,_posX,_posY,_texture);
        // Añadir a la escena y habilitar físicas
        this.scene.add.existing(this);
        this.scene.physics.world.enable(this);
           this.setFrame(0);
    }
    preload()//cargar assets
    {


    }; 
    create(){


            this.cursor = this.input.keyboard.createCursorKeys();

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

    update(){
     
        if(this.cursors.left.isDown)
        { //ME MUEVO A LA IZQUIERDA
            this.body.setVelocityX(-HERO.SPEED); // ← negativo a la izquierda    
            this.setFlipX(true);
           // this.anims.play('run_hero',true);   
        }
        else if(this.cursors.right.isDown)
        { //ME MUEVO A LA DERECHA
            this.body.setVelocityX(HERO.SPEED); 
            this.setFlipX(false);            
            // this.anims.play('run_hero',true);  
        }
        else{
            this.body.setVelocityY(0);
            this.anims.stop().setFrame(0);
        }

        if(this.cursors.Down.isDown)
        { //ME MUEVO A LA IZQUIERDA
            this.body.setVelocityY(-HERO.SPEED); // ← negativo a la izquierda    
        }
        else if(this.cursors.Up.isDown)
        { //ME MUEVO A LA DERECHA
            this.body.setVelocityY(HERO.SPEED); 
        }
        else
        {
            this.body.setVelocityY(0);
            this.anims.stop().setFrame(0);
        }

    }; // updatea los assets
}