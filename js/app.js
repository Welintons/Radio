(() => {
  const $ = id => document.getElementById(id);
  const audio = $('audioPlayer');

  let radios = [];
  let current = null;
  let playing = false;
  let homeFilter = 'Todas';
  let exploreFilter = 'Todas';
  let search = '';
  let metadataTimer = null;
  let toastTimer = null;

  let saved = [];
  try {
    saved = JSON.parse(localStorage.getItem('radio_favorites') || '[]');
    if (!Array.isArray(saved)) saved = [];
  } catch {
    saved = [];
  }
  const favorites = new Set(saved);

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
  })[c]);

  function toast(message) {
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2300);
  }

  function isFavorite(radio) {
    return favorites.has(radio.id);
  }

  function toggleFavorite(radio) {
    if (isFavorite(radio)) favorites.delete(radio.id);
    else favorites.add(radio.id);

    localStorage.setItem('radio_favorites', JSON.stringify([...favorites]));
    render();
  }

  function logoMarkup(radio, featured = false) {
    const cls = featured ? 'featured-art' : 'station-logo';
    if (typeof radio.logo === 'string' &&
        radio.logo.startsWith('assets/logos/') &&
        !radio.logo.includes('..')) {
      return `<div class="${cls}"><img src="${escapeHTML(radio.logo)}" alt="Logo de ${escapeHTML(radio.nome)}" onerror="this.remove()"></div>`;
    }
    return `<div class="${cls}"><i class="fa-solid fa-radio"></i></div>`;
  }

  function stationCard(radio) {
    const fav = isFavorite(radio);
    return `
      <article class="station-card">
        ${logoMarkup(radio)}
        <div class="station-copy">
          <strong>${escapeHTML(radio.nome)}</strong>
          <span>${escapeHTML(radio.frequencia || 'Rádio')} · ${escapeHTML(radio.cidade || '')}</span>
        </div>
        <div class="station-actions">
          <button class="favorite ${fav ? 'active' : ''}" data-fav="${escapeHTML(radio.id)}" aria-label="Favoritar">
            <i class="${fav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
          </button>
          <button class="station-play" data-play="${escapeHTML(radio.id)}" aria-label="Tocar">
            <i class="fa-solid ${current?.id === radio.id && playing ? 'fa-pause' : 'fa-play'}"></i>
          </button>
        </div>
      </article>`;
  }

  function filtered(list, filter, term = '') {
    return list.filter(radio => {
      const city = (radio.cidade || '').toLowerCase();
      const cityOK = filter === 'Todas' || city.includes(filter.toLowerCase());
      const searchText = `${radio.nome || ''} ${radio.cidade || ''} ${radio.frequencia || ''}`.toLowerCase();
      return cityOK && searchText.includes(term.toLowerCase());
    });
  }

  function fillList(id, list, message) {
    $(id).innerHTML = list.length
      ? list.map(stationCard).join('')
      : `<div class="empty-state"><i class="fa-solid fa-radio"></i>${message}</div>`;
  }

  function renderFeatured() {
    const radio = radios[0];
    if (!radio) {
      $('featuredRadio').innerHTML = '<div class="loading">Nenhuma rádio disponível</div>';
      return;
    }

    $('featuredRadio').innerHTML = `
      <div class="featured-card">
        ${logoMarkup(radio, true)}
        <div class="featured-copy">
          <small>DESTAQUE DA REGIÃO</small>
          <strong>${escapeHTML(radio.nome)}</strong>
          <span>${escapeHTML(radio.frequencia || '')} · ${escapeHTML(radio.cidade || '')}</span>
        </div>
        <button class="featured-play" data-play="${escapeHTML(radio.id)}"><i class="fa-solid fa-play"></i></button>
      </div>`;
  }

  function updatePlayer() {
    $('miniPlayer').classList.toggle('hidden', !current);
    if (!current) return;

    $('miniName').textContent = current.nome;

    const miniLogo = document.querySelector('.mini-logo');
    if (miniLogo) miniLogo.innerHTML = current.logo
      ? `<img src="${escapeHTML(current.logo)}" alt="" onerror="this.remove()">`
      : '<i class="fa-solid fa-radio"></i>';

    $('miniStatus').textContent = playing ? 'Ao vivo · Reproduzindo' : 'Pausada';
    $('miniPlay').innerHTML = `<i class="fa-solid ${playing ? 'fa-pause' : 'fa-play'}"></i>`;

    $('fullName').textContent = current.nome;

    const artwork = document.querySelector('.station-artwork');
    if (artwork) {
      artwork.innerHTML = `
        <div class="art-orbit orbit-one"></div>
        <div class="art-orbit orbit-two"></div>
        ${current.logo
          ? `<img class="player-radio-logo" src="${escapeHTML(current.logo)}" alt="Logo de ${escapeHTML(current.nome)}" onerror="this.remove()">`
          : '<i class="fa-solid fa-radio"></i>'}`;
    }

    $('fullCity').textContent = `${current.frequencia || ''} · ${current.cidade || ''} · ${current.estado || 'CE'}`;
    $('fullPlay').innerHTML = `<i class="fa-solid ${playing ? 'fa-pause' : 'fa-play'}"></i>`;
    $('playerOverlay').classList.toggle('playing', playing);

    $('fullFavorite').innerHTML = `<i class="${isFavorite(current) ? 'fa-solid' : 'fa-regular'} fa-heart"></i>`;
    $('fullFavorite').style.color = isFavorite(current) ? 'var(--green)' : '';
  }

  function readMetadata(data) {
    if (!data) return '';

    const source = data.icestats?.source;
    if (source) {
      const item = Array.isArray(source) ? source[0] : source;
      return item?.title || item?.yp_currently_playing || '';
    }

    const shout = data.songtitle || data.currentSong || data.song || '';
    return typeof shout === 'string' ? shout : '';
  }

  async function refreshMetadata() {
    if (!current?.metadata?.url) return;

    try {
      const response = await fetch(current.metadata.url, {cache:'no-store'});
      if (!response.ok) return;
      const data = await response.json();
      const title = readMetadata(data);
      $('trackInfo').textContent = title || 'Rádio ao vivo';
    } catch {
      $('trackInfo').textContent = 'Rádio ao vivo';
    }
  }

  function startMetadata() {
    clearInterval(metadataTimer);
    $('trackInfo').textContent = 'Rádio ao vivo';
    refreshMetadata();
    metadataTimer = setInterval(refreshMetadata, 30000);
  }

  async function playRadio(radio) {
    if (!radio?.stream) {
      toast('Endereço da transmissão não encontrado.');
      return;
    }

    if (current?.id === radio.id) {
      togglePlayback();
      return;
    }

    current = radio;
    playing = false;
    audio.pause();
    audio.src = radio.stream;
    audio.load();

    $('playerStatus').textContent = 'Conectando à emissora...';
    $('playerOverlay').classList.add('open');
    updatePlayer();
    startMetadata();

    try {
      await audio.play();
      playing = true;
      $('playerStatus').textContent = 'Conectado · Transmissão ao vivo';
    } catch (error) {
      playing = false;
      $('playerStatus').textContent = 'Não foi possível conectar. Tente novamente.';
      toast('Falha ao iniciar a transmissão.');
    }
    updatePlayer();
  }

  async function togglePlayback() {
    if (!current) return;

    if (playing) {
      audio.pause();
      return;
    }

    try {
      $('playerStatus').textContent = 'Reconectando...';
      await audio.play();
      playing = true;
      $('playerStatus').textContent = 'Conectado · Transmissão ao vivo';
    } catch {
      playing = false;
      $('playerStatus').textContent = 'Falha na conexão.';
      toast('Não foi possível reproduzir.');
    }
    updatePlayer();
  }

  function render() {
    fillList('homeRadios', filtered(radios, homeFilter), 'Nenhuma emissora nesta cidade.');
    fillList('exploreRadios', filtered(radios, exploreFilter, search), 'Nenhuma emissora encontrada.');
    fillList('favoriteRadios', radios.filter(isFavorite), 'Toque no coração de uma rádio para salvá-la.');

    $('radioCount').textContent = `${radios.length} ${radios.length === 1 ? 'estação' : 'estações'}`;
    renderFeatured();
    updatePlayer();
  }

  function showPage(name) {
    document.querySelectorAll('.screen').forEach(screen => {
      screen.classList.toggle('active', screen.id === `page-${name}`);
    });
    document.querySelectorAll('.tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.page === name);
    });
    window.scrollTo({top:0, behavior:'smooth'});
  }

  document.addEventListener('click', event => {
    const playButton = event.target.closest('[data-play]');
    if (playButton) {
      const radio = radios.find(item => item.id === playButton.dataset.play);
      if (radio) playRadio(radio);
      return;
    }

    const favButton = event.target.closest('[data-fav]');
    if (favButton) {
      const radio = radios.find(item => item.id === favButton.dataset.fav);
      if (radio) toggleFavorite(radio);
      return;
    }

    const nav = event.target.closest('[data-page]');
    if (nav) {
      showPage(nav.dataset.page);
      return;
    }

    const filter = event.target.closest('[data-filter]');
    if (filter) {
      homeFilter = filter.dataset.filter;
      $('homeFilters').querySelectorAll('.filter').forEach(btn => btn.classList.toggle('active', btn === filter));
      render();
      return;
    }

    const exploreFilterButton = event.target.closest('[data-explore-filter]');
    if (exploreFilterButton) {
      exploreFilter = exploreFilterButton.dataset.exploreFilter;
      $('exploreFilters').querySelectorAll('.filter').forEach(btn => btn.classList.toggle('active', btn === exploreFilterButton));
      render();
    }
  });

  $('searchInput').addEventListener('input', event => {
    search = event.target.value;
    render();
  });

  $('headerSearch').addEventListener('click', () => {
    showPage('explore');
    $('searchInput').focus();
  });

  $('miniPlay').addEventListener('click', togglePlayback);
  $('miniExpand').addEventListener('click', () => $('playerOverlay').classList.add('open'));
  $('fullPlay').addEventListener('click', togglePlayback);
  $('fullFavorite').addEventListener('click', () => current && toggleFavorite(current));
  $('closePlayer').addEventListener('click', () => $('playerOverlay').classList.remove('open'));
  $('volumeControl').addEventListener('input', event => {
    audio.volume = Number(event.target.value);
  });

  audio.addEventListener('playing', () => {
    playing = true;
    $('playerStatus').textContent = 'Conectado · Transmissão ao vivo';
    updatePlayer();
  });

  audio.addEventListener('pause', () => {
    playing = false;
    updatePlayer();
  });

  audio.addEventListener('error', () => {
    playing = false;
    $('playerStatus').textContent = 'Erro ao carregar a transmissão.';
    updatePlayer();
  });

  async function init() {
    try {
      radios = await window.RadioCatalogo.carregar();
      render();
    } catch (error) {
      console.error('Erro ao carregar catálogo:', error);
      $('featuredRadio').innerHTML = '<div class="loading">Erro ao carregar as emissoras.</div>';
      fillList('homeRadios', [], 'Verifique o manifesto de rádios.');
    }
  }

  init();
})();
