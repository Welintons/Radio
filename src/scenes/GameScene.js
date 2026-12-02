import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');

    this.gridSize = 30;
    this.tileWidth = 96;
    this.tileHeight = 48;

    this.originX = 1500;
    this.originY = 100;

    this.playerPosition = { x: 15, y: 15 };
    this.playerSpeed = 3.5;

    this.touch = {};
  }

  create() {
    this.createWorld();
    this.createPlayer();
    this.createKeyboard();
    this.createTouchControls();
    this.createInterface();

    this.cameras.main.setBounds(0, 0, 3000, 1600);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setZoom(0.85);
  }

  isoPosition(x, y) {
    return {
      x: this.originX + (x - y) * 48,
      y: this.originY + (x + y) * 24
    };
  }

  terrainColor(x, y) {
    const value = Math.abs(
      Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
    ) % 1;

    if (Math.abs(x - y) < 0.8) return 0x625d50;

    if (value > 0.86) return 0x596c49;
    if (value > 0.55) return 0x465e43;

    return 0x3e563d;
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
          this.terrainColor(x, y)
        );

        tile.setStrokeStyle(1, 0x344633, 0.7);
        tile.setDepth(pos.y);

        this.tiles.push(tile);

        const chance = Math.abs(
          Math.sin(x * 45.23 + y * 17.17) * 10000
        ) % 1;

        if (chance > 0.89 && Math.abs(x - y) > 2) {
          this.createTree(pos, chance);
        }

        if (
          x > 5 && x < 25 &&
          y > 5 && y < 25 &&
          chance > 0.965
        ) {
          this.createRuin(pos);
        }
      }
    }

    this.createAbandonedCar(18, 10);
    this.createAbandonedCar(8, 21);
    this.createCamp(14, 18);
  }

  createTree(pos, variation) {
    const size = 0.8 + variation * 0.5;

    const tree = this.add.container(pos.x, pos.y);

    const shadow = this.add.ellipse(
      0, 0, 43 * size, 18 * size, 0x000000, 0.25
    );

    const trunk = this.add.rectangle(
      0, -23 * size, 12 * size, 36 * size, 0x60452d
    );

    const foliage1 = this.add.circle(
      0, -45 * size, 22 * size, 0x25442c
    );

    const foliage2 = this.add.circle(
      -11 * size, -39 * size, 15 * size, 0x365b36
    );

    const foliage3 = this.add.circle(
      11 * size, -39 * size, 15 * size, 0x416642
    );

    tree.add([
      shadow,
      trunk,
      foliage1,
      foliage2,
      foliage3
    ]);

    tree.setDepth(pos.y + 10);
  }

  createRuin(pos) {
    const ruin = this.add.container(pos.x, pos.y);

    const shadow = this.add.ellipse(
      0, 0, 65, 25, 0x000000, 0.25
    );

    const wall = this.add.rectangle(
      0, -17, 52, 34, 0x77766a
    );

    const brokenWall = this.add.rectangle(
      -16, -32, 19, 18, 0x8c897b
    );

    const window = this.add.rectangle(
      8, -18, 13, 19, 0x252b28
    );

    ruin.add([shadow, wall, brokenWall, window]);
    ruin.setDepth(pos.y + 8);
  }

  createAbandonedCar(x, y) {
    const pos = this.isoPosition(x, y);

    const car = this.add.container(pos.x, pos.y);

    car.add([
      this.add.ellipse(0, 0, 75, 29, 0x000000, 0.3),
      this.add.rectangle(0, -13, 62, 27, 0x494d46),
      this.add.rectangle(0, -27, 37, 18, 0x657064),
      this.add.rectangle(0, -27, 28, 12, 0x263532),
      this.add.circle(-23, -2, 6, 0x171817),
      this.add.circle(23, -2, 6, 0x171817)
    ]);

    car.setDepth(pos.y + 15);
  }

  createCamp(x, y) {
    const pos = this.isoPosition(x, y);

    const camp = this.add.container(pos.x, pos.y);

    camp.add([
      this.add.ellipse(0, 0, 65, 28, 0x000000, 0.25),
      this.add.triangle(
        0, -20, 0, -30, -25, 10, 25, 10, 0xd1a65c
      ),
      this.add.circle(0, -3, 7, 0xe38c37),
      this.add.circle(0, -3, 3, 0xffd27b)
    ]);

    camp.setDepth(pos.y + 20);
  }

  createPlayer() {
    this.player = this.add.container(0, 0);

    const shadow = this.add.ellipse(
      0, 0, 31, 14, 0x000000, 0.4
    );

    const backpack = this.add.rectangle(
      -11, -23, 13, 20, 0x725333
    );

    const body = this.add.ellipse(
      0, -23, 22, 29, 0x455e42
    );

    const head = this.add.circle(
      0, -43, 9, 0xc99d76
    );

    const hair = this.add.arc(
      0, -46, 9, 180, 360, false, 0x29231e
    );

    const weapon = this.add.rectangle(
      12, -24, 4, 24, 0x4a4030
    );

    this.player.add([
      shadow,
      backpack,
      body,
      head,
      hair,
      weapon
    ]);

    this.updatePlayerPosition();
  }

  createKeyboard() {
    this.keys = this.input.keyboard.addKeys(
      'W,A,S,D,UP,DOWN,LEFT,RIGHT'
    );
  }

  createTouchControls() {
    const buttons = [
      { label: '▲', key: 'up', x: 0, y: -62 },
      { label: '▼', key: 'down', x: 0, y: 62 },
      { label: '◀', key: 'left', x: -62, y: 0 },
      { label: '▶', key: 'right', x: 62, y: 0 }
    ];

    const centerX = 835;
    const centerY = 465;

    buttons.forEach(button => {
      const control = this.add.text(
        centerX + button.x,
        centerY + button.y,
        button.label,
        {
          fontSize: '28px',
          color: '#ffffff',
          backgroundColor: '#25372ddd',
          padding: { x: 14, y: 10 }
        }
      );

      control.setOrigin(0.5);
      control.setScrollFactor(0);
      control.setDepth(10001);
      control.setInteractive();

      control.on('pointerdown', () => {
        this.touch[button.key] = true;
      });

      control.on('pointerup', () => {
        this.touch[button.key] = false;
      });

      control.on('pointerout', () => {
        this.touch[button.key] = false;
      });
    });

    this.input.on('pointerup', () => {
      this.touch = {};
    });
  }

  createInterface() {
    this.add.text(22, 18, 'ZERO', {
      fontSize: '27px',
      fontFamily: 'Arial',
      color: '#ffffff',
      fontStyle: 'bold'
    }).setScrollFactor(0).setDepth(10000);

    this.add.text(23, 49, 'AFTER THE SILENCE', {
      fontSize: '11px',
      color: '#a9bba8'
    }).setScrollFactor(0).setDepth(10000);

    this.add.rectangle(
      85, 91, 125, 9, 0x222222
    ).setScrollFactor(0).setDepth(10000);

    this.add.rectangle(
      85, 91, 120, 5, 0x9c3939
    ).setScrollFactor(0).setDepth(10001);

    this.add.text(23, 105, 'SOBREVIVENTE 01', {
      fontSize: '10px',
      color: '#c6c6b9'
    }).setScrollFactor(0).setDepth(10000);

    this.add.text(22, 565, 'EXPLORE  •  SOBREVIVA  •  RESISTA', {
      fontSize: '12px',
      color: '#ffffff',
      backgroundColor: '#17241ddd',
      padding: { x: 9, y: 7 }
    }).setScrollFactor(0).setDepth(10000);
  }

  updatePlayerPosition() {
    const pos = this.isoPosition(
      this.playerPosition.x,
      this.playerPosition.y
    );

    this.player.setPosition(pos.x, pos.y);
    this.player.setDepth(pos.y + 30);
  }

  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);

    let dx = 0;
    let dy = 0;

    if (
      this.keys.W.isDown ||
      this.keys.UP.isDown ||
      this.touch.up
    ) {
      dx--;
      dy--;
    }

    if (
      this.keys.S.isDown ||
      this.keys.DOWN.isDown ||
      this.touch.down
    ) {
      dx++;
      dy++;
    }

    if (
      this.keys.A.isDown ||
      this.keys.LEFT.isDown ||
      this.touch.left
    ) {
      dx--;
      dy++;
    }

    if (
      this.keys.D.isDown ||
      this.keys.RIGHT.isDown ||
      this.touch.right
    ) {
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
