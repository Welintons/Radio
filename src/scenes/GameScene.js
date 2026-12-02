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
    this.createEnvironment();
    this.createPlayer();
    this.createKeyboard();
    this.createTouchControls();
    this.createInterface();
    this.createAtmosphere();

    this.cameras.main.setBounds(0, 0, 3000, 1600);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setZoom(0.85);
  }

  random(x, y, salt = 0) {
    const n = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453;
    return n - Math.floor(n);
  }

  isoPosition(x, y) {
    return {
      x: this.originX + (x - y) * 48,
      y: this.originY + (x + y) * 24
    };
  }

  isRoad(x, y) {
    return Math.abs(y - 15 - Math.sin(x * 0.22) * 1.5) < 1.6;
  }

  createWorld() {
    for (let y = 0; y < this.gridSize; y++) {
      for (let x = 0; x < this.gridSize; x++) {
        const pos = this.isoPosition(x, y);
        const r = this.random(x, y);

        const road = this.isRoad(x, y);

        let color;

        if (road) {
          color = r > 0.5 ? 0x393b36 : 0x30332f;
        } else if (r > 0.82) {
          color = 0x536047;
        } else if (r > 0.52) {
          color = 0x46583e;
        } else {
          color = 0x394b37;
        }

        const tile = this.add.polygon(
          pos.x,
          pos.y,
          [0, -24, 48, 0, 0, 24, -48, 0],
          color
        );

        tile.setStrokeStyle(1, 0x29372c, 0.55);
        tile.setDepth(pos.y);

        if (road && r > 0.25) {
          this.createRoadDetail(pos, r);
        } else if (r > 0.68) {
          this.createGrassDetail(pos, r);
        }

        if (!road) {
          if (r > 0.91) {
            this.createTree(pos, r);
          } else if (r < 0.055) {
            this.createRock(pos, r);
          } else if (r > 0.83) {
            this.createBush(pos, r);
          }
        }

        if (r > 0.955 && !road) {
          this.createDebris(pos, r);
        }
      }
    }

    this.createBuildings();
    this.createVehicles();
    this.createCamp();
    this.createFence();
  }

  createRoadDetail(pos, r) {
    const crack = this.add.graphics();

    crack.lineStyle(2, 0x171b18, 0.65);
    crack.beginPath();
    crack.moveTo(pos.x - 14, pos.y - 7);
    crack.lineTo(pos.x - 5, pos.y - 2);
    crack.lineTo(pos.x - 10, pos.y + 7);
    crack.lineTo(pos.x + 9, pos.y + 11);
    crack.strokePath();

    crack.setDepth(pos.y + 2);

    if (r > 0.78) {
      this.add.ellipse(
        pos.x + 12, pos.y + 4,
        19, 8, 0x202e2a, 0.65
      ).setDepth(pos.y + 3);
    }
  }

  createGrassDetail(pos, r) {
    const g = this.add.graphics();

    g.lineStyle(2, 0x829064, 0.65);
    g.beginPath();

    g.moveTo(pos.x, pos.y);
    g.lineTo(pos.x - 5, pos.y - 13);

    g.moveTo(pos.x, pos.y);
    g.lineTo(pos.x + 4, pos.y - 10);

    g.moveTo(pos.x, pos.y);
    g.lineTo(pos.x + 9, pos.y - 8);

    g.strokePath();
    g.setDepth(pos.y + 3);
  }

  createTree(pos, variation) {
    const s = 0.75 + variation * 0.65;
    const tree = this.add.container(pos.x, pos.y);

    tree.add([
      this.add.ellipse(0, 0, 55 * s, 21 * s, 0x10150f, 0.42),
      this.add.rectangle(0, -27 * s, 13 * s, 42 * s, 0x493627),
      this.add.rectangle(-5 * s, -27 * s, 4 * s, 37 * s, 0x765238),
      this.add.circle(0, -57 * s, 28 * s, 0x203b29),
      this.add.circle(-17 * s, -49 * s, 19 * s, 0x304d30),
      this.add.circle(17 * s, -51 * s, 20 * s, 0x385b36),
      this.add.circle(-4 * s, -70 * s, 17 * s, 0x476342),
      this.add.circle(10 * s, -60 * s, 12 * s, 0x526b43)
    ]);

    tree.setDepth(pos.y + 20);
  }

  createBush(pos, r) {
    const bush = this.add.container(pos.x, pos.y);

    bush.add([
      this.add.ellipse(0, 0, 43, 17, 0x11170f, 0.35),
      this.add.circle(-10, -8, 12, 0x263e29),
      this.add.circle(5, -12, 14, 0x355132),
      this.add.circle(17, -6, 10, 0x405b35)
    ]);

    bush.setDepth(pos.y + 5);
  }

  createRock(pos, r) {
    const rock = this.add.container(pos.x, pos.y);

    rock.add([
      this.add.ellipse(0, 0, 35, 13, 0x10140f, 0.3),
      this.add.ellipse(-3, -8, 25, 17, 0x69685e),
      this.add.ellipse(-7, -12, 11, 7, 0x929083, 0.55),
      this.add.ellipse(9, -5, 10, 8, 0x464b42)
    ]);

    rock.setDepth(pos.y + 4);
  }

  createDebris(pos, r) {
    const debris = this.add.container(pos.x, pos.y);

    debris.add([
      this.add.rectangle(-8, -5, 16, 7, 0x858071).setRotation(0.4),
      this.add.rectangle(8, -7, 11, 6, 0x655e50).setRotation(-0.6),
      this.add.circle(1, -3, 4, 0x373c35)
    ]);

    debris.setDepth(pos.y + 5);
  }

  createBuildings() {
    this.createBuilding(7, 8, 0.95);
    this.createBuilding(23, 8, 1.15);
    this.createBuilding(6, 23, 0.85);
    this.createBuilding(24, 23, 1.0);
  }

  createBuilding(x, y, scale) {
    const pos = this.isoPosition(x, y);
    const building = this.add.container(pos.x, pos.y);

    const w = 78 * scale;
    const h = 65 * scale;

    building.add([
      this.add.ellipse(0, 0, w + 30, 30, 0x000000, 0.35),
      this.add.rectangle(0, -h / 2, w, h, 0x66675f),
      this.add.rectangle(-w / 2 + 5, -h / 2, 10, h, 0x858174),
      this.add.rectangle(w / 2 - 5, -h / 2, 10, h, 0x454c46),
      this.add.rectangle(0, -h - 2, w + 8, 12, 0x484d47),
      this.add.rectangle(-10, -h / 2, 19, 24, 0x202924),
      this.add.rectangle(22, -h / 2, 17, 24, 0x252a25),
      this.add.rectangle(-w / 2 + 17, -13, 15, 23, 0x252b27),
      this.add.rectangle(w / 2 - 16, -13, 15, 23, 0x252b27),
      this.add.rectangle(0, -4, 14, 8, 0xaaa18b)
    ]);

    building.setDepth(pos.y + 30);
  }

  createVehicles() {
    this.createCar(18, 11);
    this.createCar(9, 19);
  }

  createCar(x, y) {
    const pos = this.isoPosition(x, y);
    const car = this.add.container(pos.x, pos.y);

    car.add([
      this.add.ellipse(0, 0, 82, 30, 0x000000, 0.4),
      this.add.rectangle(0, -13, 64, 27, 0x444941),
      this.add.rectangle(0, -29, 39, 21, 0x667067),
      this.add.rectangle(0, -29, 30, 14, 0x25312d),
      this.add.rectangle(-12, -13, 8, 24, 0x343a34),
      this.add.rectangle(12, -13, 8, 24, 0x343a34),
      this.add.circle(-24, -1, 7, 0x171a18),
      this.add.circle(24, -1, 7, 0x171a18),
      this.add.rectangle(-26, -17, 5, 5, 0x9b4e37)
    ]);

    car.setDepth(pos.y + 15);
  }

  createCamp() {
    const pos = this.isoPosition(14, 18);
    const camp = this.add.container(pos.x, pos.y);

    camp.add([
      this.add.ellipse(0, 0, 72, 32, 0x000000, 0.4),
      this.add.triangle(
        -12, -20, 0, -35, -28, 10, 28, 10, 0x9a8058
      ),
      this.add.triangle(
        12, -20, 0, -35, -28, 10, 28, 10, 0x65533a
      ),
      this.add.circle(0, -5, 10, 0x9c4d25),
      this.add.circle(0, -5, 5, 0xf2a14d),
      this.add.circle(0, -5, 2, 0xffd88a)
    ]);

    camp.setDepth(pos.y + 20);
  }

  createFence() {
    for (let i = 0; i < 8; i++) {
      const pos = this.isoPosition(3 + i, 22);

      const post = this.add.rectangle(
        pos.x, pos.y - 17, 7, 34, 0x544632
      );

      post.setDepth(pos.y + 5);

      if (i < 7) {
        const next = this.isoPosition(4 + i, 22);

        const rail = this.add.line(
          (pos.x + next.x) / 2,
          (pos.y + next.y) / 2 - 20,
          pos.x - ((pos.x + next.x) / 2),
          0,
          next.x - ((pos.x + next.x) / 2),
          0,
          0x725d3d
        );

        rail.setLineWidth(3);
        rail.setDepth(pos.y + 4);
      }
    }
  }

  createPlayer() {
    this.player = this.add.container(0, 0);

    const shadow = this.add.ellipse(
      0, 0, 34, 15, 0x000000, 0.5
    );

    const backpack = this.add.rectangle(
      -12, -26, 14, 23, 0x66503a
    );

    const body = this.add.ellipse(
      0, -25, 24, 31, 0x455a40
    );

    const vest = this.add.rectangle(
      3, -25, 12, 23, 0x62624b
    );

    const head = this.add.circle(
      0, -46, 9, 0xb98c6b
    );

    const hair = this.add.arc(
      0, -49, 9, 180, 360, false, 0x27251f
    );

    const leg1 = this.add.rectangle(
      -6, -7, 8, 17, 0x343a31
    );

    const leg2 = this.add.rectangle(
      6, -7, 8, 17, 0x343a31
    );

    const weapon = this.add.rectangle(
      15, -27, 4, 25, 0x302e28
    );

    this.player.add([
      shadow, backpack, leg1, leg2,
      body, vest, head, hair, weapon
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
      { label: '▲', key: 'up', x: 0, y: -58 },
      { label: '▼', key: 'down', x: 0, y: 58 },
      { label: '◀', key: 'left', x: -58, y: 0 },
      { label: '▶', key: 'right', x: 58, y: 0 }
    ];

    buttons.forEach(button => {
      const control = this.add.text(
        100 + button.x,
        460 + button.y,
        button.label,
        {
          fontSize: '27px',
          color: '#ffffff',
          backgroundColor: '#1b2925dd',
          padding: { x: 13, y: 9 }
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
    const panel = this.add.rectangle(
      110, 62, 190, 105, 0x111a17, 0.75
    );

    panel.setStrokeStyle(1, 0x61715b, 0.6);
    panel.setScrollFactor(0);
    panel.setDepth(9999);

    this.add.text(30, 20, 'ZERO', {
      fontSize: '27px',
      fontStyle: 'bold',
      color: '#e4e8dc'
    }).setScrollFactor(0).setDepth(10000);

    this.add.text(31, 51, 'AFTER THE SILENCE', {
      fontSize: '10px',
      color: '#a9b8a5'
    }).setScrollFactor(0).setDepth(10000);

    this.add.text(31, 76, 'SAÚDE', {
      fontSize: '10px',
      color: '#d5d8c9'
    }).setScrollFactor(0).setDepth(10000);

    this.add.rectangle(
      104, 91, 130, 8, 0x30332d
    ).setScrollFactor(0).setDepth(10000);

    this.add.rectangle(
      104, 91, 126, 5, 0x8c4439
    ).setScrollFactor(0).setDepth(10001);

    this.add.text(31, 110, 'SOBREVIVENTE 01', {
      fontSize: '9px',
      color: '#aab4a4'
    }).setScrollFactor(0).setDepth(10000);

    this.add.text(480, 576, 'EXPLORE  •  SOBREVIVA  •  RESISTA', {
      fontSize: '11px',
      color: '#c5cbbd',
      backgroundColor: '#111a17cc',
      padding: { x: 12, y: 7 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10000);
  }

  createAtmosphere() {
    // Névoa ambiente
    const fog = [];

    for (let i = 0; i < 12; i++) {
      const cloud = this.add.ellipse(
        Phaser.Math.Between(100, 2900),
        Phaser.Math.Between(100, 1450),
        Phaser.Math.Between(180, 350),
        Phaser.Math.Between(35, 85),
        0xc3cabb,
        0.045
      );

      cloud.setDepth(8000);
      fog.push(cloud);
    }

    this.tweens.add({
      targets: fog,
      x: '+=100',
      alpha: 0.015,
      duration: 9000,
      repeat: -1,
      yoyo: true,
      stagger: 350
    });

    // Vinheta
    this.add.rectangle(
      480, 300, 960, 600, 0x07100b, 0.12
    ).setScrollFactor(0).setDepth(9998);
  }

  updatePlayerPosition() {
    const pos = this.isoPosition(
      this.playerPosition.x,
      this.playerPosition.y
    );

    this.player.setPosition(pos.x, pos.y);
    this.player.setDepth(pos.y + 40);
  }

  update(time, delta) {
    const dt = Math.min(delta / 1000, 0.05);

    let dx = 0;
    let dy = 0;

    if (this.keys.W.isDown || this.keys.UP.isDown || this.touch.up) {
      dx--;
      dy--;
    }

    if (this.keys.S.isDown || this.keys.DOWN.isDown || this.touch.down) {
      dx++;
      dy++;
    }

    if (this.keys.A.isDown || this.keys.LEFT.isDown || this.touch.left) {
      dx--;
      dy++;
    }

    if (this.keys.D.isDown || this.keys.RIGHT.isDown || this.touch.right) {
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
