'use strict';
/* Tema claro/escuro. Carregado no <head> para a página já nascer na cor certa. */
(() => {
  const KEY = 'et.theme', root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const apply = () => {
    const dark = (saved() || (system.matches ? 'dark' : 'light')) === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#1c2130' : '#4f6df5';
    const b = document.getElementById('theme-btn');
    if (b) { b.textContent = dark ? '☀️' : '🌙'; b.title = dark ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'; b.setAttribute('aria-label', b.title); }
  };
  apply();
  system.addEventListener('change', apply);
  addEventListener('storage', (e) => { if (e.key === KEY) apply(); });
  addEventListener('DOMContentLoaded', () => {
    apply();
    document.getElementById('theme-btn')?.addEventListener('click', () => {
      try { localStorage.setItem(KEY, root.dataset.theme === 'dark' ? 'light' : 'dark'); } catch {}
      apply();
    });
  });
})();
