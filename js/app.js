window.RadioApp = (() => {
  let radios = [];
  let cidade = 'todas';
  let busca = '';
  let favoritos = JSON.parse(localStorage.getItem('radio_favoritos') || '[]');

  const grid = document.getElementById('stationGrid');
  const empty = document.getElementById('emptyState');

  function favorito(id) {
    return favoritos.includes(id);
  }

  function alternarFavorito(id) {
    favoritos = favorito(id)
      ? favoritos.filter(x => x !== id)
      : [...favoritos, id];

    localStorage.setItem('radio_favoritos', JSON.stringify(favoritos));
    renderizar();
    RadioPlayer.atualizar();
  }

  function atualizarCards() {
    const atual = RadioPlayer.atual();

    document.querySelectorAll('.station-card').forEach(card => {
      const ativo = atual && card.dataset.id === atual.id && RadioPlayer.tocando();
      card.classList.toggle('playing', !!ativo);

      const btn = card.querySelector('.station-play');
      if (btn) {
        btn.innerHTML = ativo
          ? '<i class="fa-solid fa-pause"></i>'
          : '<i class="fa-solid fa-play"></i>';
      }
    });
  }

  function criarCard(radio) {
    const card = document.createElement('article');
    card.className = 'station-card';
    card.dataset.id = radio.id;

    const logo = document.createElement('div');
    logo.className = 'station-logo';

    if (radio.logo) {
      const img = document.createElement('img');
      img.src = radio.logo;
      img.alt = radio.nome;
      img.onerror = () => logo.innerHTML = '<i class="fa-solid fa-radio"></i>';
      logo.appendChild(img);
    } else {
      logo.innerHTML = '<i class="fa-solid fa-radio"></i>';
    }

    const details = document.createElement('div');
    details.className = 'station-details';

    const frequency = document.createElement('span');
    frequency.className = 'station-frequency';
    frequency.textContent = radio.frequencia || 'RÁDIO ONLINE';

    const name = document.createElement('h3');
    name.textContent = radio.nome;

    const location = document.createElement('p');
    location.textContent = `${radio.cidade} · ${radio.estado || 'CE'}`;

    details.append(frequency, name, location);

    const actions = document.createElement('div');
    actions.className = 'station-actions';

    const fav = document.createElement('button');
    fav.className = 'icon-btn' + (favorito(radio.id) ? ' is-favorite' : '');
    fav.setAttribute('aria-label', 'Favoritar rádio');
    fav.innerHTML = favorito(radio.id)
      ? '<i class="fa-solid fa-heart"></i>'
      : '<i class="fa-regular fa-heart"></i>';
    fav.addEventListener('click', () => alternarFavorito(radio.id));

    const play = document.createElement('button');
    play.className = 'station-play';
    play.setAttribute('aria-label', 'Reproduzir rádio');
    play.innerHTML = '<i class="fa-solid fa-play"></i>';
    play.addEventListener('click', () => RadioPlayer.tocar(radio));

    actions.append(fav, play);
    card.append(logo, details, actions);

    return card;
  }

  function renderizar() {
    const filtradas = radios.filter(r => {
      const cidadeOK = cidade === 'todas' || r.cidade === cidade;
      const buscaOK = `${r.nome} ${r.cidade} ${r.frequencia || ''}`
        .toLowerCase().includes(busca.toLowerCase());

      return cidadeOK && buscaOK;
    });

    grid.replaceChildren();

    if (!filtradas.length) {
      empty.classList.remove('hidden');
    } else {
      empty.classList.add('hidden');
      filtradas.forEach(r => grid.appendChild(criarCard(r)));
    }

    document.getElementById('radioCount').textContent =
      String(radios.length).padStart(2, '0');

    atualizarCards();
  }

  document.getElementById('searchInput').addEventListener('input', e => {
    busca = e.target.value.trim();
    renderizar();
  });

  document.querySelectorAll('.filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      cidade = btn.dataset.city;
      renderizar();
    });
  });

  document.getElementById('playerFavorite').addEventListener('click', () => {
    const atual = RadioPlayer.atual();
    if (atual) alternarFavorito(atual.id);
  });

  document.getElementById('menuBtn').addEventListener('click', () => {
    document.getElementById('emissoras').scrollIntoView({behavior:'smooth'});
  });

  async function iniciar() {
    try {
      radios = await RadioCatalogo.carregar();
      renderizar();
    } catch (e) {
      grid.innerHTML = '<div class="loading-state">Não foi possível carregar o catálogo. Verifique o manifest.json.</div>';
      console.error(e);
    }
  }

  iniciar();

  return {
    favorito,
    atualizarCards,
    alternarFavorito
  };
})();
