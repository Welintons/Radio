#!/data/data/com.termux/files/usr/bin/bash

set -e

PROJECT="$HOME/facecrato"

echo "=================================="
echo "       ZERO - PROJECT BUILDER"
echo "=================================="

cd "$PROJECT"

if [ ! -d ".git" ]; then
    echo "[ERRO] Repositório Git não encontrado."
    exit 1
fi

if [ -e "index.html" ] || [ -d "src" ]; then
    echo "[ERRO] Já existe uma estrutura de projeto."
    echo "Não vou sobrescrever seus arquivos."
    exit 1
fi

echo "[1/7] Criando estrutura..."

mkdir -p \
public/assets/audio/music \
public/assets/audio/player \
public/assets/audio/combat \
public/assets/audio/environment \
public/assets/audio/enemies \
public/assets/characters \
public/assets/enemies \
public/assets/maps \
public/assets/objects \
public/icons \
src/config \
src/scenes \
src/entities \
src/systems \
src/controls \
src/ui \
src/styles \
scripts \
supabase/functions \
supabase/migrations

echo "[2/7] Criando package.json..."

cat > package.json <<'EOF'
{
  "name": "zero-after-the-silence",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "phaser": "^3.90.0"
  },
  "devDependencies": {
    "vite": "^6.1.0"
  }
}
EOF

echo "[3/7] Configurando Vite..."

cat > vite.config.js <<'EOF'
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true
  }
});
EOF

cat > index.html <<'EOF'
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport"
    content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
  <meta name="theme-color" content="#101713">
  <meta name="description" content="ZERO - After the Silence">
  <title>ZERO - After the Silence</title>
</head>
<body>
  <div id="game"></div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
EOF

echo "[4/7] Criando configuração do jogo..."

cat > src/config/gameConfig.js <<'EOF'
import Phaser from 'phaser';
import GameScene from '../scenes/GameScene.js';

export const gameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#101713',
  width: 960,
  height: 600,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [GameScene],
  render: {
    antialias: true,
    pixelArt: false
  }
};
EOF

cat > src/main.js <<'EOF'
import Phaser from 'phaser';
import { gameConfig } from './config/gameConfig.js';
import './styles/game.css';

const game = new Phaser.Game(gameConfig);

window.addEventListener('beforeunload', () => {
  game.destroy(true);
});
EOF

echo "[5/7] Criando primeira cena isométrica..."

cat > src/scenes/GameScene.js <<'EOF'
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
EOF

echo "[6/7] Criando estilos..."

cat > src/styles/game.css <<'EOF'
* {
  box-sizing: border-box;
}

html, body {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #101713;
  font-family: Arial, sans-serif;
  touch-action: none;
}

#game {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

canvas {
  display: block;
  max-width: 100%;
  max-height: 100%;
}
EOF

echo "[7/7] Criando automações..."

cat > scripts/iniciar.sh <<'EOF'
#!/data/data/com.termux/files/usr/bin/bash
cd "$HOME/facecrato" || exit 1
npm run dev -- --host 0.0.0.0
EOF

cat > scripts/testar.sh <<'EOF'
#!/data/data/com.termux/files/usr/bin/bash
cd "$HOME/facecrato" || exit 1
npm run build
EOF

cat > README.md <<'EOF'
# ZERO - After the Silence

Jogo 2D isométrico de sobrevivência.

## Tecnologias
- Phaser 3
- JavaScript
- Vite

## Desenvolvimento

npm install
npm run dev

## Compilação web

npm run build
EOF

chmod +x scripts/*.sh

touch supabase/functions/.gitkeep
touch supabase/migrations/.gitkeep

echo ""
echo "===== INSTALANDO DEPENDENCIAS ====="

if command -v node >/dev/null 2>&1 &&
   command -v npm >/dev/null 2>&1; then
    npm install
else
    echo "[AVISO] Node.js ou npm não encontrado."
    echo "Instale com: pkg install nodejs-lts"
fi

echo ""
echo "=================================="
echo " ZERO - ESTRUTURA CRIADA!"
echo "=================================="
echo ""
echo "Projeto: $PROJECT"
echo ""
echo "Para iniciar:"
echo "bash scripts/iniciar.sh"
echo ""
echo "Para testar a compilacao:"
echo "bash scripts/testar.sh"
