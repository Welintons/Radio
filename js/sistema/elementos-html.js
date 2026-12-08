export const elemento = id => document.getElementById(id);

export function escaparHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[caractere]);
}

export function mostrarAviso(mensagem) {
  const aviso = elemento('toast');
  aviso.textContent = mensagem;
  aviso.classList.add('show');

  clearTimeout(window.radioAvisoTimer);
  window.radioAvisoTimer = setTimeout(() => {
    aviso.classList.remove('show');
  }, 2300);
}

export function caminhoLogo(radio) {
  const logo = radio?.logo;

  if (
    typeof logo === 'string' &&
    /^[a-zA-Z0-9_-]+\.(png|webp|jpg|jpeg|svg)$/i.test(logo)
  ) {
    return `assets/logos/${logo}`;
  }

  return '';
}
