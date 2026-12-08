import { elemento, escaparHTML, caminhoLogo } from '../sistema/elementos-html.js';
import { filtrarRadios } from './filtrar-radios.js';
import { ehFavorita } from '../favoritos/gerenciar-favoritos.js';

function logoHTML(radio, destaque = false) {
  const classe = destaque ? 'featured-art' : 'station-logo';
  const logo = caminhoLogo(radio);

  if (!logo) {
    return `<div class="${classe}"><i class="fa-solid fa-radio"></i></div>`;
  }

  return `
    <div class="${classe}">
      <img
        src="${escaparHTML(logo)}"
        alt="Logo de ${escaparHTML(radio.nome)}"
        onerror="this.parentElement.innerHTML='<i class=&quot;fa-solid fa-radio&quot;></i>'"
      >
    </div>
  `;
}

function cartaoRadio(estado, radio) {
  const favorita = ehFavorita(estado, radio);
  const tocando = estado.atual?.id === radio.id && estado.tocando;

  return `
    <article class="station-card">
      ${logoHTML(radio)}

      <div class="station-copy">
        <strong>${escaparHTML(radio.nome)}</strong>
        <span>
          ${escaparHTML(radio.frequencia || 'Rádio')}
          · ${escaparHTML(radio.cidade || '')}
        </span>
      </div>

      <div class="station-actions">
        <button
          class="favorite ${favorita ? 'active' : ''}"
          data-fav="${escaparHTML(radio.id)}"
          aria-label="Favoritar"
        >
          <i class="${favorita ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
        </button>

        <button
          class="station-play"
          data-play="${escaparHTML(radio.id)}"
          aria-label="${tocando ? 'Pausar' : 'Tocar'}"
        >
          <i class="fa-solid ${tocando ? 'fa-pause' : 'fa-play'}"></i>
        </button>
      </div>
    </article>
  `;
}

function preencherLista(estado, id, lista, mensagem) {
  elemento(id).innerHTML = lista.length
    ? lista.map(radio => cartaoRadio(estado, radio)).join('')
    : `
      <div class="empty-state">
        <i class="fa-solid fa-radio"></i>
        ${mensagem}
      </div>
    `;
}

function renderizarDestaque(estado) {
  const radio = estado.radios[0];

  if (!radio) {
    elemento('featuredRadio').innerHTML =
      '<div class="loading">Nenhuma rádio disponível</div>';
    return;
  }

  const tocando =
    estado.atual?.id === radio.id && estado.tocando;

  elemento('featuredRadio').innerHTML = `
    <div class="featured-card">
      ${logoHTML(radio, true)}

      <div class="featured-copy">
        <small>DESTAQUE DA REGIÃO</small>
        <strong>${escaparHTML(radio.nome)}</strong>
        <span>
          ${escaparHTML(radio.frequencia || '')}
          · ${escaparHTML(radio.cidade || '')}
        </span>
      </div>

      <button
        class="featured-play"
        data-play="${escaparHTML(radio.id)}"
        aria-label="${tocando ? 'Pausar' : 'Tocar'}"
      >
        <i class="fa-solid ${tocando ? 'fa-pause' : 'fa-play'}"></i>
      </button>
    </div>
  `;
}

function sincronizarBotoesRadio(estado) {
  document.querySelectorAll('[data-play]').forEach(botao => {
    const radioId = botao.dataset.play;
    const tocando =
      estado.atual?.id === radioId && estado.tocando;

    botao.innerHTML = `
      <i class="fa-solid ${tocando ? 'fa-pause' : 'fa-play'}"></i>
    `;

    botao.setAttribute(
      'aria-label',
      tocando ? 'Pausar' : 'Tocar'
    );
  });
}

export function atualizarPlayer(estado) {
  sincronizarBotoesRadio(estado);

  elemento('miniPlayer').classList.toggle('hidden', !estado.atual);

  if (!estado.atual) return;

  const radio = estado.atual;
  const logo = caminhoLogo(radio);

  elemento('miniName').textContent = radio.nome;

  const miniLogo = document.querySelector('.mini-logo');

  miniLogo.innerHTML = logo
    ? `<img src="${escaparHTML(logo)}" alt="" onerror="this.parentElement.innerHTML='<i class=&quot;fa-solid fa-radio&quot;></i>'">`
    : '<i class="fa-solid fa-radio"></i>';

  elemento('miniStatus').textContent = estado.tocando
    ? 'Ao vivo · Reproduzindo'
    : 'Pausada';

  elemento('miniPlay').innerHTML = `
    <i class="fa-solid ${estado.tocando ? 'fa-pause' : 'fa-play'}"></i>
  `;

  elemento('fullName').textContent = radio.nome;

  const arte = document.querySelector('.station-artwork');

  arte.innerHTML = `
    <div class="art-orbit orbit-one"></div>
    <div class="art-orbit orbit-two"></div>
    ${
      logo
        ? `<img class="player-radio-logo" src="${escaparHTML(logo)}" alt="Logo de ${escaparHTML(radio.nome)}" onerror="this.parentElement.innerHTML='<i class=&quot;fa-solid fa-radio&quot;></i>'">`
        : '<i class="fa-solid fa-radio"></i>'
    }
  `;

  elemento('fullCity').textContent =
    `${radio.frequencia || ''} · ${radio.cidade || ''} · ${radio.estado || 'CE'}`;

  elemento('fullPlay').innerHTML = `
    <i class="fa-solid ${estado.tocando ? 'fa-pause' : 'fa-play'}"></i>
  `;

  elemento('playerOverlay').classList.toggle('playing', estado.tocando);

  const favorita = ehFavorita(estado, radio);

  elemento('fullFavorite').innerHTML = `
    <i class="${favorita ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
  `;

  elemento('fullFavorite').style.color =
    favorita ? 'var(--green)' : '';
}

export function renderizarAplicativo(estado) {
  preencherLista(
    estado,
    'homeRadios',
    filtrarRadios(estado.radios, estado.filtroInicio),
    'Nenhuma emissora nesta cidade.'
  );

  preencherLista(
    estado,
    'exploreRadios',
    filtrarRadios(
      estado.radios,
      estado.filtroExplorar,
      estado.pesquisa
    ),
    'Nenhuma emissora encontrada.'
  );

  preencherLista(
    estado,
    'favoriteRadios',
    estado.radios.filter(radio => ehFavorita(estado, radio)),
    'Toque no coração de uma rádio para salvá-la.'
  );

  elemento('radioCount').textContent =
    `${estado.radios.length} ${estado.radios.length === 1 ? 'estação' : 'estações'}`;

  renderizarDestaque(estado);
  atualizarPlayer(estado);
}
