export function filtrarRadios(lista, filtro, pesquisa = '') {
  const termo = pesquisa.toLowerCase();

  return lista.filter(radio => {
    const cidade = (radio.cidade || '').toLowerCase();

    const cidadeValida =
      filtro === 'Todas' ||
      cidade.includes(filtro.toLowerCase());

    const texto = [
      radio.nome || '',
      radio.cidade || '',
      radio.frequencia || ''
    ].join(' ').toLowerCase();

    return cidadeValida && texto.includes(termo);
  });
}
