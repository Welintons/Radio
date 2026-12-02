import Phaser from 'phaser';
import { gameConfig } from './config/gameConfig.js';
import './styles/game.css';

const game = new Phaser.Game(gameConfig);

window.addEventListener('beforeunload', () => {
  game.destroy(true);
});
