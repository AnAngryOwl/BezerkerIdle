import { AUTO, Game, Scale, Types } from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';

const gameConfig: Types.Core.GameConfig = {
    type: AUTO,
    parent: 'game-container',
    width: 1280,
    height: 720,
    backgroundColor: '#090806',
    scale: {
        mode: Scale.FIT,
        autoCenter: Scale.CENTER_BOTH
    },
    scene: [
        BootScene,
        GameScene
    ]
};

new Game(gameConfig);
