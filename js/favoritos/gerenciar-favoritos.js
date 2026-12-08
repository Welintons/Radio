export function ehFavorita(estado, radio) {
  return estado.favoritos.has(radio.id);
}

export function alternarFavorito(estado, radio, aoAlterar) {
  if (!radio) return;

  if (ehFavorita(estado, radio)) {
    estado.favoritos.delete(radio.id);
  } else {
    estado.favoritos.add(radio.id);
  }

  try {
    localStorage.setItem(
      'radio_favorites',
      JSON.stringify([...estado.favoritos])
    );
  } catch (erro) {
    console.error('Não foi possível salvar favoritos:', erro);
  }

  aoAlterar();
}
