import { GoogleGenAI } from '@google/genai';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');
const MODEL = 'gemini-3.5-flash-lite';

const MAX_CYCLES = 6;
const WAIT_MS = 30000;
const BUILD_TIMEOUT = 180000;
const MAX_FILES_PER_CYCLE = 3;
const MAX_FILE_SIZE = 30000;
const MAX_TOTAL_SIZE = 90000;

if (!process.env.GEMINI_API_KEY) {
  console.error('ERRO: GEMINI_API_KEY não configurada.');
  process.exit(1);
}

if (!fs.existsSync(SRC)) {
  console.error('ERRO: pasta src não encontrada.');
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const BACKUP = path.join(
  process.env.HOME,
  'facecrato-autopilot-backups',
  stamp
);

const LOG = path.join(ROOT, 'zero-autopilot.log');

function log(message) {
  const line = `[${new Date().toLocaleString()}] ${message}`;
  console.log(line);
  fs.appendFileSync(LOG, line + '\n');
}

function getFiles(dir = SRC) {
  let result = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isSymbolicLink()) continue;

    if (entry.isDirectory()) {
      result.push(...getFiles(full));
    } else if (/\.(js|css|html)$/i.test(entry.name)) {
      result.push(full);
    }
  }

  return result;
}

function readProject() {
  const files = getFiles();
  let total = 0;
  const result = [];

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');

    if (content.length > MAX_FILE_SIZE) continue;
    if (total + content.length > MAX_TOTAL_SIZE) break;

    total += content.length;

    result.push({
      path: path.relative(ROOT, file),
      content
    });
  }

  return result;
}

function safePath(relative) {
  if (
    typeof relative !== 'string' ||
    !/^src\/[a-zA-Z0-9_./-]+\.(js|css|html)$/i.test(relative)
  ) {
    throw new Error(`Caminho não permitido: ${relative}`);
  }

  const full = path.resolve(ROOT, relative);

  if (!full.startsWith(SRC + path.sep)) {
    throw new Error('Tentativa de sair da pasta src.');
  }

  return full;
}

function parseJSON(raw) {
  const clean = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();

  return JSON.parse(clean);
}

function build() {
  log('Executando npm run build...');

  const result = spawnSync(
    'npm',
    ['run', 'build'],
    {
      cwd: ROOT,
      encoding: 'utf8',
      timeout: BUILD_TIMEOUT,
      maxBuffer: 5 * 1024 * 1024
    }
  );

  if (result.stdout) log(result.stdout);
  if (result.stderr) log(result.stderr);

  return result.status === 0;
}

async function runCycle(number) {
  log(`CICLO ${number}: analisando projeto.`);

  const project = readProject();

  const prompt = `
Você é o programador principal do jogo ZERO - AFTER THE SILENCE.

O projeto usa Phaser 3 e Vite.
Estilo: sobrevivência, isométrico 2.5D, sombrio e cinematográfico.

Analise os arquivos fornecidos e escolha melhorias concretas.
Priorize:
- corrigir bugs;
- melhorar jogabilidade e controles;
- melhorar gráficos procedurais feitos em código;
- melhorar desempenho em celular;
- melhorar interface e áudio;
- preservar funcionalidades existentes.

REGRAS:
1. Não invente APIs do Phaser.
2. Não remova funcionalidades existentes sem necessidade.
3. Não altere dependências nem configurações fora de src.
4. Não use imagens externas ou imagens geradas.
5. Não introduza funcionalidades incompletas.
6. Faça mudanças pequenas e coerentes.
7. Só altere arquivos quando houver uma melhoria real.
8. Retorne o conteúdo COMPLETO dos arquivos modificados.
9. Não execute comandos nem solicite acesso externo.
10. Se não houver melhoria segura, retorne changes vazio.

Responda SOMENTE JSON válido neste formato:
{
  "summary": "descrição do trabalho",
  "changes": [
    {
      "path": "src/caminho/arquivo.js",
      "content": "conteúdo completo do arquivo"
    }
  ]
}

No máximo ${MAX_FILES_PER_CYCLE} arquivos por ciclo.

ARQUIVOS DO PROJETO:
${JSON.stringify(project)}
`;

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: prompt,
    config: {
      responseMimeType: 'application/json'
    }
  });

  const data = parseJSON(response.text || '');

  if (!Array.isArray(data.changes)) {
    throw new Error('Resposta da IA sem lista de alterações.');
  }

  if (data.changes.length === 0) {
    log('Nenhuma alteração necessária. Encerrando.');
    return false;
  }

  if (data.changes.length > MAX_FILES_PER_CYCLE) {
    throw new Error('A IA excedeu o limite de arquivos.');
  }

  const applied = [];

  try {
    for (const change of data.changes) {
      const full = safePath(change.path);

      if (typeof change.content !== 'string') {
        throw new Error('Conteúdo inválido em ' + change.path);
      }

      if (change.content.length > MAX_FILE_SIZE) {
        throw new Error('Arquivo excedeu o limite: ' + change.path);
      }

      const exists = fs.existsSync(full);

      if (exists && fs.lstatSync(full).isSymbolicLink()) {
        throw new Error('Arquivo simbólico bloqueado.');
      }

      const backup = path.join(BACKUP, change.path);

      fs.mkdirSync(path.dirname(backup), { recursive: true });
      fs.mkdirSync(path.dirname(full), { recursive: true });

      if (exists) {
        fs.copyFileSync(full, backup);
      }

      applied.push({ full, backup, exists });

      fs.writeFileSync(full, change.content, 'utf8');
      log('Arquivo atualizado: ' + change.path);
    }

    log('Resumo da IA: ' + (data.summary || 'Sem resumo'));

    if (!build()) {
      throw new Error('A compilação falhou.');
    }

    log('BUILD APROVADO. Alterações mantidas.');
    return true;

  } catch (error) {
    log('FALHA: ' + error.message);
    log('Restaurando alterações deste ciclo.');

    for (const item of applied.reverse()) {
      if (item.exists) {
        fs.copyFileSync(item.backup, item.full);
      } else if (fs.existsSync(item.full)) {
        fs.unlinkSync(item.full);
      }
    }

    build();
    throw error;
  }
}

async function main() {
  fs.mkdirSync(BACKUP, { recursive: true });

  log('======================================');
  log('ZERO AUTOPILOT INICIADO');
  log('Modelo: ' + MODEL);
  log('Limite: ' + MAX_CYCLES + ' ciclos');
  log('======================================');

  if (!build()) {
    log('Build inicial falhou. Nenhuma alteração será feita.');
    process.exit(1);
  }

  for (let i = 1; i <= MAX_CYCLES; i++) {
    try {
      const changed = await runCycle(i);

      if (!changed) break;

    } catch (error) {
      log('Erro no ciclo: ' + error.message);
      log('Encerrando para proteger o projeto.');
      break;
    }

    if (i < MAX_CYCLES) {
      log('Aguardando 30 segundos...');
      await new Promise(resolve => setTimeout(resolve, WAIT_MS));
    }
  }

  log('ZERO AUTOPILOT FINALIZADO.');
  log('Backups: ' + BACKUP);
  log('Relatório: ' + LOG);
}

main().catch(error => {
  log('ERRO FATAL: ' + error.message);
  process.exit(1);
});
