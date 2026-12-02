import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    const g = this.add.graphics();

    g.fillGradientStyle(
      0x101916, 0x101916,
      0x354137, 0x172019, 1
    );
    g.fillRect(0, 0, 960, 600);

    // Lua
    this.add.circle(755, 130, 66, 0xc2c4a7, 0.08);
    this.add.circle(755, 130, 43, 0xd4d3b5, 0.19);

    // Silhueta da cidade
    const buildings = [
      [0, 310, 100, 230], [105, 340, 110, 260],
      [225, 300, 90, 200], [330, 350, 120, 260],
      [470, 315, 100, 220], [580, 345, 125, 270],
      [720, 305, 100, 230], [835, 335, 125, 260]
    ];

    buildings.forEach(([x, y, w, h], i) => {
      this.add.rectangle(
        x + w / 2, y - h / 2, w, h,
        i % 2 ? 0x1a2822 : 0x202d26
      );

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 3; c++) {
          this.add.rectangle(
            x + 17 + c * 29,
            y - h + 35 + r * 43,
            10, 17, 0x0c1511
          );
        }
      }
    });

    // Primeiro plano
    this.add.rectangle(480, 510, 960, 180, 0x101813);

    for (let i = 0; i < 25; i++) {
      const x = i * 42;

      this.add.triangle(
        x, 490 + (i % 3) * 20,
        0, -60, -25, 25, 25, 25,
        i % 2 ? 0x263d2b : 0x1d3023
      );
    }

    // Névoa
    for (let i = 0; i < 22; i++) {
      const p = this.add.circle(
        Phaser.Math.Between(0, 960),
        Phaser.Math.Between(200, 580),
        Phaser.Math.Between(1, 3),
        0xc4c9b5,
        0.28
      );

      this.tweens.add({
        targets: p,
        y: p.y - Phaser.Math.Between(30, 100),
        alpha: 0.04,
        duration: Phaser.Math.Between(4000, 8000),
        repeat: -1,
        yoyo: true
      });
    }

    this.add.text(480, 105, 'ZERO', {
      fontFamily: 'Arial',
      fontSize: '88px',
      fontStyle: 'bold',
      color: '#e7e9dc',
      stroke: '#172019',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(480, 166, 'AFTER THE SILENCE', {
      fontSize: '15px',
      color: '#b9c3ae',
      letterSpacing: 8
    }).setOrigin(0.5);

    this.add.rectangle(480, 196, 180, 2, 0x849276, 0.7);

    this.add.text(
      480, 233,
      'O mundo acabou. Você ainda não.',
      {
        fontSize: '16px',
        color: '#d2d4c8'
      }
    ).setOrigin(0.5);

    this.button(480, 340, 'INICIAR SOBREVIVÊNCIA', true, () => {
      this.scene.start('GameScene');
    });

    this.button(480, 405, 'COMO JOGAR', false, () => {
      this.showInstructions();
    });

    this.add.text(
      480, 565,
      'SINGLE PLAYER  •  OFFLINE  •  ZERO PROJECT',
      {
        fontSize: '11px',
        color: '#89978a',
        letterSpacing: 2
      }
    ).setOrigin(0.5);
  }

  button(x, y, label, primary, callback) {
    const bg = this.add.rectangle(
      x, y, 300, 48,
      primary ? 0x536c4c : 0x18251e,
      0.96
    );

    bg.setStrokeStyle(1, 0x89977d);

    const text = this.add.text(x, y, label, {
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#f0f1e9',
      letterSpacing: 2
    }).setOrigin(0.5);

    bg.setInteractive({ useHandCursor: true });

    bg.on('pointerover', () => {
      bg.setFillStyle(0x72865d);
    });

    bg.on('pointerout', () => {
      bg.setFillStyle(primary ? 0x536c4c : 0x18251e);
    });

    bg.on('pointerdown', callback);
  }

  showInstructions() {
    const overlay = this.add.container(0, 0);

    const shade = this.add.rectangle(
      480, 300, 960, 600, 0x000000, 0.88
    );

    const panel = this.add.rectangle(
      480, 300, 490, 340, 0x202e25
    );

    panel.setStrokeStyle(2, 0x78876d);

    const title = this.add.text(
      480, 155, 'SOBREVIVÊNCIA', {
        fontSize: '27px',
        color: '#e6e9dc',
        fontStyle: 'bold'
      }
    ).setOrigin(0.5);

    const info = this.add.text(
      480, 275,
      'CONTROLES\n\nWASD ou setas: movimentar\nBotão de ataque: eliminar infectados\n\nMISSÃO\n\nColete 5 suprimentos.\nChegue à zona de extração.\nNão deixe sua vida chegar a zero.',
      {
        fontSize: '15px',
        color: '#d0d6c9',
        align: 'center',
        lineSpacing: 6
      }
    ).setOrigin(0.5);

    const close = this.add.text(
      480, 415, 'VOLTAR', {
        fontSize: '15px',
        color: '#ffffff',
        backgroundColor: '#536c4c',
        padding: { x: 22, y: 12 }
      }
    ).setOrigin(0.5).setInteractive({ useHandCursor: true });

    close.on('pointerdown', () => overlay.destroy());

    overlay.add([shade, panel, title, info, close]);
    overlay.setDepth(1000);
  }
}
