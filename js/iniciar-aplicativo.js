import { estado } from './sistema/estado-aplicativo.js';
import { elemento } from './sistema/elementos-html.js';
import { carregarRadios } from './radios/carregar-radios.js';
import { renderizarAplicativo } from './radios/exibir-radios.js';
import { criarReprodutor } from './reprodutor/controle-audio.js';
import { registrarEventos } from './eventos/registrar-eventos.js';

async function iniciarAplicativo() {
  const renderizar = () => renderizarAplicativo(estado);
  const reprodutor = criarReprodutor(estado);

  registrarEventos(estado, reprodutor, renderizar);

  try {
    estado.radios = await carregarRadios();
    renderizar();
  } catch (erro) {
    console.error('Erro ao carregar catálogo:', erro);

    elemento('featuredRadio').innerHTML =
      '<div class="loading">Erro ao carregar as emissoras.</div>';

    elemento('homeRadios').innerHTML =
      '<div class="empty-state">Verifique o manifesto de rádios.</div>';
  }
}

iniciarAplicativo();
