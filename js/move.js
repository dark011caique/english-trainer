'use strict';
/* ===== Mudança de 127.0.0.1 para localhost (o YouTube bloqueia clipes em endereço numérico).
   Para o navegador são dois sites diferentes, então o progresso vai junto no "#" do endereço,
   que não é enviado ao servidor. Chaves de IA e de voz não vão. Carregado no <head>. ===== */
const MOVE = { flag: 'et.moved', secret: ['et.llm', 'et.tts', 'et.key', 'et.moved'] };
const localUrl = (hash = '') => `http://localhost:${location.port}${location.pathname}${location.search}${hash}`;

(() => {
  if (location.hostname === '127.0.0.1') {
    // quem já mudou vai direto, para o progresso não se dividir entre os dois endereços
    if (localStorage.getItem(MOVE.flag)) location.replace(localUrl(location.hash));
    return;
  }
  if (location.hostname !== 'localhost' || !location.hash.startsWith('#move=')) return;
  const payload = location.hash.slice(6);
  history.replaceState(null, '', location.pathname + location.search + '#clip');
  // só aceita dados vindos do próprio app no endereço antigo
  if (!document.referrer.startsWith(`http://127.0.0.1:${location.port}/`)) return;
  try {
    const { data, draft } = JSON.parse(decodeURIComponent(payload));
    const has = (() => { try { const s = JSON.parse(localStorage.getItem('englishTrainer.v1')); return !!s && (s.xp > 0 || Object.keys(s.lessons || {}).length > 0); } catch { return false; } })();
    if (!has || confirm('Este endereço já tem um progresso. Substituir pelo progresso do endereço antigo?')) {
      Object.entries(data).forEach(([k, v]) => { if (/^(et\.|englishTrainer)/.test(k) && !MOVE.secret.includes(k)) localStorage.setItem(k, v); });
    }
    if (draft) sessionStorage.setItem('et.clipDraft', JSON.stringify(draft));
  } catch { alert('Não consegui trazer o progresso. Use Config → Exportar backup no endereço antigo.'); }
})();

/** Chamado pelo botão do Modo Clipe. */
function moveToLocalhost(draft) {
  const probe = new Image();
  probe.onerror = () => alert('Feche a janela do iniciar.bat, abra de novo e clique outra vez.');
  probe.onload = () => {
    const data = {};
    Object.keys(localStorage).filter((k) => /^(et\.|englishTrainer)/.test(k) && !MOVE.secret.includes(k)).forEach((k) => (data[k] = localStorage.getItem(k)));
    localStorage.setItem(MOVE.flag, '1');
    location.href = `http://localhost:${location.port}/index.html#move=${encodeURIComponent(JSON.stringify({ data, draft }))}`;
  };
  probe.src = `http://localhost:${location.port}/icon.svg?t=${Date.now()}`;
}
