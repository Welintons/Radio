import { elemento, mostrarAviso } from '../sistema/elementos-html.js';
import { atualizarPlayer } from '../radios/exibir-radios.js';

export function criarReprodutor(estado) {
  const audio = elemento('audioPlayer');

  function atualizar() {
    atualizarPlayer(estado);
  }

  function lerMetadados(dados) {
    if (!dados) return '';

    const fonte = dados.icestats?.source;

    if (fonte) {
      const item = Array.isArray(fonte) ? fonte[0] : fonte;

      return item?.title ||
        item?.yp_currently_playing ||
        '';
    }

    const titulo =
      dados.songtitle ||
      dados.currentSong ||
      dados.song ||
      '';

    return typeof titulo === 'string' ? titulo : '';
  }

  async function atualizarMetadados() {
    const url = estado.atual?.metadata?.url;

    if (!url) {
      elemento('trackInfo').textContent = 'Rádio ao vivo';
      return;
    }

    try {
      const resposta = await fetch(url, { cache: 'no-store' });

      if (!resposta.ok) return;

      const dados = await resposta.json();
      const titulo = lerMetadados(dados);

      elemento('trackInfo').textContent =
        titulo || 'Rádio ao vivo';
    } catch {
      elemento('trackInfo').textContent = 'Rádio ao vivo';
    }
  }

  function iniciarMetadados() {
    clearInterval(estado.temporizadorMetadados);

    elemento('trackInfo').textContent = 'Rádio ao vivo';

    atualizarMetadados();

    estado.temporizadorMetadados = setInterval(
      atualizarMetadados,
      30000
    );
  }

  async function tocar(radio) {
    if (!radio?.stream) {
      mostrarAviso('Endereço da transmissão não encontrado.');
      return;
    }

    if (estado.atual?.id === radio.id) {
      await alternar();
      return;
    }

    estado.atual = radio;
    estado.tocando = false;

    audio.pause();
    audio.src = radio.stream;
    audio.load();

    elemento('playerStatus').textContent =
      'Conectando à emissora...';



    atualizar();
    iniciarMetadados();

    try {
      await audio.play();

      estado.tocando = true;

      elemento('playerStatus').textContent =
        'Conectado · Transmissão ao vivo';
    } catch (erro) {
      estado.tocando = false;

      elemento('playerStatus').textContent =
        'Não foi possível conectar. Tente novamente.';

      mostrarAviso('Falha ao iniciar a transmissão.');
    }

    atualizar();
  }

  async function alternar() {
    if (!estado.atual) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    try {
      elemento('playerStatus').textContent = 'Reconectando...';

      await audio.play();

      estado.tocando = true;

      elemento('playerStatus').textContent =
        'Conectado · Transmissão ao vivo';
    } catch {
      estado.tocando = false;

      elemento('playerStatus').textContent =
        'Falha na conexão.';

      mostrarAviso('Não foi possível reproduzir.');
    }

    atualizar();
  }

  function registrarEventosAudio() {
    audio.addEventListener('playing', () => {
      estado.tocando = true;

      elemento('playerStatus').textContent =
        'Conectado · Transmissão ao vivo';

      atualizar();
    });

    audio.addEventListener('pause', () => {
      estado.tocando = false;
      atualizar();
    });

    audio.addEventListener('error', () => {
      estado.tocando = false;

      elemento('playerStatus').textContent =
        'Erro ao carregar a transmissão.';

      atualizar();
    });
  }

  registrarEventosAudio();

  return { tocar, alternar };
}
