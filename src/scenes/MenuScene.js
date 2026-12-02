import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.drawBackground();
    this.createAtmosphere();
    this.createLogo();
    this.createMenu();
    this.createFooter();

    this.input.keyboard?.on('keydown-ENTER', () => {
      this.startGame();
    });
  }

  drawBackground() {
    const bg = this.add.graphics();

    bg.fillGradientStyle(
      0x111c1a, 0x111c1a,
      0x29352d, 0x111713, 1
    );

    bg.fillRect(0, 0, 960, 600);

    // Lua
    this.add.circle(735, 150, 48, 0xb8b7a0, 0.10);
    this.add.circle(735, 150, 32, 0xd0cdb0, 0.25);

    // Montanhas
    this.add.polygon(
      0, 360,
      [0, 100, 180, -60, 340, 100, 530, -90,
       740, 100, 960, -40, 960, 300, 0, 300],
      0x26372f
    );

    // Cidade abandonada
    const buildings = [
      [30, 300, 90, 190],
      [125, 325, 110, 230],
      [260, 300, 85, 170],
      [370, 330, 120, 240],
      [525, 300, 100, 180],
      [650, 330, 130, 230],
      [810, 305, 100, 190],
      [900, 330, 90, 230]
    ];

    buildings.forEach(([x, y, w, h], index) => {
      this.add.rectangle(
        x + w / 2,
        y - h / 2,
        w,
        h,
        index % 2 ? 0x192520 : 0x202d27
      );

      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          this.add.rectangle(
            x + 15 + col * 29,
            y - h + 28 + row * 36,
            9,
            15,
            0x111a17
          );
        }
      }
    });

    // Primeiro plano
    this.add.rectangle(
      480, 520, 960, 160, 0x101713
    );

    // Estrada
    this.add.polygon(
      480, 550,
      [-100, 70, 0, -70, 100, 70],
      0x202824
    );

    // Vegetação
    for (let i = 0; i < 18; i++) {
      const x = i * 57;

      this.add.triangle(
        x, 475 + (i % 3) * 25,
        0, -70, -28, 30, 28, 30,
        i % 2 ? 0x243a2b : 0x1c3024
      );
    }
  }

  createAtmosphere() {
    this.add.rectangle(
      480, 300, 960, 600, 0x07100c, 0.30
    );

    this.particles = [];

    for (let i = 0; i < 30; i++) {
      const particle = this.add.circle(
        Phaser.Math.Between(0, 960),
        Phaser.Math.Between(0, 600),
        Phaser.Math.Between(1, 3),
        0xb4b99a,
        0.35
      );

      this.particles.push(particle);
    }

    this.tweens.add({
      targets: this.particles,
      y: '-=80',
      alpha: 0.05,
      duration: 7000,
      repeat: -1,
      yoyo: true,
      stagger: 120
    });

    this.add.rectangle(
      480, 300, 960, 600, 0x000000, 0.15
    );
  }

  createLogo() {
    this.add.text(480, 105, 'ZERO', {
      fontFamily: 'Arial',
      fontSize: '76px',
      fontStyle: 'bold',
      color: '#e4e7d9',
      stroke: '#17201b',
      strokeThickness: 5
    }).setOrigin(0.5);

    this.add.text(480, 158, 'AFTER THE SILENCE', {
      fontFamily: 'Arial',
      fontSize: '15px',
      letterSpacing: 7,
      color: '#b2bda9'
    }).setOrigin(0.5);

    this.add.rectangle(
      480, 185, 175, 2, 0x839078, 0.7
    );

    this.add.text(480, 218, 'O mundo acabou. A sobrevivência começou.', {
      fontSize: '13px',
      color: '#c1c5b9',
      fontFamily: 'Arial'
    }).setOrigin(0.5);
  }

  createMenu() {
    this.createButton(
      480, 330, 'NOVO JOGO', true,
      () => this.startGame()
    );

    this.createButton(
      480, 395, 'CONTINUAR', false,
      () => this.showMessage('Sistema de salvamento em desenvolvimento.')
    );

    this.createButton(
      480, 460, 'CONFIGURAÇÕES', false,
      () => this.openSettings()
    );
  }

  createButton(x, y, label, primary, callback) {
    const width = 250;
    const height = 47;

    const bg = this.add.rectangle(
      x, y, width, height,
      primary ? 0x536a4d : 0x18231e,
      primary ? 0.95 : 0.85
    );

    bg.setStrokeStyle(
      1,
      primary ? 0xb0bd9b : 0x667362
    );

    const text = this.add.text(x, y, label, {
      fontFamily: 'Arial',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#f0f1e8',
      letterSpacing: 2
    }).setOrigin(0.5);

    bg.setInteractive({ useHandCursor: true });

    bg.on('pointerover', () => {
      bg.setFillStyle(0x71835f, 1);
      text.setColor('#ffffff');
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(
        primary ? 0x536a4d : 0x18231e,
        primary ? 0.95 : 0.85
      );
      text.setColor('#f0f1e8');
    });

    bg.on('pointerdown', callback);
  }

  openSettings() {
    const overlay = this.add.container(0, 0);

    const shade = this.add.rectangle(
      480, 300, 960, 600, 0x000000, 0.85
    );

    const panel = this.add.rectangle(
      480, 300, 420, 280, 0x202c25
    );

    panel.setStrokeStyle(2, 0x71836b);

    const title = this.add.text(
      480, 220, 'CONFIGURAÇÕES', {
        fontSize: '25px',
        fontStyle: 'bold',
        color: '#e7e9dd'
      }
    ).setOrigin(0.5);

    const description = this.add.text(
      480, 290,
      'Áudio e controles: em desenvolvimento\n\nModo de tela:',
      {
        fontSize: '15px',
        color: '#c5cbbb',
        align: 'center',
        lineSpacing: 12
      }
    ).setOrigin(0.5);

    const fullscreen = this.add.text(
      480, 355, 'ALTERNAR TELA CHEIA', {
        fontSize: '14px',
        color: '#ffffff',
        backgroundColor: '#52684b',
        padding: { x: 15, y: 10 }
      }
    ).setOrigin(0.5).setInteractive({ useHandCursor: true });

    fullscreen.on('pointerdown', () => {
      if (this.scale.isFullscreen) {
        this.scale.stopFullscreen();
      } else {
        this.scale.startFullscreen();
      }
    });

    const close = this.add.text(
      480, 405, 'VOLTAR', {
        fontSize: '15px',
        color: '#d9dfce',
        backgroundColor: '#344438',
        padding: { x: 20, y: 9 }
      }
    ).setOrigin(0.5).setInteractive({ useHandCursor: true });

    close.on('pointerdown', () => overlay.destroy());

    overlay.add([
      shade, panel, title, description,
      fullscreen, close
    ]);
    overlay.setDepth(20000);
  }

  showMessage(message) {
    const msg = this.add.text(480, 535, message, {
      fontSize: '13px',
      color: '#ffffff',
      backgroundColor: '#202c25',
      padding: { x: 12, y: 9 }
    }).setOrigin(0.5).setDepth(30000);

    this.time.delayedCall(2500, () => msg.destroy());
  }

  createFooter() {
    this.add.text(
      480, 580,
      'ZERO PROJECT  •  SINGLE PLAYER  •  OFFLINE',
      {
        fontSize: '10px',
        color: '#849084',
        letterSpacing: 2
      }
    ).setOrigin(0.5);
  }

  startGame() {
    this.cameras.main.fadeOut(450, 0, 0, 0);

    this.time.delayedCall(450, () => {
      this.scene.start('GameScene');
    });
  }
}
