window.RadioPlayer = (() => {
  const audio = document.getElementById('audioPlayer');
  const playButton = document.getElementById('playButton');
  const volume = document.getElementById('volumeControl');

  let atual = null;
  let tocando = false;
  let timer = null;
  let toastTimer = null;

  audio.volume = 0.8;

  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function interfacePlayer() {
    playButton.innerHTML = tocando
      ? '<i class="fa-solid fa-pause"></i>'
      : '<i class="fa-solid fa-play"></i>';

    document.getElementById('playerStatus').textContent =
      tocando ? 'TRANSMITINDO AO VIVO' : atual ? 'PAUSADO' : 'PRONTO PARA SINTONIZAR';

    document.getElementById('nowName').textContent =
      atual ? atual.nome : 'Escolha uma emissora';

    document.getElementById('nowTrack').textContent =
      atual ? `${atual.cidade} · ${atual.frequencia || 'Rádio online'}` : 'O som do Cariri espera por você';

    document.getElementById('playerFavorite').disabled = !atual;
    document.getElementById('playerFavorite').innerHTML =
      atual && window.RadioApp?.favorito(atual.id)
        ? '<i class="fa-solid fa-heart"></i>'
        : '<i class="fa-regular fa-heart"></i>';

    document.getElementById('playerFavorite').classList.toggle(
      'active', !!(atual && window.RadioApp?.favorito(atual.id))
    );

    window.RadioApp?.atualizarCards();
  }

  async function metadata() {
    if (!atual?.metadata?.url) return;

    try {
      const res = await fetch(atual.metadata.url, {cache:'no-store'});
      if (!res.ok) return;
      const data = await res.json();

      let title = data?.icestats?.source?.title ||
                  data?.icestats?.source?.[0]?.title ||
                  data?.songtitle || '';

      if (Array.isArray(title)) title = title[0];
      if (!title) return;

      document.getElementById('nowTrack').textContent = title;
    } catch (_) {
      // Metadados indisponíveis não interrompem o áudio.
    }
  }

  function monitorarMetadata() {
    clearInterval(timer);
    metadata();
    timer = setInterval(metadata, 20000);
  }

  async function tocar(radio) {
    if (atual?.id === radio.id && tocando) {
      pausar();
      return;
    }

    atual = radio;
    tocando = false;
    interfacePlayer();

    audio.pause();
    audio.src = radio.stream;
    audio.load();

    try {
      await audio.play();
      tocando = true;
      monitorarMetadata();
      toast(`Sintonizado: ${radio.nome}`);
    } catch (e) {
      tocando = false;
      toast('Não foi possível iniciar. Verifique a conexão ou o endereço da rádio.');
    }

    interfacePlayer();
  }

  function pausar() {
    audio.pause();
    tocando = false;
    interfacePlayer();
  }

  playButton.addEventListener('click', () => {
    if (!atual) {
      toast('Escolha uma emissora primeiro.');
      return;
    }

    if (tocando) pausar();
    else tocar(atual);
  });

  audio.addEventListener('playing', () => {
    tocando = true;
    interfacePlayer();
  });

  audio.addEventListener('pause', () => {
    tocando = false;
    interfacePlayer();
  });

  audio.addEventListener('error', () => {
    tocando = false;
    interfacePlayer();
    toast('Erro na transmissão desta emissora.');
  });

  volume.addEventListener('input', e => {
    audio.volume = Number(e.target.value);
  });

  return {
    tocar,
    atual: () => atual,
    tocando: () => tocando,
    atualizar: interfacePlayer
  };
})();
