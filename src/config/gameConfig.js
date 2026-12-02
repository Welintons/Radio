import Phaser from 'phaser';
import MenuScene from '../scenes/MenuScene.js';
import GameScene from '../scenes/GameScene.js';

export const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#101713',
  width: 960,
  height: 600,

  scale: {
    mode: Phaser.Scale.ENVELOP,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    fullscreenTarget: 'game'
  },

  scene: [MenuScene, GameScene],

  render: {
    antialias: true,
    pixelArt: false
  }
};
