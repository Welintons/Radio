import Phaser from 'phaser';
import { gameConfig } from './config/gameConfig.js';
import './styles/game.css';

function showError(message) {
  let box = document.getElementById('game-error');

  if (!box) {
    box = document.createElement('pre');
    box.id = 'game-error';
    box.style.cssText = `
      position:fixed; inset:10px; z-index:999999;
      padding:15px; background:#240b0b; color:#ffaaaa;
      white-space:pre-wrap; overflow:auto;
      font:13px monospace; border:1px solid red;
    `;
    document.body.appendChild(box);
  }

  box.textContent += '\n\nERRO:\n' + message;
}

window.addEventListener('error', e => {
  showError(e.message + '\n' + e.filename + ':' + e.lineno);
});

window.addEventListener('unhandledrejection', e => {
  showError(String(e.reason?.stack || e.reason));
});

try {
  const game = new Phaser.Game(gameConfig);

  game.events.on('ready', () => {
    console.log('Phaser iniciado.');
  });

  window.addEventListener('beforeunload', () => {
    game.destroy(true);
  });
} catch (error) {
  showError(error.stack || error.message);
}
