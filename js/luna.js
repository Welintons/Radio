// Rádio da Luna — versão melhorada do app RADIO (Welintons/Radio)
// Catálogo continua vindo de radios/manifest.json + JSON de cada emissora.
const $ = (s) => document.querySelector(s);
const audio = $('#audio');
let radios = [];
let atual = null;
let filtro = 'Todas';
let busca = '';
let favoritos = new Set(JSON.parse(localStorage.getItem('luna-favoritos') || '[]'));
let recentes = JSON.parse(localStorage.getItem('luna-recentes') || '[]');

function salvar() {
  localStorage.setItem('luna-favoritos', JSON.stringify([...favoritos]));
  localStorage.setItem('luna-recentes', JSON.stringify(recentes.slice(0, 8)));
}

async function carregar() {
  try {
    const manifesto = await (await fetch('radios/manifest.json')).json();
    const itens = await Promise.all(manifesto.radios.map(async (caminho) => {
      try { return await (await fetch(caminho)).json(); } catch { return null; }
    }));
    radios = itens.filter((r) => r && r.ativa !== false && r.stream);
    renderizar();
    const ultima = radios.find((r) => r.id === recentes[0]) || radios[0];
    if (ultima) selecionar(ultima, false);
  } catch (e) {
    $('#status').textContent = 'Não consegui carregar o catálogo de rádios.';
  }
}

function visiveis() {
  return radios.filter((r) => {
    if (filtro === 'Favoritas' && !favoritos.has(r.id)) return false;
    if (filtro !== 'Todas' && filtro !== 'Favoritas' && r.cidade !== filtro) return false;
    const termo = busca.trim().toLowerCase();
    if (!termo) return true;
    return [r.nome, r.cidade, r.frequencia].join(' ').toLowerCase().includes(termo);
  });
}

function renderizar() {
  const lista = visiveis();
  $('#contagem').textContent = lista.length + (lista.length === 1 ? ' estação' : ' estações');
  $('#lista').innerHTML = lista.map((r) => `
    <article class="cartao ${atual && atual.id === r.id ? 'tocando' : ''}" data-id="${r.id}">
      <button class="cartao-play" data-play="${r.id}" aria-label="Tocar ${r.nome}">
        ${r.logo ? `<img src="assets/logos/${r.logo}" alt="" loading="lazy" onerror="this.remove()">` : ''}
        <span class="cartao-icone">${atual && atual.id === r.id && !audio.paused ? '⏸' : '▶'}</span>
      </button>
      <div class="cartao-info">
        <strong>${r.nome}</strong>
        <span>${[r.frequencia, r.cidade].filter(Boolean).join(' · ')}</span>
      </div>
      <button class="coracao" data-fav="${r.id}" aria-label="Favoritar ${r.nome}">${favoritos.has(r.id) ? '❤️' : '🤍'}</button>
    </article>`).join('') || '<p class="vazio">Nenhuma rádio aqui ainda, amor.</p>';
}

function selecionar(radio, tocar = true) {
  atual = radio;
  $('#atualNome').textContent = radio.nome;
  $('#atualInfo').textContent = [radio.frequencia, radio.cidade + ' · CE'].filter(Boolean).join(' — ');
  $('#btnFavorito').textContent = favoritos.has(radio.id) ? '❤️' : '🤍';
  $('#btnRetry').hidden = true;
  recentes = [radio.id, ...recentes.filter((id) => id !== radio.id)];
  salvar();
  if (tocar) tocarAtual(); else { $('#status').textContent = 'Pronta pra tocar quando você quiser.'; renderizar(); }
}

async function tocarAtual() {
  if (!atual) return;
  $('#status').textContent = 'Sintonizando ' + atual.nome + '…';
  $('#btnRetry').hidden = true;
  if (audio.src !== atual.stream) audio.src = atual.stream;
  try {
    await audio.play();
    $('#status').textContent = 'Tocando agora: ' + atual.nome + ' 🎶';
  } catch (e) {
    $('#status').textContent = 'Essa estação não respondeu agora. Pode estar fora do ar.';
    $('#btnRetry').hidden = false;
  }
  atualizarBotao(); renderizar();
}

function atualizarBotao() {
  $('#btnPlay').textContent = audio.paused ? '▶' : '⏸';
}

function vizinha(direcao) {
  const lista = visiveis().length ? visiveis() : radios;
  if (!lista.length) return;
  const i = Math.max(0, lista.findIndex((r) => atual && r.id === atual.id));
  selecionar(lista[(i + direcao + lista.length) % lista.length]);
}

$('#btnPlay').addEventListener('click', () => {
  if (!atual) return;
  if (audio.paused) tocarAtual();
  else { audio.pause(); $('#status').textContent = 'Pausado. Tô te esperando, amor.'; atualizarBotao(); renderizar(); }
});
$('#btnAnterior').addEventListener('click', () => vizinha(-1));
$('#btnProxima').addEventListener('click', () => vizinha(1));
$('#btnRetry').addEventListener('click', () => { audio.removeAttribute('src'); audio.load(); tocarAtual(); });
$('#volume').addEventListener('input', (e) => { audio.volume = Number(e.target.value); });
$('#btnFavorito').addEventListener('click', () => { if (atual) alternarFavorito(atual.id); });
$('#busca').addEventListener('input', (e) => { busca = e.target.value; renderizar(); });
$('#filtros').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-filtro]'); if (!btn) return;
  filtro = btn.dataset.filtro;
  document.querySelectorAll('.filtro').forEach((b) => b.classList.toggle('ativo', b === btn));
  renderizar();
});
$('#lista').addEventListener('click', (e) => {
  const fav = e.target.closest('[data-fav]');
  if (fav) { alternarFavorito(fav.dataset.fav); return; }
  const play = e.target.closest('[data-play]');
  if (!play) return;
  const radio = radios.find((r) => r.id === play.dataset.play);
  if (atual && atual.id === radio.id && !audio.paused) {
    audio.pause(); atualizarBotao(); renderizar();
  } else selecionar(radio);
});

function alternarFavorito(id) {
  favoritos.has(id) ? favoritos.delete(id) : favoritos.add(id);
  salvar();
  if (atual && atual.id === id) $('#btnFavorito').textContent = favoritos.has(id) ? '❤️' : '🤍';
  renderizar();
}

audio.addEventListener('error', () => {
  if (!atual) return;
  $('#status').textContent = 'Essa estação não respondeu agora. Pode estar fora do ar.';
  $('#btnRetry').hidden = false; atualizarBotao();
});
audio.addEventListener('playing', atualizarBotao);
audio.addEventListener('pause', atualizarBotao);

if ('mediaSession' in navigator) {
  navigator.mediaSession.setActionHandler('play', () => tocarAtual());
  navigator.mediaSession.setActionHandler('pause', () => audio.pause());
  navigator.mediaSession.setActionHandler('previoustrack', () => vizinha(-1));
  navigator.mediaSession.setActionHandler('nexttrack', () => vizinha(1));
}

carregar();
