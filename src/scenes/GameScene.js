import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');

    this.mapW = 30;
    this.mapH = 24;
    this.tileW = 64;
    this.tileH = 32;
    this.originX = 1000;
    this.originY = 80;

    this.playerPosition = { x: 15, y: 12 };
    this.speed = 4.2;
    this.health = 100;
    this.supplies = 0;
    this.kills = 0;
    this.attackCooldown = 0;
    this.damageCooldown = 0;
    this.gameOver = false;
    this.touch = {};
    this.facing = { x: 1, y: 0 };
  }

  create() {
    this.enemies = [];
    this.pickups = [];
    this.obstacles = [];
    this.keys = this.input.keyboard.addKeys(
      'W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE,ENTER'
    );

    this.createWorld();
    this.createPlayer();
    this.createEnemies();
    this.createPickups();
    this.createExtraction();
    this.createHUD();
    this.createControls();
    this.createAudio();

    this.cameras.main.setBounds(0, 0, 2100, 1150);
    this.cameras.main.startFollow(
      this.player, true, 0.08, 0.08
    );
    this.cameras.main.setZoom(0.95);

    this.input.on('pointerdown', () => this.unlockAudio());

    this.events.once('shutdown', () => {
      if (this.audioContext) {
        this.audioContext.close().catch(() => {});
      }
    });

    this.showMessage('ENCONTRE 5 SUPRIMENTOS E ALCANCE A EXTRAÇÃO');
  }

  random(x, y, seed = 0) {
    const n = Math.sin(
      x * 127.1 + y * 311.7 + seed * 74.7
    ) * 43758.5453;

    return n - Math.floor(n);
  }

  iso(x, y) {
    return {
      x: this.originX + (x - y) * 32,
      y: this.originY + (x + y) * 16
    };
  }

  createWorld() {
    for (let y = 0; y < this.mapH; y++) {
      for (let x = 0; x < this.mapW; x++) {
        const p = this.iso(x, y);
        const r = this.random(x, y);

        const road = Math.abs(
          y - 12 - Math.sin(x * 0.22) * 1.5
        ) < 1.7;

        const color = road
          ? (r > 0.5 ? 0x393b35 : 0x30342f)
          : (r > 0.8 ? 0x536047 :
             r > 0.48 ? 0x46583e : 0x394b37);

        const tile = this.add.polygon(
          p.x, p.y,
          [0, -16, 32, 0, 0, 16, -32, 0],
          color
        );

        tile.setStrokeStyle(1, 0x29372c, 0.45);
        tile.setDepth(p.y);

        if (road && r > 0.55) {
          const crack = this.add.graphics();
          crack.lineStyle(2, 0x171b18, 0.65);
          crack.beginPath();
          crack.moveTo(p.x - 10, p.y - 5);
          crack.lineTo(p.x - 3, p.y + 2);
          crack.lineTo(p.x + 7, p.y + 7);
          crack.strokePath();
          crack.setDepth(p.y + 1);
        } else if (!road && r > 0.68) {
          this.createGrass(p, r);
        }

        if (!road && r > 0.93) {
          this.createTree(p, r);
        } else if (!road && r < 0.035) {
          this.createRock(p);
        }
      }
    }

    this.createBuildings();
    this.createWrecks();
  }

  createGrass(p, r) {
    const g = this.add.graphics();

    g.lineStyle(2, 0x829064, 0.6);
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(p.x - 5, p.y - 10);
    g.moveTo(p.x, p.y);
    g.lineTo(p.x + 5, p.y - 9);
    g.moveTo(p.x, p.y);
    g.lineTo(p.x + 10, p.y - 6);
    g.strokePath();

    g.setDepth(p.y + 2);
  }

  createTree(p, r) {
    const s = 0.8 + r * 0.5;
    const tree = this.add.container(p.x, p.y);

    tree.add([
      this.add.ellipse(0, 0, 48*s, 18*s, 0x10150f, 0.4),
      this.add.rectangle(0, -24*s, 10*s, 36*s, 0x493627),
      this.add.circle(0, -50*s, 24*s, 0x203b29),
      this.add.circle(-15*s, -45*s, 16*s, 0x304d30),
      this.add.circle(15*s, -47*s, 17*s, 0x385b36),
      this.add.circle(-3*s, -64*s, 14*s, 0x526b43)
    ]);

    tree.setDepth(p.y + 25);
  }

  createRock(p) {
    const rock = this.add.container(p.x, p.y);

    rock.add([
      this.add.ellipse(0, 0, 35, 13, 0x10140f, 0.35),
      this.add.ellipse(-3, -8, 24, 16, 0x69685e),
      this.add.ellipse(-7, -12, 10, 6, 0x929083, 0.5),
      this.add.ellipse(9, -5, 9, 7, 0x464b42)
    ]);

    rock.setDepth(p.y + 4);
  }

  createBuildings() {
    this.building(6, 7, 1);
    this.building(24, 7, 1.15);
    this.building(6, 20, 0.9);
    this.building(24, 21, 0.95);
  }

  building(x, y, scale) {
    const p = this.iso(x, y);
    const w = 80 * scale;
    const h = 65 * scale;
    const b = this.add.container(p.x, p.y);

    b.add([
      this.add.ellipse(0, 0, w+30, 26, 0x000000, 0.35),
      this.add.rectangle(0, -h/2, w, h, 0x65675f),
      this.add.rectangle(-w/2+5, -h/2, 10, h, 0x858174),
      this.add.rectangle(w/2-5, -h/2, 10, h, 0x414941),
      this.add.rectangle(0, -h-2, w+8, 12, 0x454d45),
      this.add.rectangle(-12, -h/2, 18, 24, 0x202924),
      this.add.rectangle(20, -h/2, 18, 24, 0x252a25),
      this.add.rectangle(0, -8, 14, 23, 0x292d28)
    ]);

    b.setDepth(p.y + 30);
  }

  createWrecks() {
    this.wreck(18, 10);
    this.wreck(9, 18);
  }

  wreck(x, y) {
    const p = this.iso(x, y);
    const car = this.add.container(p.x, p.y);

    car.add([
      this.add.ellipse(0, 0, 78, 26, 0x000000, 0.4),
      this.add.rectangle(0, -12, 62, 24, 0x414940),
      this.add.rectangle(0, -27, 38, 18, 0x5d675d),
      this.add.rectangle(0, -27, 29, 12, 0x25312d),
      this.add.circle(-23, -1, 7, 0x171a18),
      this.add.circle(23, -1, 7, 0x171a18),
      this.add.rectangle(-25, -15, 5, 5, 0x9b4e37)
    ]);

    car.setDepth(p.y + 12);
  }

  createPlayer() {
    this.player = this.add.container(0, 0);

    const shadow = this.add.ellipse(
      0, 0, 35, 15, 0x000000, 0.48
    );

    const backpack = this.add.rectangle(
      -12, -27, 13, 23, 0x66503a
    );

    const legs = this.add.container(0, -8, [
      this.add.rectangle(-6, 0, 8, 17, 0x343a31),
      this.add.rectangle(6, 0, 8, 17, 0x343a31)
    ]);

    const body = this.add.ellipse(
      0, -27, 24, 32, 0x455a40
    );

    const vest = this.add.rectangle(
      3, -27, 12, 23, 0x77704d
    );

    const head = this.add.circle(
      0, -49, 9, 0xb98c6b
    );

    const hair = this.add.arc(
      0, -51, 9, 180, 360, false, 0x27251f
    );

    const weapon = this.add.rectangle(
      16, -28, 4, 26, 0x302e28
    );

    this.player.add([
      shadow, backpack, legs, body, vest, head, hair, weapon
    ]);

    this.playerParts = { legs, body, weapon };
    this.updatePlayerPosition();
  }

  createEnemies() {
    const positions = [
      [3,4], [27,4], [4,17], [27,17],
      [11,4], [20,20], [2,12], [28,12],
      [14,3], [17,22], [8,22], [22,3]
    ];

    positions.forEach(([x,y], i) => {
      const p = this.iso(x,y);
      const enemy = this.add.container(p.x,p.y);

      enemy.add([
        this.add.ellipse(0,0,34,14,0x000000,0.45),
        this.add.rectangle(-5,-12,9,17,0x343c30),
        this.add.rectangle(6,-12,9,17,0x343c30),
        this.add.ellipse(0,-28,24,31,0x526044),
        this.add.circle(0,-49,10,0x829078),
        this.add.circle(-4,-51,2,0xb5bd87),
        this.add.circle(4,-51,2,0xb5bd87),
        this.add.arc(0,-43,5,0,180,false,0x251e1b)
      ]);

      enemy.setDepth(p.y + 40);

      this.enemies.push({
        object: enemy,
        x, y,
        alive: true,
        speed: 0.75 + (i % 4) * 0.1,
        wobble: i * 1.7
      });
    });
  }

  createPickups() {
    const positions = [
      [11,8], [21,13], [5,14], [17,19], [25,10]
    ];

    positions.forEach(([x,y], i) => {
      const p = this.iso(x,y);
      const item = this.add.container(p.x,p.y);

      item.add([
        this.add.ellipse(0,0,30,12,0x000000,0.35),
        this.add.rectangle(0,-12,20,22,0x9a7546),
        this.add.rectangle(0,-24,20,5,0xc0a26a),
        this.add.rectangle(0,-12,4,15,0x5c4930)
      ]);

      item.setDepth(p.y + 10);

      this.tweens.add({
        targets: item,
        y: item.y - 5,
        duration: 800 + i * 70,
        yoyo: true,
        repeat: -1
      });

      this.pickups.push({
        object: item,
        x, y,
        collected: false
      });
    });
  }

  createExtraction() {
    this.extractionPosition = { x: 27, y: 20 };
    const p = this.iso(27,20);

    const zone = this.add.container(p.x,p.y);

    zone.add([
      this.add.ellipse(0,0,100,48,0x193b2c,0.65),
      this.add.ellipse(0,-2,74,33,0x58a66d,0.45),
      this.add.circle(0,-13,9,0x9ce2a5,0.85)
    ]);

    zone.setDepth(p.y + 5);

    this.tweens.add({
      targets: zone,
      alpha: 0.55,
      duration: 750,
      yoyo: true,
      repeat: -1
    });

    this.add.text(
      p.x, p.y - 48, 'EXTRAÇÃO',
      {
        fontSize: '12px',
        color: '#a6edb1',
        backgroundColor: '#102017cc',
        padding: { x: 7, y: 4 }
      }
    ).setOrigin(0.5).setDepth(p.y + 10);
  }

  createHUD() {
    this.hud = this.add.container(0,0).setScrollFactor(0);
    this.hud.setDepth(10000);

    const panel = this.add.rectangle(
      125, 64, 220, 112, 0x101a15, 0.86
    );

    panel.setStrokeStyle(1,0x73826d,0.7);

    this.hud.add(panel);

    this.hud.add(this.add.text(
      28, 20, 'ZERO',
      { fontSize:'26px', fontStyle:'bold', color:'#e5e9dc' }
    ));

    this.hud.add(this.add.text(
      30, 50, 'SOBREVIVENTE 01',
      { fontSize:'10px', color:'#a9b7a5' }
    ));

    this.hud.add(this.add.text(
      30, 75, 'VIDA',
      { fontSize:'10px', color:'#e4e4d5' }
    ));

    this.healthBack = this.add.rectangle(
      112, 96, 150, 9, 0x303a31
    );

    this.healthBar = this.add.rectangle(
      37, 96, 148, 6, 0x9e4c3e
    ).setOrigin(0,0.5);

    this.hud.add([this.healthBack,this.healthBar]);

    this.supplyText = this.add.text(
      30, 115, 'SUPRIMENTOS: 0 / 5',
      { fontSize:'11px', color:'#d9dfcf' }
    );

    this.hud.add(this.supplyText);

    this.statusText = this.add.text(
      480, 25, '',
      {
        fontSize:'13px',
        color:'#e4e9d8',
        backgroundColor:'#111a15cc',
        padding:{x:12,y:8}
      }
    ).setOrigin(0.5);

    this.statusText.setScrollFactor(0);
    this.statusText.setDepth(10001);

    this.add.text(
      480, 570, 'WASD / SETAS  •  ATAQUE: ESPAÇO', 
      {
        fontSize:'11px',
        color:'#c3cbbd',
        backgroundColor:'#111a15dd',
        padding:{x:12,y:6}
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(10001);
  }

  createControls() {
    const buttons = [
      { key:'up', label:'▲', x:110, y:395 },
      { key:'down', label:'▼', x:110, y:515 },
      { key:'left', label:'◀', x:50, y:455 },
      { key:'right', label:'▶', x:170, y:455 }
    ];

    buttons.forEach(b => {
      const btn = this.add.text(b.x, b.y, b.label, {
        fontSize:'28px',
        color:'#ffffff',
        backgroundColor:'#18271fee',
        padding:{x:14,y:10}
      }).setOrigin(0.5);

      btn.setScrollFactor(0).setDepth(10002);
      btn.setInteractive();

      btn.on('pointerdown', (pointer) => {
        if (pointer.event) pointer.event.preventDefault();
        this.touch[b.key] = true;
        btn.setBackgroundColor('#2c4638ee');
        this.unlockAudio();
      });

      btn.on('pointerup', () => {
        this.touch[b.key] = false;
        btn.setBackgroundColor('#18271fee');
      });

      btn.on('pointerout', () => {
        this.touch[b.key] = false;
        btn.setBackgroundColor('#18271fee');
      });
    });

    const attack = this.add.text(
      850, 465, 'ATACAR',
      {
        fontSize:'16px',
        fontStyle:'bold',
        color:'#ffffff',
        backgroundColor:'#733d32ee',
        padding:{x:20,y:20}
      }
    ).setOrigin(0.5);

    attack.setScrollFactor(0).setDepth(10002);
    attack.setInteractive();

    attack.on('pointerdown', (pointer) => {
      if (pointer.event) pointer.event.preventDefault();
      attack.setBackgroundColor('#944e41ee');
      this.unlockAudio();
      this.attack();
    });

    attack.on('pointerup', () => {
      attack.setBackgroundColor('#733d32ee');
    });

    attack.on('pointerout', () => {
      attack.setBackgroundColor('#733d32ee');
    });
  }

  createAudio() {
    this.audioContext = null;
    this.audioUnlocked = false;
    this.lastAmbient = 0;
  }

  unlockAudio() {
    if (this.audioUnlocked) return;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      if (!this.audioContext) {
        this.audioContext = new AudioCtx();
      }
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
      this.audioUnlocked = true;
      this.playTone(180, 0.12, 'sine', 0.035);
    } catch (e) {
      console.warn('Áudio indisponível:', e);
    }
  }

  playTone(freq, duration, type='sine', volume=0.04) {
    if (!this.audioContext) return;

    try {
      const ctx = this.audioContext;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001, ctx.currentTime + duration
      );

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {}
  }

  showMessage(message) {
    this.statusText.setText(message);
    this.tweens.killTweensOf(this.statusText);
    this.statusText.setAlpha(1);

    this.tweens.add({
      targets: this.statusText,
      alpha: 0.25,
      delay: 2600,
      duration: 700,
      yoyo: false
    });
  }

  updatePlayerPosition() {
    const p = this.iso(
      this.playerPosition.x,
      this.playerPosition.y
    );

    this.player.setPosition(p.x, p.y);
    this.player.setDepth(p.y + 45);
  }

  movePlayer(dx, dy, dt) {
    if (dx === 0 && dy === 0) {
      this.playerParts.legs.setRotation(0);
      return;
    }

    const length = Math.hypot(dx, dy);
    const ndx = dx / length;
    const ndy = dy / length;

    this.facing = { x: ndx, y: ndy };

    const nx = Phaser.Math.Clamp(
      this.playerPosition.x + ndx * this.speed * dt,
      0.5, this.mapW - 0.5
    );

    const ny = Phaser.Math.Clamp(
      this.playerPosition.y + ndy * this.speed * dt,
      0.5, this.mapH - 0.5
    );

    this.playerPosition.x = nx;
    this.playerPosition.y = ny;

    this.playerParts.legs.setRotation(
      Math.sin(this.time.now * 0.018) * 0.15
    );

    this.updatePlayerPosition();
  }

  attack() {
    if (this.gameOver || this.attackCooldown > 0) return;

    this.attackCooldown = 400;

    this.playTone(95, 0.13, 'sawtooth', 0.07);

    const slash = this.add.circle(
      this.player.x + this.facing.x * 38,
      this.player.y - 23 + this.facing.y * 25,
      29, 0xd9d5a3, 0.35
    );

    slash.setDepth(this.player.depth + 2);

    this.tweens.add({
      targets: slash,
      alpha: 0,
      scale: 1.8,
      duration: 160,
      onComplete: () => slash.destroy()
    });

    let hit = false;

    this.enemies.forEach(enemy => {
      if (!enemy.alive) return;

      const dx = enemy.x - this.playerPosition.x;
      const dy = enemy.y - this.playerPosition.y;
      const distance = Math.hypot(dx, dy);

      const facingDot =
        dx * this.facing.x + dy * this.facing.y;

      if (distance < 2.8 && facingDot > -0.3) {
        enemy.alive = false;
        enemy.object.destroy();
        this.kills++;
        hit = true;
      }
    });

    if (hit) {
      this.playTone(65, 0.2, 'triangle', 0.08);
      this.showMessage('INFECTADO ELIMINADO');
    }
  }

  updateEnemies(dt) {
    this.enemies.forEach(enemy => {
      if (!enemy.alive) return;

      const dx = this.playerPosition.x - enemy.x;
      const dy = this.playerPosition.y - enemy.y;
      const distance = Math.hypot(dx, dy);

      if (distance > 0.01) {
        enemy.x += dx / distance * enemy.speed * dt;
        enemy.y += dy / distance * enemy.speed * dt;
      }

      const p = this.iso(enemy.x, enemy.y);

      enemy.object.setPosition(p.x, p.y);
      enemy.object.setDepth(p.y + 40);

      enemy.object.rotation =
        Math.sin(this.time.now * 0.004 + enemy.wobble) * 0.035;

      if (distance < 0.9 && this.damageCooldown <= 0) {
        this.health = Math.max(0, this.health - 12);
        this.damageCooldown = 900;

        this.playTone(55, 0.22, 'sawtooth', 0.08);
        this.cameras.main.shake(150, 0.01);
        this.updateHUD();

        const flash = this.add.rectangle(480, 300, 960, 600, 0x9e4c3e, 0.25).setScrollFactor(0).setDepth(15000);
        this.tweens.add({
          targets: flash,
          alpha: 0,
          duration: 200,
          onComplete: () => flash.destroy()
        });

        if (this.health <= 0) {
          this.endGame(false);
        }
      }
    });
  }

  collectItems() {
    this.pickups.forEach(item => {
      if (item.collected) return;

      const distance = Math.hypot(
        item.x - this.playerPosition.x,
        item.y - this.playerPosition.y
      );

      if (distance < 1.25) {
        item.collected = true;
        item.object.destroy();
        this.supplies++;

        this.playTone(620, 0.16, 'sine', 0.055);
        this.updateHUD();
        this.showMessage('SUPRIMENTO COLETADO');

        if (this.supplies === 5) {
          this.showMessage('TODOS OS SUPRIMENTOS! VÁ À EXTRAÇÃO!');
        }
      }
    });
  }

  updateHUD() {
    this.healthBar.width = 148 * Math.max(0, this.health) / 100;
    this.supplyText.setText(
      `SUPRIMENTOS: ${this.supplies} / 5`
    );
  }

  checkExtraction() {
    if (this.supplies < 5) return;

    const d = Math.hypot(
      this.playerPosition.x - this.extractionPosition.x,
      this.playerPosition.y - this.extractionPosition.y
    );

    if (d < 1.7) {
      this.endGame(true);
    }
  }

  endGame(won) {
    if (this.gameOver) return;

    this.gameOver = true;
    this.touch = {};

    const shade = this.add.rectangle(
      480, 300, 960, 600, 0x080d0a, 0.88
    );

    shade.setScrollFactor(0).setDepth(20000);

    const title = this.add.text(
      480, 210,
      won ? 'SOBREVIVENTE' : 'FIM DA LINHA',
      {
        fontSize: '46px',
        fontStyle: 'bold',
        color: won ? '#c6e2ae' : '#d78b78'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(20001);

    const details = this.add.text(
      480, 290,
      won
        ? 'Você conseguiu escapar.\nA humanidade ainda tem uma chance.'
        : 'Você foi dominado pelos infectados.\nA cidade ficou em silêncio novamente.',
      {
        fontSize: '18px',
        color: '#d9dfd1',
        align: 'center',
        lineSpacing: 10
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(20001);

    const stats = this.add.text(
      480, 380,
      `SUPRIMENTOS: ${this.supplies}/5     ELIMINAÇÕES: ${this.kills}`,
      {
        fontSize: '14px',
        color: '#b7c1b0'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(20001);

    const restart = this.add.text(
      480, 460, 'JOGAR NOVAMENTE',
      {
        fontSize: '17px',
        color: '#ffffff',
        backgroundColor: '#536c4c',
        padding: { x: 25, y: 15 }
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(20002);

    restart.setInteractive({ useHandCursor: true });
    restart.on('pointerdown', () => {
      this.scene.restart();
    });

    const menu = this.add.text(
      480, 525, 'MENU PRINCIPAL',
      {
        fontSize: '14px',
        color: '#d0d8ca'
      }
    ).setOrigin(0.5).setScrollFactor(0).setDepth(20002);

    menu.setInteractive({ useHandCursor: true });
    menu.on('pointerdown', () => {
      this.scene.start('MenuScene');
    });

    this.playTone(won ? 520 : 75, 0.7, 'sine', 0.06);
  }

  update(time, delta) {
    if (this.gameOver) return;

    const dt = Math.min(delta / 1000, 0.05);

    this.attackCooldown = Math.max(
      0, this.attackCooldown - delta
    );

    this.damageCooldown = Math.max(
      0, this.damageCooldown - delta
    );

    let inputX = 0;
    let inputY = 0;

    const up = this.keys.W.isDown || this.keys.UP.isDown || this.touch.up;
    const down = this.keys.S.isDown || this.keys.DOWN.isDown || this.touch.down;
    const left = this.keys.A.isDown || this.keys.LEFT.isDown || this.touch.left;
    const right = this.keys.D.isDown || this.keys.RIGHT.isDown || this.touch.right;

    if (up) inputY -= 1;
    if (down) inputY += 1;
    if (left) inputX -= 1;
    if (right) inputX += 1;

    let moveX = 0;
    let moveY = 0;

    if (inputX !== 0 || inputY !== 0) {
      moveX = inputX * 0.7071 + inputY * 0.7071;
      moveY = -inputX * 0.7071 + inputY * 0.7071;
    }

    this.movePlayer(moveX, moveY, dt);

    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) {
      this.unlockAudio();
      this.attack();
    }

    this.updateEnemies(dt);
    this.collectItems();
    this.checkExtraction();

    if (this.audioContext && time - this.lastAmbient > 3500) {
      this.lastAmbient = time;
      this.playTone(65 + Math.random()*25, 0.8, 'sine', 0.012);
    }
  }
}
