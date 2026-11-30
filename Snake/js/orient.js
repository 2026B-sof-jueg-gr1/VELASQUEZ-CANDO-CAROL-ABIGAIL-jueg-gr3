// Aviso "Gira tu celular para jugar" (solo pantallas táctiles).
// El juego se ve en horizontal. Si el celular está en vertical se muestra este aviso encima de todo (también en el menú)
// y el juego se detiene hasta que se gire. Es lo que verá un iPhone, donde el navegador no deja forzar la orientación.
// "Jugar de todos modos" cierra el aviso y deja jugar en vertical (el juego se ve más chico).
// Es HTML y no un dibujo del juego para que funcione aunque Phaser todavía no haya arrancado.
(function () {
  if (typeof TOUCH === 'undefined' || !TOUCH) return;
  document.documentElement.classList.add('land');

  const box = document.createElement('div');
  box.id = 'rotate';
  box.setAttribute('role', 'alertdialog');
  box.setAttribute('aria-label', 'Gira tu celular para jugar');
  box.innerHTML =
    '<svg viewBox="0 0 200 200" width="170" height="170" aria-hidden="true">' +
    '<g class="phone"><rect x="72" y="38" width="56" height="104" rx="12" fill="#15231c" stroke="#f2b33d" stroke-width="5"/>' +
    '<rect x="80" y="52" width="40" height="72" rx="4" fill="#0b1410"/><circle cx="100" cy="133" r="3.5" fill="#f2b33d"/></g>' +
    '<path d="M150 56 A62 62 0 0 1 160 118" fill="none" stroke="#f2b33d" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M160 118 l-14 -4 m14 4 l4 -14" fill="none" stroke="#f2b33d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>' +
    '<p class="r-title">Gira tu celular para jugar</p>' +
    '<p class="r-sub">Amaru se juega en horizontal</p>' +
    '<button type="button" class="r-skip">Jugar de todos modos</button>';
  box.style.display = 'none';
  document.body.appendChild(box);

  let ignore = false;
  const portrait = () => window.innerHeight > window.innerWidth;

  function sync() {
    const show = portrait() && !ignore;
    box.style.display = show ? 'flex' : 'none';
    // El juego se detiene mientras el aviso está a la vista
    try {
      if (window.G && window.G.isBooted) { if (show) window.G.loop.sleep(); else window.G.loop.wake(); }
    } catch (e) { /* el juego aún no existe */ }
  }
  box.querySelector('.r-skip').addEventListener('click', () => { ignore = true; sync(); });
  window.addEventListener('resize', sync);
  window.addEventListener('orientationchange', () => setTimeout(sync, 150));
  window.__syncRotate = sync;      // main.js lo llama cuando el juego ya arrancó
  sync();
})();
