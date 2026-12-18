import { AUDIO } from "../core/constants.js";
import { EVENTS } from '../core/events.js';
import { Inventory } from '../core/Inventory.js';

import { Link } from '../entities/Link.js';
// Quan tinguis les classes creades dins de src/entities/, descomenta aquests imports:
// import { Jar } from '../entities/Jar.js';
// import { Chest } from '../entities/Chest.js';

export class LinkHouseScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LinkHouseScene' });
    }

    init(data) {
        this.spawnData = data;
    }

    preload() {
        // Ruta del tileset: assets/tiled/tilesets/LinkHouse.png
        this.load.setPath('assets/tiled/tilesets');
        this.load.image('LinkHouseTilemap', 'LinkHouse.png');

        // Ruta del mapa: assets/tiled/maps/LinkHouse.json
        this.load.setPath('assets/tiled/maps');
        this.load.tilemapTiledJSON('link_house', 'LinkHouse.json');
    }

    create() {
        // --- 1. CARREGAR MAPA I TILESET ---
        this.map = this.make.tilemap({ key: 'link_house' });
        // Primer paràmetre: nom del tileset a Tiled ('LinkHouseTilemap')
        // Segon paràmetre: key carregada al preload ('LinkHouseTilemap')
        const tileset = this.map.addTilesetImage('LinkHouseTilemap', 'LinkHouseTilemap');

        // --- 2. CAPES DE TILES ---
        this.map.createLayer('Floor', tileset);
        this.map.createLayer('Walls', tileset);
        const overallLayer = this.map.createLayer('Overall', tileset);
        if (overallLayer) {
            overallLayer.setDepth(10); // Sempre per sobre de Link i dels objectes
        }

        // --- 3. INVENTARI I PLAYER START ---
        this.inventory = new Inventory(this);

        let startX = 100;
        let startY = 100;
        const playerStartLayer = this.map.getObjectLayer('PlayerStart');
        if (playerStartLayer && playerStartLayer.objects.length > 0) {
            startX = playerStartLayer.objects[0].x;
            startY = playerStartLayer.objects[0].y;
        }

        const spawnX = this.spawnData?.spawnX ?? startX;
        const spawnY = this.spawnData?.spawnY ?? startY;

        this.Link = new Link(this, spawnX, spawnY, 'link_walk_down').setOrigin(0.5, 1);
        this.Link.setDepth(5);

        // --- 4. COLLIDERS (Object Layer) ---
        this.colliders = this.physics.add.staticGroup();
        const collidersLayer = this.map.getObjectLayer('Colliders');
        if (collidersLayer) {
            collidersLayer.objects.forEach(obj => {
                const rect = this.add.rectangle(
                    obj.x + obj.width / 2,
                    obj.y + obj.height / 2,
                    obj.width,
                    obj.height
                );
                this.physics.add.existing(rect, true);
                this.colliders.add(rect);
            });
        }
        this.physics.add.collider(this.Link, this.colliders);

        // --- 5. INSTANCES: GERROS (sense bushes) ---
        this.jars = this.physics.add.staticGroup();
        const instancesLayer = this.map.getObjectLayer('Instances');
        if (instancesLayer) {
            instancesLayer.objects.forEach(entity => {
                const getProp = (name) => entity.properties?.find(p => p.name === name)?.value;

                if (entity.type === 'Jar') {
                    const dropItem = getProp('DropableItem'); // Ex: "Heart"
                    // const jar = new Jar(this, entity.x, entity.y, dropItem);
                    // this.jars.add(jar);
                }
            });
        }
        this.physics.add.collider(this.Link, this.jars);

        // --- 6. CHESTS (Object Layer) ---
        this.chests = this.physics.add.staticGroup();
        const chestsLayer = this.map.getObjectLayer('Chests');
        if (chestsLayer) {
            chestsLayer.objects.forEach(chestObj => {
                // Ex: LampChest
                // const chest = new Chest(this, chestObj.x, chestObj.y, chestObj.name);
                // this.chests.add(chest);
            });
        }
        this.physics.add.collider(this.Link, this.chests);

        // --- 7. SCENE CHANGE TRIGGERS (Object Layer) ---
        const triggersLayer = this.map.getObjectLayer('SceneChangeTriggers');
        this.isChangingScene = false;
        if (triggersLayer) {
            triggersLayer.objects.forEach(obj => {
                const zone = this.add.zone(
                    obj.x + obj.width / 2,
                    obj.y + obj.height / 2,
                    obj.width,
                    obj.height
                );
                this.physics.add.existing(zone, true);

                this.physics.add.overlap(this.Link, zone, () => {
                    if (this.isChangingScene) return;

                    if (obj.name === 'DoorToOverworld') {
                        this.isChangingScene = true;
                        this.scene.start('Overworld'); // Canvia-ho per la key de l'escena de l'exterior quan la creïs
                    }
                });
            });
        }

        // --- 8. EVENTS, HUD, MÚSICA I CÀMERA ---
        this.game.events.emit(EVENTS.HERO_READY, this.Link);

        this.game.events.once(EVENTS.HERO_DIED, this.onLinkDied, this);
        this.events.once('shutdown', () => {
            this.game.events.off(EVENTS.HERO_DIED, this.onLinkDied, this);
        });

        this.scene.launch('Hud');
        this.game.events.emit(EVENTS.MUSIC_PLAY, AUDIO.MUSIC.LEVEL1);

        // Límits de càmera segons el mapa redimensionat a (0,0)
        this.cameras.main.startFollow(this.Link);
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
    }

    onLinkDied() {
        this.scene.start('GameOver');
    }
}