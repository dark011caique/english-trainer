'use strict';
/* ===== Registro único de erros (app e Aventura 2D) e a tela de Revisão ===== */
const ERR_KEY = 'et.errors';
const ERR_AREAS = { lesson: '📘 Lições', voice: '🎤 Treino de voz', games: '🎮 Jogos', adventure: '🗡️ Aventura 2D', chat: '🗣️ Conversa', shorts: '🎬 Shorts', video: '🎥 Vídeo', sim: '💼 Simulações', essay: '✍️ Redação', reading: '📖 Leitura', produce: '✏️ Frases da aula', words: '📒 Caderno', clip: '🎵 Modo Clipe' };

function readErrors() { try { const v = JSON.parse(localStorage.getItem(ERR_KEY)); return Array.isArray(v) ? v : []; } catch { return []; } }
function writeErrors(list) { try { localStorage.setItem(ERR_KEY, JSON.stringify(list.slice(0, 300))); } catch {} }
const errKey = (e) => [e.area, e.q, e.right].join('|').toLowerCase();
const errText = (v, max = 400) => String(v ?? '').trim().slice(0, max);

/** info: { q, given, right, why, say, options, accept, open }.  open = não dá para conferir digitando. */
function logError(area, info) {
  const e = { area, q: errText(info.q), given: errText(info.given, 1500), right: errText(info.right, 1500), why: errText(info.why, 600), at: Date.now(), count: 1, fixed: false };
  if (!e.q) return;
  if (info.say) e.say = errText(info.say);
  if (info.options) e.options = info.options.map((o) => errText(o));
  if (info.accept) e.accept = info.accept.map((o) => errText(o));
  if (info.open || !e.right) e.open = true;
  const list = readErrors(), i = list.findIndex((x) => errKey(x) === errKey(e));
  if (i >= 0) e.count = (list.splice(i, 1)[0].count || 1) + 1;
  writeErrors([e, ...list]);
}
/** A pessoa acertou de novo algo que já tinha errado. */
function fixError(area, info) {
  const k = errKey({ area, q: errText(info.q), right: errText(info.right, 1500) }), list = readErrors();
  const hit = list.find((x) => errKey(x) === k && !x.fixed);
  if (hit) { hit.fixed = true; writeErrors(list); }
}
const pendingErrors = () => readErrors().filter((e) => !e.fixed).length;

/** Traduz um exercício das lições para o formato do registro. */
function errInfo(e) {
  const area = !e.lesson && (e.t === 'speak' || e.t === 'listen') ? 'voice' : 'lesson';
  if (e.t === 'mc') return { area, q: e.q, right: e.options[e.answer], options: e.options };
  if (e.t === 'listen') return { area, q: `Escreva a frase que você ouviu${e.pt ? ` (${e.pt})` : ''}`, right: e.text, say: e.text };
  if (e.t === 'speak') return { area, q: `Diga em inglês: ${e.pt || e.text}`, right: e.text, say: e.text };
  return { area, q: e.t === 'fill' ? `${e.q} ${e.hint || ''}`.trim() : `Escreva em inglês: ${e.pt || e.q}`, right: e.answers[0], accept: e.answers };
}

/* ---------- tela de Revisão ---------- */
const REV = { status: 'pending', area: 'all', shown: 20 };
function viewReview() {
  // erros de lições feitos antes de existir o registro entram uma vez
  if (!S.errorsImported) { [...S.mistakes].reverse().forEach((m) => { try { const x = errInfo(m); logError(x.area, x); } catch {} }); S.errorsImported = true; save(); }
  const all = readErrors();
  const byStatus = all.filter((e) => REV.status === 'all' || (REV.status === 'fixed') === e.fixed);
  const areas = Object.keys(ERR_AREAS).filter((a) => byStatus.some((e) => e.area === a));
  if (REV.area !== 'all' && !areas.includes(REV.area)) REV.area = 'all';
  const list = byStatus.filter((e) => REV.area === 'all' || e.area === REV.area);
  const due = S.mistakes.filter(isDue).length;
  const tab = (attr, value, on, label) => `<button class="tab ${on ? 'active' : ''}" data-${attr}="${value}">${label}</button>`;
  main.innerHTML = `<h1>Revisão 🔁</h1><p class="sub">Todos os seus erros: lições, jogos, Aventura 2D, conversa, shorts, simulações, redação e leitura.</p>
    ${S.mistakes.length ? `<div class="card"><div class="row"><span>${due ? `${due} exercício(s) de lição para hoje` : 'Nenhum exercício de lição vencido hoje'}</span><div class="spacer"></div><button class="btn" id="rv-drill">▶ Refazer exercícios</button></div></div>` : ''}
    <div class="tabs">${tab('st', 'pending', REV.status === 'pending', `Para rever (${all.filter((e) => !e.fixed).length})`)}${tab('st', 'fixed', REV.status === 'fixed', `Corrigidos (${all.filter((e) => e.fixed).length})`)}${tab('st', 'all', REV.status === 'all', `Todos (${all.length})`)}</div>
    ${areas.length > 1 ? `<div class="tabs">${tab('ar', 'all', REV.area === 'all', 'Todas as áreas')}${areas.map((a) => tab('ar', a, REV.area === a, `${ERR_AREAS[a]} (${byStatus.filter((e) => e.area === a).length})`)).join('')}</div>` : ''}
    <div id="rv-list"></div>
    ${list.length ? '' : `<div class="card empty">${all.length ? 'Nada nesta lista.' : '🎉 Nenhum erro registrado ainda. Continue praticando!'}</div>`}
    ${list.length > REV.shown ? '<button class="btn sec" id="rv-more">Mostrar mais</button>' : ''}`;
  if ($('#rv-drill')) $('#rv-drill').onclick = () => startReview();
  if ($('#rv-more')) $('#rv-more').onclick = () => { REV.shown += 20; viewReview(); };
  main.querySelectorAll('[data-st]').forEach((b) => (b.onclick = () => { REV.status = b.dataset.st; REV.shown = 20; viewReview(); }));
  main.querySelectorAll('[data-ar]').forEach((b) => (b.onclick = () => { REV.area = b.dataset.ar; REV.shown = 20; viewReview(); }));
  list.slice(0, REV.shown).forEach((e) => $('#rv-list').appendChild(errorCard(e)));
}

