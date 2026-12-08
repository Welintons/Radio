export async function carregarRadios() {
  const resposta = await fetch('radios/manifest.json', {
    cache: 'no-store'
  });

  if (!resposta.ok) {
    throw new Error('Não foi possível carregar o catálogo.');
  }

  const manifesto = await resposta.json();
  const arquivos = Array.isArray(manifesto)
    ? manifesto
    : manifesto.radios;

  if (!Array.isArray(arquivos)) {
    throw new Error('Manifesto de rádios inválido.');
  }

  const resultados = await Promise.allSettled(
    arquivos.map(async arquivo => {
      const respostaRadio = await fetch(arquivo, {
        cache: 'no-store'
      });

      if (!respostaRadio.ok) {
        throw new Error(`Falha ao carregar ${arquivo}`);
      }

      return respostaRadio.json();
    })
  );

  return resultados
    .filter(resultado => resultado.status === 'fulfilled')
    .map(resultado => resultado.value)
    .filter(radio =>
      radio.ativa &&
      radio.id &&
      radio.nome &&
      radio.stream
    );
}
