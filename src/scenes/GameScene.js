import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');

    this.tileWidth = 96;
    this.tileHeight = 48;
    this.gridSize = 12;

    this.playerPosition = {
      x: 5.5,
      y: 5.5
    };

    this.playerSpeed = 3;
  }

  create() {
    this.createWorld();
    this.createPlayer();
    this.createControls();
    this.createInterface();
  }

  isoPosition(x, y) {
    return {
      x: 480 + (x - y) * (this.tileWidth / 2),
      y: 65 + (x + y) * (this.tileHeight / 2)
    };
  }

  createWorld() {
    this.tiles = [];

    for (let y = 0; y < this.gridSize; y++) {
      for (let x = 0; x < this.gridSize; x++) {
        const pos = this.isoPosition(x, y);

        const tile = this.add.polygon(
          pos.x,
          pos.y,
          [
            0, -24,
            48, 0,
            0, 24,
            -48, 0
          ],
          (x + y) % 2 === 0 ? 0x526b56 : 0x465c4b
        );

        tile.setStrokeStyle(1, 0x344b3b);
        tile.setDepth(pos.y);

        this.tiles.push(tile);
      }
    }
  }

  createPlayer() {
    this.player = this.add.container(0, 0);

    const shadow = this.add.ellipse(
      0, 0, 30, 13, 0x000000, 0.35
    );

    const body = this.add.ellipse(
      0, -19, 22, 30, 0x4d9cda
    );

    const head = this.add.circle(
      0, -39, 9, 0xd9b18b
    );

    this.player.add([shadow, body, head]);

    this.updatePlayerPosition();
  }

  createControls() {
    this.keys = this.input.keyboard.addKeys(
      'W,A,S,D,UP,DOWN,LEFT,RIGHT'
    );
  }

  createInterface() {
    this.add.text(20, 18, 'ZERO', {
      fontSize: '24px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setScrollFactor(0).setDepth(10000);

    this.add.text(20, 48, 'AFTER THE SILENCE', {
      fontSize: '11px',
      fontFamily: 'Arial',
      color: '#a8b9aa'
    }).setScrollFactor(0).setDepth(10000);

    this.add.text(
      20, 565,
      'MOVIMENTO: WASD OU SETAS',
      {
        fontSize: '13px',
        color: '#ffffff',
        backgroundColor: '#17241ddd',
        padding: { x: 10, y: 7 }
      }
    ).setScrollFactor(0).setDepth(10000);
  }

  updatePlayerPosition() {
    const pos = this.isoPosition(
      this.playerPosition.x,
      this.playerPosition.y
    );

    this.player.setPosition(pos.x, pos.y);
    this.player.setDepth(pos.y + 1);
  }

  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);
    let dx = 0;
    let dy = 0;

    if (this.keys.W.isDown || this.keys.UP.isDown) {
      dx--;
      dy--;
    }

    if (this.keys.S.isDown || this.keys.DOWN.isDown) {
      dx++;
      dy++;
    }

    if (this.keys.A.isDown || this.keys.LEFT.isDown) {
      dx--;
      dy++;
    }

    if (this.keys.D.isDown || this.keys.RIGHT.isDown) {
      dx++;
      dy--;
    }

    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy);

      dx /= length;
      dy /= length;

      this.playerPosition.x += dx * this.playerSpeed * dt;
      this.playerPosition.y += dy * this.playerSpeed * dt;

      this.playerPosition.x = Phaser.Math.Clamp(
        this.playerPosition.x, 0, this.gridSize - 1
      );

      this.playerPosition.y = Phaser.Math.Clamp(
        this.playerPosition.y, 0, this.gridSize - 1
      );

      this.updatePlayerPosition();
    }
  }
}
