window.RadioCatalogo = {
  async carregar() {
    const response = await fetch('radios/manifest.json', {cache:'no-store'});
    if (!response.ok) throw new Error('Não foi possível carregar o catálogo.');

    const manifest = await response.json();
    const arquivos = Array.isArray(manifest) ? manifest : manifest.radios;

    if (!Array.isArray(arquivos)) throw new Error('Manifesto de rádios inválido.');

    const resultados = await Promise.allSettled(
      arquivos.map(async arquivo => {
        const res = await fetch(arquivo, {cache:'no-store'});
        if (!res.ok) throw new Error(arquivo);
        return res.json();
      })
    );

    return resultados
      .filter(r => r.status === 'fulfilled')
      .map(r => r.value)
      .filter(r => r.ativa && r.id && r.nome && r.stream);
  }
};
