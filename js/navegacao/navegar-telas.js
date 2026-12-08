export function navegarTela(nome) {
  document.querySelectorAll('.screen').forEach(tela => {
    tela.classList.toggle(
      'active',
      tela.id === `page-${nome}`
    );
  });

  document.querySelectorAll('.tab').forEach(aba => {
    aba.classList.toggle(
      'active',
      aba.dataset.page === nome
    );
  });

  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}
