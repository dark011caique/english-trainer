'use strict';
/* abre/fecha os submenus da barra superior */
document.addEventListener('click', (e) => {
  const grp = e.target.closest('.navg > .grp');
  document.querySelectorAll('.navg').forEach((g) => {
    const open = !!grp && g === grp.parentElement && !g.classList.contains('open');
    g.classList.toggle('open', open);
    g.firstElementChild.setAttribute('aria-expanded', open);
  });
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.navg.open').forEach((g) => g.classList.remove('open')); });

/* app instalável (só funciona em https ou localhost) */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register(new URL('../sw.js', document.currentScript.src)).catch(() => {});
}
