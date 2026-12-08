function carregarFavoritos() {
  try {
    const dados = JSON.parse(localStorage.getItem('radio_favorites') || '[]');
    return new Set(Array.isArray(dados) ? dados : []);
  } catch {
    return new Set();
  }
}

export const estado = {
  radios: [],
  atual: null,
  tocando: false,
  filtroInicio: 'Todas',
  filtroExplorar: 'Todas',
  pesquisa: '',
  favoritos: carregarFavoritos(),
  temporizadorMetadados: null,
  temporizadorAviso: null
};