function errorCard(e) {
  const card = document.createElement('div');
  card.className = 'card err';
  const solvable = !e.fixed && !e.open;
  card.innerHTML = `<div class="hint err-top">${ERR_AREAS[e.area] || esc(e.area)} · ${new Date(e.at).toLocaleDateString('pt-BR')}${e.count > 1 ? ` · errou ${e.count}x` : ''}${e.fixed ? ' · ✅ corrigido' : ''}</div>
    <div class="err-q">${esc(e.q)} ${e.say ? '<button class="icon-btn mini" data-a="say">🔊 Ouvir</button>' : ''}</div>
    ${e.given ? `<div class="hint">Você respondeu: <del>${esc(e.given)}</del></div>` : ''}
    ${solvable ? (e.options ? shuffle(e.options).map((o) => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('') : '<div class="row"><input class="txt" style="flex:1;min-width:160px" placeholder="Tente de novo…" autocomplete="off" spellcheck="false"><button class="btn" data-a="check">Conferir</button></div>') : ''}
    <div class="err-fb"></div>
    <div class="err-ans" ${solvable ? 'hidden' : ''}>${e.right ? `<div>Correto: <b>${esc(e.right)}</b></div>` : ''}${e.why ? `<div class="hint">💡 ${esc(e.why)}</div>` : ''}</div>
    <div class="row err-act">${solvable ? '<button class="btn ghost" data-a="show">Ver resposta</button>' : ''}${e.fixed ? '' : '<button class="btn ghost" data-a="ok">✅ Já aprendi</button>'}<div class="spacer"></div><button class="btn ghost" data-a="del" title="Apagar este erro">🗑️</button></div>`;
  const q = (s) => card.querySelector(s), fb = (ok, html) => (q('.err-fb').innerHTML = `<div class="feedback ${ok}">${html}</div>`);
  const change = (fn) => { const list = readErrors(), i = list.findIndex((x) => errKey(x) === errKey(e)); if (i >= 0) { fn(list, i); writeErrors(list); } };
  const solved = () => { change((list, i) => (list[i].fixed = true)); q('.err-ans').hidden = false; card.querySelectorAll('.opt, input, [data-a=check], [data-a=ok], [data-a=show]').forEach((x) => (x.disabled = true)); };
  const on = (a, fn) => { if (q(`[data-a=${a}]`)) q(`[data-a=${a}]`).onclick = fn; };
  on('say', () => speak(e.say));
  on('show', () => (q('.err-ans').hidden = false));
  on('ok', () => { change((list, i) => (list[i].fixed = true)); viewReview(); });
  on('del', () => { change((list, i) => list.splice(i, 1)); viewReview(); });
  on('check', () => {
    const v = q('input').value.trim(); if (!v) return;
    const r = textResult(v, e.accept || [e.right]);
    if (r.status === 'bad') return fb('bad', 'Ainda não. Tente de novo ou veja a resposta.');
    fb(r.status, r.status === 'ok' ? '<b>Isso mesmo!</b>' : r.html); solved();
  });
  if (q('input')) q('input').onkeydown = (ev) => { if (ev.key === 'Enter') q('[data-a=check]').click(); };
  card.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    if (b.dataset.o !== e.right) { b.classList.add('wrong'); b.disabled = true; return fb('bad', 'Ainda não. Tente outra.'); }
    b.classList.add('right'); fb('ok', '<b>Isso mesmo!</b>'); solved();
  }));
  return card;
}
