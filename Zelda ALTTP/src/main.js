//Cargamos el Intellisense
/// <reference path="./types/phaser.d.ts" />

//Importamos la configuración del motor
import {buildConfig} from './core/config.js';
//Importamos las escenas
import { Menu } from './scenes/Menu.js';
import { Level1 } from './scenes/Level1.js';
import { GameOver } from './scenes/GameOver.js';
import { LinkHouseScene } from './scenes/LinkHouse.js';
import { Hud } from './ui/Hud.js';
import { AudioManager } from './audio/AudioManager.js';

const game = new Phaser.Game(
    buildConfig({
        scenes:[
            //Boot, //Escena de precarga
            Menu,
            LinkHouseScene,
            Level1,
            Hud,   //lanzar en paralelo la escena de UI
            GameOver,
            AudioManager
        ]
    })
);