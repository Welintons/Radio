import { elemento } from '../sistema/elementos-html.js';
import { navegarTela } from '../navegacao/navegar-telas.js';
import { alternarFavorito } from '../favoritos/gerenciar-favoritos.js';

export function registrarEventos(estado, reprodutor, renderizar) {
  document.addEventListener('click', async evento => {
    const botaoTocar = evento.target.closest('[data-play]');

    if (botaoTocar) {
      const radio = estado.radios.find(
        item => item.id === botaoTocar.dataset.play
      );

      if (radio) await reprodutor.tocar(radio);
      return;
    }

    const botaoFavorito = evento.target.closest('[data-fav]');

    if (botaoFavorito) {
      const radio = estado.radios.find(
        item => item.id === botaoFavorito.dataset.fav
      );

      if (radio) {
        alternarFavorito(estado, radio, renderizar);
      }

      return;
    }

    const navegacao = evento.target.closest('[data-page]');

    if (navegacao) {
      navegarTela(navegacao.dataset.page);
      return;
    }

    const filtroInicio = evento.target.closest('[data-filter]');

    if (filtroInicio) {
      estado.filtroInicio = filtroInicio.dataset.filter;

      elemento('homeFilters')
        .querySelectorAll('.filter')
        .forEach(botao => {
          botao.classList.toggle(
            'active',
            botao === filtroInicio
          );
        });

      renderizar();
      return;
    }

    const filtroExplorar =
      evento.target.closest('[data-explore-filter]');

    if (filtroExplorar) {
      estado.filtroExplorar = filtroExplorar.dataset.exploreFilter;

      elemento('exploreFilters')
        .querySelectorAll('.filter')
        .forEach(botao => {
          botao.classList.toggle(
            'active',
            botao === filtroExplorar
          );
        });

      renderizar();
    }
  });

  elemento('searchInput').addEventListener('input', evento => {
    estado.pesquisa = evento.target.value;
    renderizar();
  });

  elemento('headerSearch').addEventListener('click', () => {
    navegarTela('explore');
    elemento('searchInput').focus();
  });

  elemento('miniPlay').addEventListener(
    'click',
    () => reprodutor.alternar()
  );

  elemento('miniExpand').addEventListener('click', () => {
    elemento('playerOverlay').classList.add('open');
  });

  elemento('fullPlay').addEventListener(
    'click',
    () => reprodutor.alternar()
  );

  elemento('fullFavorite').addEventListener('click', () => {
    if (!estado.atual) return;

    alternarFavorito(
      estado,
      estado.atual,
      renderizar
    );
  });

  elemento('closePlayer').addEventListener('click', () => {
    elemento('playerOverlay').classList.remove('open');
  });

  elemento('volumeControl').addEventListener('input', evento => {
    elemento('audioPlayer').volume = Number(evento.target.value);
  });
}
