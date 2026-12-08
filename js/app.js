(() => {
  const $ = id => document.getElementById(id);
  const audio = $('audioPlayer');
  let radios = [];
  let current = null;
  let playing = false;
  let homeFilter = 'Todas';
  let exploreFilter = 'Todas';
  let search = '';
  let toastTimer;

  const favorites = new Set(JSON.parse(localStorage.getItem('radio_favorites') || '[]'));

  function notify(message) {
    const el = $('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function isFavorite(radio) {
    return favorites.has(radio.id);
  }

  function saveFavorites() {
    localStorage.setItem('radio_favorites', JSON.stringify([...favorites]));
  }

  function toggleFavorite(radio) {
    if (isFavorite(radio)) favorites.delete(radio.id);
    else favorites.add(radio.id);
    saveFavorites();
    render();
  }

  function playIcon() {
    return playing ? 'fa-pause' : 'fa-play';
  }

  function updatePlayer() {
    $('miniPlayer').classList.toggle('hidden', !current);
    if (!current) return;

    $('miniName').textContent = current.nome;
    $('miniCity').textContent = `${current.frequencia || ''} · ${current.cidade || ''}`;
    $('fullName').textContent = current.nome;
    $('fullCity').textContent = `${current.frequencia || ''} · ${current.cidade || ''} · ${current.estado || 'CE'}`;
    $('miniPlay').innerHTML = `<i class="fa-solid ${playIcon()}"></i>`;
    $('fullPlay').innerHTML = `<i class="fa-solid ${playIcon()}"></i>`;
    $('playerOverlay').classList.toggle('playing', playing);
    $('fullFavorite').innerHTML = `<i class="${isFavorite(current) ? 'fa-solid' : 'fa-regular'} fa-heart"></i>`;
    $('fullFavorite').style.color = isFavorite(current) ? 'var(--green)' : '';
  }

  async function playRadio(radio) {
    if (!radio || !radio.stream) return;

    if (current && current.id === radio.id) {
      togglePlayback();
      return;
    }

    current = radio;
    playing = false;
    audio.pause();
    audio.src = radio.stream;
    audio.load();
    $('playerStatus').textContent = 'Conectando à emissora...';
    updatePlayer();
    $('playerOverlay').classList.add('open');

    try {
      await audio.play();
      playing = true;
      $('playerStatus').textContent = 'Reproduzindo ao vivo';
    } catch (error) {
      playing = false;
      $('playerStatus').textContent = 'Não foi possível iniciar. Toque em reproduzir.';
      notify('Falha ao conectar. Tente novamente.');
    }
    updatePlayer();
  }

  async function togglePlayback() {
    if (!current) return;
    if (playing) {
      audio.pause();
      playing = false;
      $('playerStatus').textContent = 'Reprodução pausada';
    } else {
      try {
        await audio.play();
        playing = true;
        $('playerStatus').textContent = 'Reproduzindo ao vivo';
      } catch (error) {
        playing = false;
        $('playerStatus').textContent = 'Falha na conexão com a emissora';
      }
    }
    updatePlayer();
  }

  function card(radio) {
    const favorite = isFavorite(radio);
    return `
      <article class="radio-card">
        <div class="station-art"><i class="fa-solid fa-radio"></i></div>
        <div class="station-info">
          <strong>${escapeHTML(radio.nome)}</strong>
          <span>${escapeHTML(radio.frequencia || 'Rádio')} · ${escapeHTML(radio.cidade || '')}</span>
        </div>
        <div class="station-actions">
          <button class="fav ${favorite ? 'active' : ''}" data-fav="${escapeHTML(radio.id)}" aria-label="Favoritar">
            <i class="${favorite ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
          </button>
          <button class="play-small" data-play="${escapeHTML(radio.id)}" aria-label="Reproduzir">
            <i class="fa-solid ${current?.id === radio.id && playing ? 'fa-pause' : 'fa-play'}"></i>
          </button>
        </div>
      </article>`;
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
    })[char]);
  }

  function filtered(list, filter, query = '') {
    return list.filter(radio => {
      const city = (radio.cidade || '').toLowerCase();
      const matchesCity = filter === 'Todas' || city.includes(filter.toLowerCase());
      const term = query.toLowerCase();
      const matchesSearch = !term || `${radio.nome} ${radio.cidade} ${radio.frequencia}`.toLowerCase().includes(term);
      return matchesCity && matchesSearch;
    });
  }

  function fillList(id, list, emptyText) {
    $(id).innerHTML = list.length
      ? list.map(card).join('')
      : `<div class="empty-state"><i class="fa-solid fa-radio"></i>${emptyText}</div>`;
  }

  function render() {
    const home = filtered(radios, homeFilter);
    const explore = filtered(radios, exploreFilter, search);
    const favs = radios.filter(isFavorite);

    $('radioCount').textContent = `${radios.length} ${radios.length === 1 ? 'rádio' : 'rádios'}`;
    fillList('homeRadios', home, 'Nenhuma emissora encontrada.');
    fillList('exploreRadios', explore, 'Nenhuma emissora encontrada.');
    fillList('favoriteRadios', favs, 'Você ainda não adicionou rádios aos favoritos.');

    const featured = radios[0];
    $('featuredRadio').innerHTML = featured ? `
      <div class="featured-card">
        <div class="station-art"><i class="fa-solid fa-tower-broadcast"></i></div>
        <div class="station-info"><span class="eyebrow">DESTAQUE DA REGIÃO</span><strong>${escapeHTML(featured.nome)}</strong><span>${escapeHTML(featured.frequencia || '')} · ${escapeHTML(featured.cidade || '')}</span></div>
        <button class="featured-play" data-play="${escapeHTML(featured.id)}"><i class="fa-solid fa-play"></i></button>
      </div>` : '<div class="featured-placeholder">Nenhuma emissora disponível.</div>';

    updatePlayer();
  }

  function showPage(name) {
    document.querySelectorAll('.page').forEach(page => page.classList.toggle('active', page.id === `page-${name}`));
    document.querySelectorAll('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.page === name));
    window.scrollTo({top:0, behavior:'smooth'});
  }

  document.addEventListener('click', event => {
    const play = event.target.closest('[data-play]');
    if (play) {
      const radio = radios.find(r => r.id === play.dataset.play);
      if (radio) playRadio(radio);
      return;
    }

    const fav = event.target.closest('[data-fav]');
    if (fav) {
      const radio = radios.find(r => r.id === fav.dataset.fav);
      if (radio) toggleFavorite(radio);
      return;
    }

    const nav = event.target.closest('[data-page]');
    if (nav) showPage(nav.dataset.page);

    const filter = event.target.closest('[data-filter]');
    if (filter) {
      homeFilter = filter.dataset.filter;
      filter.parentElement.querySelectorAll('.chip').forEach(b => b.classList.toggle('active', b === filter));
      render();
    }

    const explore = event.target.closest('[data-explore-filter]');
    if (explore) {
      exploreFilter = explore.dataset.exploreFilter;
      explore.parentElement.querySelectorAll('.chip').forEach(b => b.classList.toggle('active', b === explore));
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
  $('fullClose').addEventListener('click', () => $('playerOverlay').classList.remove('open'));
  $('volumeControl').addEventListener('input', event => audio.volume = Number(event.target.value));

  audio.addEventListener('playing', () => {
    playing = true;
    $('playerStatus').textContent = 'Reproduzindo ao vivo';
    updatePlayer();
  });

  audio.addEventListener('pause', () => {
    playing = false;
    updatePlayer();
  });

  audio.addEventListener('error', () => {
    playing = false;
    $('playerStatus').textContent = 'Erro ao carregar a transmissão';
    updatePlayer();
  });

  async function init() {
    try {
      radios = await window.RadioCatalogo.carregar();
      render();
    } catch (error) {
      $('featuredRadio').innerHTML = '<div class="featured-placeholder">Não foi possível carregar as emissoras.</div>';
      fillList('homeRadios', [], 'Verifique o catálogo de rádios.');
      console.error(error);
    }
  }

  init();
})();
