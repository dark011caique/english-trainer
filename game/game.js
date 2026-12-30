'use strict';
/* English Quest — protótipo v2. Depende de: llm.js, quests.js, world.js, tasks.js */

const KEY = 'et.game';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const taskById = (id) => ALL_TASKS.find((t) => t.id === id);

/* ---------- progresso ---------- */
let P = (() => { try { return Object.assign({ xp: 0, done: {} }, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return { xp: 0, done: {} }; } })();
const saveP = () => localStorage.setItem(KEY, JSON.stringify(P));
const doneCount = (lv) => ALL_TASKS.filter((t) => t.lv === lv && P.done[t.id]).length;
/** Configuração do app principal: o nível escolhido lá já libera as tarefas até ele. */
const APP = (() => { try { return JSON.parse(localStorage.getItem('englishTrainer.v1')) || {}; } catch { return {}; } })();
const APP_LV = Math.max(0, LV.indexOf(new URLSearchParams(location.search).get('level') || APP.level));
function maxUnlocked() { let u = 0; while (u < 4 && doneCount(LV[u]) >= NEED[LV[u]]) u++; return Math.max(u, APP_LV); }
const charLevel = () => maxUnlocked() + 1;
const isUnlocked = (t) => LV.indexOf(t.lv) <= maxUnlocked();

/** Conclui uma tarefa: soma XP na 1ª vez, salva e devolve se subiu de nível. */
function completeTask(id, pts) {
  const first = !P.done[id], before = charLevel();
  if (first) P.xp += pts; P.done[id] = Math.max(P.done[id] || 0, pts); saveP();
  if (R && R.task.id === id) { R = null; renderBanner(); }
  const after = charLevel(); renderAll();
  return { first, before, after };
}

/* ---------- estado do mundo ---------- */
let theme = 'office', scene = 0, world = 'office'; // theme = escritório/reino; scene = fase (0: A1–B1, 1: B2–C1); world = chave do mapa
const player = { x: 0, y: 0, dir: 'down', walk: 0, moving: false };
const keys = {};
let near = null, inDialog = false, R = null; // R = tarefa ativa em andamento
const WB = () => BUILT[world];

function setView(th, sc) {
  theme = th; scene = sc; world = th + (sc ? '2' : ''); const s = BUILT[world].spawn; player.x = s[0] * T; player.y = s[1] * T;
  if (R && mapOf(R.task) !== world) { R = null; renderBanner(); }
  renderAll();
}
const setWorld = (w) => setView(w.replace('2', ''), w.endsWith('2') ? 1 : 0);
const solidAt = (px, py) => {
  const tx = Math.floor(px / T), ty = Math.floor(py / T);
  if (tx < 0 || ty < 0 || tx >= W || ty >= H) return true;
  if (WB().solid[ty][tx]) return true;
  return Object.values(NPCS).some((n) => n.w === world && n.x === tx && n.y === ty) || enemies().some((e) => e.x === tx && e.y === ty);
};
const blocked = (x, y) => [[x + 8, y + 14], [x + T - 9, y + 14], [x + 8, y + T - 3], [x + T - 9, y + T - 3]].some(([a, b]) => solidAt(a, b));
const enemies = () => ALL_TASKS.filter((t) => t.type === 'battle' && mapOf(t) === world && !P.done[t.id]).map((t) => ({ ...t.enemy, task: t }));
const zoneAtPx = (px, py) => WB().zoneOf[Math.min(H - 1, Math.max(0, Math.floor(py / T)))][Math.min(W - 1, Math.max(0, Math.floor(px / T)))];
const zoneName = (key, x, y) => { const id = BUILT[key].zoneOf[y]?.[x]; const z = WORLD_DEFS[key].zones.find((q) => q.id === id); return z ? z.en : ''; };

/* ---------- desenho ---------- */
const cv = $('#cv'), ctx = cv.getContext('2d');
function draw(now) {
  const wb = WB();
  ctx.drawImage(wb.layer, 0, 0);
  // destaque da zona do "ir até"
  if (R && R.task.type === 'goto' && mapOf(R.task) === world) {
    const z = wb.def.zones.find((q) => q.id === R.task.steps[R.step].zone);
    if (z) { ctx.strokeStyle = `rgba(28,176,246,${.55 + Math.sin(now / 250) * .35})`; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.strokeRect(z.x * T + 2, z.y * T + 2, z.w * T - 4, z.h * T - 4); ctx.setLineDash([]); }
  }
  const list = [];
  wb.props.forEach((p) => list.push({ y: (p.y + p.h) * T, f: () => drawProp(ctx, p, now) }));
  // itens / pontos de busca da tarefa ativa
  if (R && mapOf(R.task) === world) {
    if (R.task.type === 'fetch') R.task.items.forEach((i, k) => { if (R.got.has(k)) return; list.push({ y: i.y * T + 40, f: () => {
      const by = i.y * T + 16 + Math.sin(now / 250 + k) * 2.5;
      if (i.tag) { ctx.font = 'bold 10px system-ui,sans-serif'; const w = Math.max(30, ctx.measureText(i.tag).width + 12); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1cb0f6'; ctx.lineWidth = 2; rr(ctx, i.x * T + 16 - w / 2, by - 9, w, 18, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#25506b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(i.tag, i.x * T + 16, by + 1); return; }
      shadow(ctx, i.x * T + 16, i.y * T + 28, 9, 3); emojiAt(ctx, i.em, i.x * T + 16, by, 24); } }); });
    // A1 e A2 veem o objeto (e reconhecem a palavra); do B1 em diante só um brilho, para achar pelas pistas
    if (R.task.type === 'search') R.task.spots.forEach((s, k) => { if (R.searched.has(k)) return; list.push({ y: s.y * T + 40, f: () => {
      if (LV.indexOf(R.task.lv) <= 1) { shadow(ctx, s.x * T + 16, s.y * T + 28, 9, 3); emojiAt(ctx, s.em, s.x * T + 16, s.y * T + 16 + Math.sin(now / 250 + k) * 2.5, 24); }
      else { ctx.globalAlpha = .6 + Math.sin(now / 220 + k * 2) * .4; emojiAt(ctx, '✨', s.x * T + 16, s.y * T + 14, 20); ctx.globalAlpha = 1; }
    } }); });
  }
  // inimigos
  enemies().forEach((e) => list.push({ y: e.y * T + T, f: () => {
    shadow(ctx, e.x * T + 16, e.y * T + 29, 13, 4);
    emojiAt(ctx, e.em, e.x * T + 16, e.y * T + 14 + Math.sin(now / 300 + e.x) * 2, 32);
    const un = isUnlocked(e.task); const mark = un ? '⚔️' : '🔒';
    emojiAt(ctx, mark, e.x * T + 16, e.y * T - 8 + (un ? Math.sin(now / 200) * 2 : 0), 15);
    label(e.x * T + 16, e.y * T + 38, e.task.lv);
    if (R && R.task.id === e.task.id) ring(e.x * T + 16, e.y * T + 22, now);
  } }));
  // NPCs
  Object.entries(NPCS).filter(([, n]) => n.w === world).forEach(([id, n]) => {
    const st = npcState(id), cx = n.x * T + 16, fy = n.y * T + 29;
    list.push({ y: fy + 1, f: () => {
      drawPerson(ctx, cx, fy, 'down', 0, false, PAL[id] || PAL.tom, now);
      const bob = st.kind === 'new' ? Math.sin(now / 220) * 2 : 0;
      emojiAt(ctx, st.kind === 'new' ? '❗' : st.kind === 'locked' ? '🔒' : '✅', cx, fy - 44 + bob, 16);
      label(cx, fy + 8, n.name.replace(' (padeiro)', ''));
      if (R && R.task.type === 'talk' && R.task.npc === id) ring(cx, fy - 6, now);
    } });
  });
  // jogador
  list.push({ y: player.y + T - 3, f: () => drawPerson(ctx, player.x + 16, player.y + T - 3, player.dir, player.walk, player.moving, PAL.hero, now) });
  list.sort((a, b) => a.y - b.y).forEach((o) => o.f());
}
function label(cx, y, text) { ctx.font = 'bold 9px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(text).width + 8; ctx.fillStyle = 'rgba(30,40,30,.6)'; rr(ctx, cx - w / 2, y - 6, w, 12, 5); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(text, cx, y); }
function ring(cx, cy, now) { ctx.strokeStyle = `rgba(28,176,246,${.5 + Math.sin(now / 200) * .4})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy + 6, 20 + Math.sin(now / 200) * 2, 9, 0, 0, 7); ctx.stroke(); }

/** Estado de um NPC: tem conversa nova liberada, bloqueada ou tudo feito. */
function npcState(id) {
  const ts = ALL_TASKS.filter((t) => t.type === 'talk' && t.npc === id);
  const next = ts.find((t) => !P.done[t.id]);
  if (!next) return { kind: 'done', task: ts[ts.length - 1] };
  return { kind: isUnlocked(next) ? 'new' : 'locked', task: next };
}

/* ---------- laço principal ---------- */
let last = performance.now();
function loop(now) {
  const dt = Math.min(40, now - last) / 16.67; last = now;
  if (!inDialog) {
    let dx = 0, dy = 0;
    if (keys.left) dx -= 1; if (keys.right) dx += 1; if (keys.up) dy -= 1; if (keys.down) dy += 1;
    player.moving = !!(dx || dy);
    if (player.moving) {
      const n = Math.hypot(dx, dy), sp = 2.5 * dt;
      const nx = player.x + (dx / n) * sp, ny = player.y + (dy / n) * sp;
      if (!blocked(nx, player.y)) player.x = nx;
      if (!blocked(player.x, ny)) player.y = ny;
      player.walk += .28 * dt;
      player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    }
    tickTask();
    near = nearest(); updatePrompt();
  }
  draw(now); requestAnimationFrame(loop);
}
function nearest() {
  const px = player.x + 16, py = player.y + 20; let best = null, bd = 46;
  const test = (c) => { const d = Math.hypot(px - c.x, py - c.y); if (d < bd) { bd = d; best = c; } };
  Object.entries(NPCS).filter(([, n]) => n.w === world).forEach(([id, n]) => test({ k: 'npc', id, x: n.x * T + 16, y: n.y * T + 18 }));
  enemies().forEach((e) => test({ k: 'enemy', id: e.task.id, x: e.x * T + 16, y: e.y * T + 18 }));
  if (R && mapOf(R.task) === world) {
    if (R.task.type === 'fetch') R.task.items.forEach((i, k) => { if (!R.got.has(k)) test({ k: 'item', id: k, x: i.x * T + 16, y: i.y * T + 18 }); });
    if (R.task.type === 'search') R.task.spots.forEach((s, k) => { if (!R.searched.has(k)) test({ k: 'spot', id: k, x: s.x * T + 16, y: s.y * T + 18 }); });
  }
  return best;
}
function updatePrompt() {
  const pr = $('#prompt'); if (!near) { pr.style.display = 'none'; return; }
  let h = '';
  if (near.k === 'npc') { const s = npcState(near.id), n = NPCS[near.id]; h = s.kind === 'locked' ? `🔒 ${n.name}: libera no nível ${LV.indexOf(s.task.lv) + 1} (${s.task.lv})` : `<b>E</b> · falar com <b>${esc(n.name)}</b>${s.kind === 'done' ? ' (repetir)' : ' · ' + esc(s.task.title)}`; }
  else if (near.k === 'enemy') { const t = taskById(near.id); h = isUnlocked(t) ? `<b>E</b> · enfrentar <b>${esc(t.enemy.name)}</b> (${t.lv})` : `🔒 ${esc(t.enemy.name)}: libera no nível ${LV.indexOf(t.lv) + 1} (${t.lv})`; }
  else if (near.k === 'item') h = '<b>E</b> · pegar este item';
  else if (near.k === 'spot') h = '<b>E</b> · procurar aqui';
  pr.innerHTML = h; pr.style.display = 'block';
}

/* ---------- tarefas ativas ---------- */
function startTask(id) {
  const t = taskById(id); if (!t || !isUnlocked(t)) return;
  if (mapOf(t) !== world) setView(t.world, sceneOfLv(t.lv));
  R ={ task: t, step: 0, got: new Set(), searched: new Set(), found: [], counts: {} };
  renderBanner(); renderBoard(); $('#banner').style.scrollMarginTop = document.querySelector('header').offsetHeight + 10 + 'px'; $('#banner').scrollIntoView({ behavior: 'smooth', block: 'start' }); // barra da tarefa + mapa visíveis
}
function reqText() {
  const t = R.task;
  if (t.type === 'fetch') { const done = Object.entries(t.want).map(([k, n]) => `${k} ${Math.min(R.counts[k] || 0, n)}/${n}`); return done.join(' · '); }
  if (t.type === 'search') return `${R.found.length}/${t.want.length} encontrados`;
  if (t.type === 'goto') return `passo ${R.step + 1}/${t.steps.length}`;
  return '';
}
function renderBanner() {
  const b = $('#banner');
  if (!R) { b.style.display = 'none'; return; }
  const t = R.task;
  b.style.display = 'flex'; b.classList.remove('showpt');
  b.innerHTML = `<div style="font-size:1.6rem">${TYPE_INFO[t.sub || t.type][0]}</div><div class="tx"><div class="en">${esc(t.en)}</div><div class="pt">${esc(t.pt)}</div></div>
    <span class="prog">${esc(reqText() || TYPE_INFO[t.sub || t.type][1])}</span><button class="btn sm" id="bpt">PT</button><button class="btn sm" id="bx">✕</button>`;
  $('#bpt').onclick = () => b.classList.toggle('showpt'); $('#bx').onclick = () => { R = null; renderBanner(); renderBoard(); };
}
let toastT;
function toast(msg, cls = '') { const t = $('#toast'); t.className = 'toast ' + cls; t.innerHTML = msg; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => (t.style.display = 'none'), 2300); }
function announceDone(res, pts, title) {
  const up = res.after > res.before ? `<br>⬆️ <b>Nível ${res.after} (${LV[res.after - 1]})!</b> Novas tarefas liberadas.` : '';
  toast(`🏆 ${esc(title)} concluída! ${res.first ? '+' + pts + ' XP' : ''}${up}`, 'ok');
}
function tickTask() {
  if (!R || R.task.type !== 'goto' || mapOf(R.task) !== world) return;
  const st = R.task.steps[R.step];
  if (zoneAtPx(player.x + 16, player.y + 24) === st.zone) {
    toast(`✅ You are in ${st.say}.`, 'ok'); R.step++;
    if (R.step >= R.task.steps.length) { const t = R.task, pts = 50 + LV.indexOf(t.lv) * 10; const res = completeTask(t.id, pts); setTimeout(() => announceDone(res, pts, t.title), 900); }
    else renderBanner();
  }
}
function act() {
  if (inDialog || !near) return;
  if (near.k === 'npc') { const s = npcState(near.id); if (s.kind === 'locked') return; return openTalk(s.task.id); }
  if (near.k === 'enemy') { const t = taskById(near.id); if (isUnlocked(t)) openBattle(t.id); return; }
  if (!R) return;
  if (near.k === 'item') {
    const it = R.task.items[near.id], need = R.task.want[it.en];
    if (need && (R.counts[it.en] || 0) < need) {
      R.got.add(near.id); R.counts[it.en] = (R.counts[it.en] || 0) + 1; toast(it.tag ? `✅ "${esc(it.tag)}" = <b>${esc(it.en)}</b>` : `✅ ${it.em} Got it: <b>${esc(it.en)}</b>`, 'ok'); renderBanner();
      if (Object.entries(R.task.want).every(([k, n]) => (R.counts[k] || 0) >= n)) { const t = R.task, pts = 50 + LV.indexOf(t.lv) * 10; const res = completeTask(t.id, pts); setTimeout(() => announceDone(res, pts, t.title), 1000); }
    } else if (logError('adventure', { q: `Tarefa: ${R.task.en}`, given: it.tag ? `${it.tag} (= ${it.en})` : it.en, right: Object.keys(R.task.want).join(', '), why: R.task.pt, open: true }), true) toast(it.tag ? `🏷️ "${esc(it.tag)}" means <b>${esc(it.en)}</b>.<br>That is not one of the words. 🙅` : `${it.em} That is <b>${esc(it.en)}</b>.<br>We don't need it. 🙅`, 'no');
  } else if (near.k === 'spot') {
    const s = R.task.spots[near.id]; R.searched.add(near.id);
    if (R.task.want.includes(s.en)) {
      R.found.push(s.en); toast(`✅ ${s.em} You found <b>${esc(s.en)}</b>!`, 'ok'); renderBanner();
      if (R.found.length >= R.task.want.length) { const t = R.task, pts = 60 + LV.indexOf(t.lv) * 12; const res = completeTask(t.id, pts); setTimeout(() => announceDone(res, pts, t.title), 1000); }
    } else toast(`${s.em} Only <b>${esc(s.en)}</b> here.<br>Keep looking! 🔍`, 'no');
  }
}

/* ---------- entrada ---------- */
const MAP = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
addEventListener('keydown', (e) => {
  if (inDialog || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if (MAP[e.key]) { keys[MAP[e.key]] = true; e.preventDefault(); }
  if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') { e.preventDefault(); act(); }
});
addEventListener('keyup', (e) => { if (MAP[e.key]) keys[MAP[e.key]] = false; });
document.querySelectorAll('#dpad [data-k]').forEach((b) => {
  const k = b.dataset.k; const on = (v) => (e) => { keys[k] = v; e.preventDefault(); };
  ['pointerdown'].forEach((ev) => b.addEventListener(ev, on(true))); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, on(false)));
});
$('#talk').onclick = act; $('#prompt').onclick = act;

/* ---------- topo e painel de quadros ---------- */
function renderTabs() {
  const un2 = maxUnlocked() >= 3;
  $('#tabs').innerHTML = Object.entries(WORLD_DEFS).filter(([k]) => !k.endsWith('2')).map(([k, w]) => `<button class="btn ${k === theme ? 'on' : ''}" data-th="${k}">${w.name}</button>`).join('') +
    `<span style="width:8px"></span><button class="btn ${scene === 0 ? 'on' : ''}" data-sc="0">Fase 1 · A1–B1</button><button class="btn ${scene === 1 ? 'on' : ''}" data-sc="1" ${un2 ? '' : 'disabled title="Complete o B1 para liberar"'}>${un2 ? '' : '🔒 '}Fase 2 · B2–C1</button>`;
  document.querySelectorAll('#tabs [data-th]').forEach((b) => (b.onclick = () => setView(b.dataset.th, scene)));
  document.querySelectorAll('#tabs [data-sc]').forEach((b) => (b.onclick = () => !b.disabled && setView(theme, +b.dataset.sc)));
}
function renderTop() { const lv = charLevel(); $('#lvl').innerHTML = `Nv ${lv} · ${LV[lv - 1]} · ⭐ ${P.xp} XP`; }
function renderBoard() {
  const cur = maxUnlocked(), lvNow = LV[cur], lvls = SCENES[scene];
  $('#board-t').textContent = `Tarefas — ${WORLD_DEFS[world].name}`;
  const need = NEED[lvNow], got = Math.min(need, doneCount(lvNow));
  $('#need').innerHTML = cur >= 4 && got >= need ? '🎉 Nível máximo!' : `Nível <b>${lvNow}</b>: ${got}/${need} tarefas para subir <span class="bar"><i style="width:${got / need * 100}%"></i></span>`;
  let html = '';
  lvls.forEach((lv) => {
    const li = LV.indexOf(lv), ts = ALL_TASKS.filter((t) => t.world === theme && t.lv === lv); if (!ts.length) return;
    const locked = li > cur, d = ts.filter((t) => P.done[t.id]).length;
    html += `<details ${li === cur ? 'open' : ''}><summary class="lvh ${li === cur ? 'cur' : locked ? 'lock' : ''}"><span class="tag">${lv}</span>${LV_INFO[lv]} · ${d}/${ts.length}${li === cur ? ' · <span style="color:var(--primary-d)">seu nível</span>' : locked ? ' 🔒' : ''}</summary><div class="cards">`;
    ts.forEach((t) => {
      const [ic, ty] = TYPE_INFO[t.sub || t.type]; const isAct = R && R.task.id === t.id;
      const where = t.type === 'talk' ? `📍 ${NPCS[t.npc].name} · ${zoneName(NPCS[t.npc].w, NPCS[t.npc].x, NPCS[t.npc].y)}` : t.type === 'battle' ? `📍 ${t.enemy.name} · ${zoneName(mapOf(t), t.enemy.x, t.enemy.y) || 'estrada'}` : '';
      const btn = t.type === 'talk' || t.type === 'battle' ? (isAct ? '' : `<button class="btn sm" data-go="${t.id}" ${locked ? 'disabled' : ''}>📍 Marcar</button>`) : `<button class="btn sm pri" data-go="${t.id}" ${locked ? 'disabled' : ''}>${isAct ? '↻ Reiniciar' : '▶ Começar'}</button>`;
      html += `<div class="q ${P.done[t.id] ? 'done' : locked ? 'locked' : isAct ? 'act' : ''}" data-q="${t.id}"><div class="top"><span class="ic">${ic}</span><span class="ti">${esc(t.title)}</span><span>${P.done[t.id] ? '✅' : locked ? '🔒' : ''}</span></div>
        <div class="ty">${ty}</div><div class="en">${esc(t.en)}</div><div class="pt">${esc(t.pt)}</div><div class="where">${where}</div>
        <div class="row"><button class="btn sm" data-pt="${t.id}">👁️ PT</button>${locked ? '' : btn}</div></div>`;
    });
    html += '</div></details>';
  });
  $('#board').innerHTML = html;
  document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => startTask(b.dataset.go)));
  document.querySelectorAll('[data-pt]').forEach((b) => (b.onclick = () => b.closest('.q').classList.toggle('showpt')));
}
let seen2 = maxUnlocked() >= 3;
function renderAll() {
  if (!inDialog && !seen2 && maxUnlocked() >= 3) { seen2 = true; setTimeout(() => { setView(theme, 1); toast('🚪 <b>Nova fase desbloqueada!</b><br>Você chegou ao B2: novo cenário.', 'ok'); }, 300); }
  renderTabs(); renderTop(); renderBoard();
}

/* ---------- caixa inferior (conversa e batalha) ---------- */
function say(text) { try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .95; speechSynthesis.speak(u); } catch {} }
function openBox() { inDialog = true; Object.keys(keys).forEach((k) => (keys[k] = false)); player.moving = false; $('#prompt').style.display = 'none'; $('#dlg').style.display = 'flex'; }
function closeBox() { inDialog = false; D = null; B = null; $('#dlg').style.display = 'none'; try { speechSynthesis.cancel(); } catch {} renderAll(); }
function add(cls, html) { const l = $('#log'); const d = document.createElement('div'); d.className = 'm ' + cls; d.innerHTML = html; l.appendChild(d); l.scrollTop = l.scrollHeight; return d; }

/* ----- conversa ----- */
let D = null;
function openTalk(id) {
  const q = QUESTS[id];
  D = { id, q, mode: LLM.ready ? 'ai' : 'guided', step: 0, mistakes: 0, reached: new Set(), history: [], busy: false, done: false };
  openBox(); renderTalk(); D.mode === 'guided' ? guidedStep() : aiStart();
}
function renderTalk() {
  const q = D.q, n = NPCS[q.npc];
  $('#box').innerHTML = `
    <div class="box-h"><div class="av">${n.em}</div><div class="t"><b>${esc(q.title)}</b><small>${esc(n.name)} · nível ${q.lv}</small></div>
      <button class="btn sm ${D.mode === 'guided' ? 'on' : ''}" data-m="guided">Guiado</button><button class="btn sm ${D.mode === 'ai' ? 'on' : ''}" data-m="ai" ${LLM.ready ? '' : 'disabled title="Configure uma IA no app (Config)"'}>Livre (IA)</button>
      <button class="btn sm" id="x">✕</button></div>
    <div class="goals" id="goals"></div><div class="log" id="log"></div><div class="ctrl" id="ctrl"></div>`;
  $('#x').onclick = closeBox;
  document.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { if (b.disabled || D.done || D.mode === b.dataset.m) return; D.mode = b.dataset.m; D.step = 0; D.history = []; D.reached = new Set(); D.mistakes = 0; renderTalk(); D.mode === 'guided' ? guidedStep() : aiStart(); }));
  renderGoals();
}
function renderGoals() {
  $('#goals').innerHTML = '<b style="font-size:.76rem;color:var(--muted)">OBJETIVOS</b>' + D.q.goalsPt.map((g, i) => { const d = D.mode === 'guided' ? D.step > i : D.reached.has(i); return `<div class="g ${d ? 'done' : ''}">${d ? '✅' : '⬜'} ${esc(g)}</div>`; }).join('');
}
function guidedStep() {
  const s = D.q.script[D.step]; if (!s) return talkWin();
  renderGoals(); add('npc', esc(s.npc)); say(s.npc);
  const opts = shuffle(s.options);
  $('#ctrl').innerHTML = '<div class="hint">Escolha a melhor resposta:</div>' + opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.t)}</button>`).join('');
  $('#ctrl').querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    const o = opts[+b.dataset.i];
    if (o.ok) { b.classList.add('right'); add('me', esc(o.t)); D.step++; setTimeout(() => (D.q.script[D.step] ? guidedStep() : (renderGoals(), talkWin())), 450); }
    else { logError('adventure', { q: `${D.q.title} — “${s.npc}”`, given: o.t, right: s.options.find((x) => x.ok).t, why: o.why, options: s.options.map((x) => x.t) }); D.mistakes++; b.disabled = true; b.classList.add('wrong'); add('bad', `❌ <b>"${esc(o.t)}"</b><br>${esc(o.why || 'Não é a melhor opção.')}`); }
  }));
}
function aiSystem() {
  const q = D.q;
  return `You are role-playing in an English-learning game. Stay in character.
CHARACTER: ${q.role}.
SCENE: ${q.scene}
The learner's CEFR level is ${q.lv}. Speak at that level: short natural replies (1-3 sentences), vocabulary and grammar appropriate to ${q.lv}, no Portuguese inside "reply".
The learner must achieve these goals through the conversation:
${q.goals.map((g, i) => `${i}: ${g}`).join('\n')}
Naturally steer the conversation so the learner can do each goal. Mark a goal as reached ONLY if the learner actually did it in understandable English at about ${q.lv} level (a goal that asks for a specific grammar structure needs that structure).
Reply ONLY with JSON, no markdown:
{"reply":"your in-character line","tip":"if the learner's last message had a mistake, explain it IN BRAZILIAN PORTUGUESE in 1-2 sentences: what is wrong, why, and the corrected sentence; else empty string","reached":[indices of ALL goals reached so far]}
When every goal is reached, make "reply" a natural closing line.`;
}
const parseJson = (t) => { const m = String(t).match(/\{[\s\S]*\}/); if (!m) throw new Error('resposta sem JSON'); return JSON.parse(m[0]); };
async function aiTurn(userText) {
  D.busy = true; setCtrl(true); D.history.push({ role: 'user', content: userText });
  const load = add('npc', '<small>…</small>');
  try {
    const raw = await LLM.ask({ system: aiSystem(), messages: D.history.slice(-14), maxTokens: 500 });
    let r; try { r = parseJson(raw); } catch { r = { reply: String(raw).slice(0, 300), tip: '', reached: [...D.reached] }; }
    D.history.push({ role: 'assistant', content: JSON.stringify({ reply: r.reply, reached: r.reached }) });
    load.innerHTML = esc(r.reply || '...'); say(r.reply || '');
    if (r.tip && !/^(none|ok)$/i.test(r.tip.trim())) { if (!userText.startsWith('(')) logError('adventure', { q: `Conversa “${D.q.title}”: você escreveu “${userText}”`, given: userText, why: r.tip, open: true }); D.mistakes++; add('tip', '💡 ' + esc(r.tip)); }
    (r.reached || []).forEach((i) => Number.isInteger(i) && i >= 0 && i < D.q.goals.length && D.reached.add(i));
    renderGoals();
    if (D.reached.size >= D.q.goals.length) { D.busy = false; return setTimeout(talkWin, 900); }
  } catch (e) { load.className = 'm bad'; load.innerHTML = '⚠️ ' + esc(e.message) + '<br><small>Troque para o modo Guiado ou verifique a IA em Config.</small>'; D.history.pop(); }
  D.busy = false; setCtrl(false);
}
function aiStart() {
  $('#ctrl').innerHTML = `<div class="hint">💬 Escreva em inglês (ou use o microfone 🎤). <a href="#" id="hint" style="color:var(--primary)">Preciso de uma dica</a></div>
    <div class="row"><input id="inp" autocomplete="off" placeholder="Type your answer…"><button class="btn" id="mic">🎤</button><button class="btn pri" id="send">Enviar</button></div>`;
  const send = () => { const v = $('#inp').value.trim(); if (!v || D.busy) return; $('#inp').value = ''; add('me', esc(v)); aiTurn(v); };
  $('#send').onclick = send; $('#inp').onkeydown = (e) => { if (e.key === 'Enter') send(); };
  $('#hint').onclick = (e) => { e.preventDefault(); const i = D.q.goals.findIndex((_, k) => !D.reached.has(k)); add('tip', '💡 Dica: <i>' + esc(D.q.hints[Math.max(0, i)] || '') + '</i>'); };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) $('#mic').style.display = 'none'; else $('#mic').onclick = () => { const r = new SR(); r.lang = 'en-US'; r.onresult = (e) => { $('#inp').value = e.results[0][0].transcript; send(); }; try { r.start(); } catch {} };
  $('#inp').focus(); aiTurn('(The learner walks up to you. Start the conversation in character.)');
}
function setCtrl(dis) { const i = $('#inp'); if (!i) return; i.disabled = dis; $('#send').disabled = dis; if (!dis) i.focus(); }
function talkWin() {
  if (!D || D.done) return; D.done = true;
  const pts = Math.max(40, 100 - D.mistakes * 12), res = completeTask(D.id, pts);
  $('#ctrl').innerHTML = `<div class="win"><div style="font-size:2.4rem">🏆</div><h2>Missão cumprida!</h2><p>${res.first ? `+${pts} XP` : 'Repetida (XP não soma de novo)'} · erros: ${D.mistakes}</p>
    ${res.after > res.before ? `<p style="color:var(--warn);font-weight:800">⬆️ Nível ${res.after} (${LV[res.after - 1]})! Novas tarefas liberadas.</p>` : ''}<button class="btn pri" id="ok">Continuar</button></div>`;
  $('#ok').onclick = closeBox; renderGoals();
}

/* ----- batalha: ataque (você acerta a frase) e defesa (responda ao inimigo) ----- */
let B = null;
function openBattle(id) {
  const t = taskById(id);
  B = { t, hp: t.enemy.hp, max: t.enemy.hp, hearts: 3, phase: 'atk', mistakes: 0, used: { atk: [], def: [] }, q: null, hits: 0 };
  openBox(); renderBattle(); nextQ();
}
function renderBattle() {
  const e = B.t.enemy;
  $('#box').innerHTML = `
    <div class="arena"><div class="fighter"><span class="sp" id="hero">🧑‍🎓</span><div class="nm">Você</div><div class="hearts" id="hearts"></div></div><div class="vs">⚔️</div>
      <div class="fighter"><span class="sp" id="foe">${e.em}</span><div class="nm">${esc(e.name)} · ${B.t.lv}</div><div class="hp"><i id="foehp"></i></div></div></div>
    <div class="phase" id="phase"></div><div class="qtext" id="qt"></div><div class="log" id="log" style="min-height:0;padding-top:0"></div><div class="ctrl" id="ctrl"></div>`;
  updBars();
}
function updBars() { $('#hearts').textContent = '❤️'.repeat(B.hearts) + '🖤'.repeat(3 - B.hearts); $('#foehp').style.width = (B.hp / B.max * 100) + '%'; }
function pickQ(kind) {
  const arr = BATTLE[(FLAVOR[B.t.world] === 'office' ? 'office' : '') + B.t.lv][kind]; if (B.used[kind].length >= arr.length) B.used[kind] = [];
  let i; do { i = Math.floor(Math.random() * arr.length); } while (B.used[kind].includes(i)); B.used[kind].push(i);
  const [q0, ok, w1, w2, why] = arr[i], en = B.t.enemy.en, q = en ? q0.replace(/^The [A-Za-z ]+? says/, 'The ' + en + ' says') : q0; return { q, why, opts: shuffle([{ t: ok, ok: 1 }, { t: w1 }, { t: w2 }]) };
}
function nextQ() {
  B.q = pickQ(B.phase); $('#log').innerHTML = '';
  const atk = B.phase === 'atk';
  $('#phase').className = 'phase ' + B.phase; $('#phase').textContent = atk ? '⚔️ SEU ATAQUE — acerte a frase para golpear!' : '🛡️ DEFESA — o inimigo ataca! Responda certo para bloquear.';
  $('#qt').textContent = B.q.q; if (!atk) say(B.q.q.replace(/^.*?says:\s*/, '').replace(/"/g, ''));
  $('#ctrl').innerHTML = B.q.opts.map((o, i) => `<button class="opt" data-i="${i}">${esc(o.t)}</button>`).join('');
  $('#ctrl').querySelectorAll('.opt').forEach((b) => (b.onclick = () => answerB(+b.dataset.i)));
}
function fx(id, cls) { const el = $('#' + id); el.classList.remove('shake', 'lunge', 'lungeL', 'block'); void el.offsetWidth; el.classList.add(cls); }
function answerB(i) {
  const o = B.q.opts[i], atk = B.phase === 'atk';
  document.querySelectorAll('#ctrl .opt').forEach((b, k) => { b.disabled = true; if (B.q.opts[k].ok) b.classList.add('right'); else if (k === i) b.classList.add('wrong'); });
  if (o.ok) {
    if (atk) { B.hp--; fx('hero', 'lunge'); setTimeout(() => fx('foe', 'shake'), 250); add('good', '💥 Acertou! Golpe certeiro.'); }
    else { fx('hero', 'block'); add('good', '🛡️ Bloqueou o ataque!'); }
  } else {
    B.mistakes++;
    if (atk) { fx('foe', 'lungeL'); add('bad', `❌ Errou o golpe.<br>${esc(B.q.why)}`); }
    else { B.hearts--; fx('foe', 'lungeL'); setTimeout(() => fx('hero', 'shake'), 250); add('bad', `💔 Você foi atingido!<br>${esc(B.q.why)}`); }
  }
  const right = B.q.opts.find((x) => x.ok).t, info = { q: B.q.q, right, options: B.q.opts.map((x) => x.t) };
  if (o.ok) fixError('adventure', info); else logError('adventure', { ...info, given: o.t, why: B.q.why });
  updBars();
  const cont = document.createElement('button'); cont.className = 'btn pri'; cont.textContent = 'Continuar ▶'; $('#ctrl').appendChild(cont);
  cont.onclick = () => {
    if (B.hp <= 0) return battleEnd(true);
    if (B.hearts <= 0) return battleEnd(false);
    if (atk) B.phase = 'def'; else B.phase = 'atk';
    nextQ();
  };
}
function battleEnd(win) {
  $('#phase').textContent = ''; $('#qt').textContent = '';
  if (win) {
    const pts = Math.max(40, 90 + LV.indexOf(B.t.lv) * 10 - B.mistakes * 8), id = B.t.id, mist = B.mistakes, res = completeTask(id, pts);
    $('#ctrl').innerHTML = `<div class="win"><div style="font-size:2.6rem">🏆</div><h2>Vitória!</h2><p>${res.first ? `+${pts} XP` : 'Repetida'} · erros: ${mist}</p>
      ${res.after > res.before ? `<p style="color:var(--warn);font-weight:800">⬆️ Nível ${res.after} (${LV[res.after - 1]})! Novas tarefas liberadas.</p>` : ''}<button class="btn pri" id="ok">Continuar</button></div>`;
    $('#ok').onclick = closeBox;
  } else {
    $('#ctrl').innerHTML = `<div class="win"><div style="font-size:2.6rem">😵</div><h2 style="color:var(--bad-tx)">Você foi derrotado</h2><p>Revise os erros e tente de novo!</p><div class="row" style="justify-content:center"><button class="btn pri" id="again">Tentar de novo</button><button class="btn" id="ok">Sair</button></div></div>`;
    $('#again').onclick = () => { const id = B.t.id; openBattle(id); }; $('#ok').onclick = closeBox;
  }
}

/* ---------- início ---------- */
window.__game = { P, ALL_TASKS, setView, applyThemeWords, mapOf, NPCS, BUILT, player, get R() { return R; }, get D() { return D; }, get B() { return B; }, setWorld, startTask, act, openTalk, openBattle, charLevel, maxUnlocked, isUnlocked, completeTask, get near() { return near; } };

/* ---------- partida: tema e nível vêm do app principal ---------- */
function themeList() { return { ...VOCAB, ...Object.fromEntries((APP.themes || []).map((t) => [t.id, t])) }; }
let themeId = 'food';
function applyThemeWords(id) {
  const ths = themeList(); themeId = ths[id] ? id : 'food'; genWords(themeId, ths[themeId]);
}
function boot() {
  try { loadScenarios().forEach(registerScenario); } catch (e) { console.warn('cenários salvos inválidos', e); }
  applyThemeWords(new URLSearchParams(location.search).get('theme') || 'food');
  setView('office', maxUnlocked() >= 3 ? 1 : 0); requestAnimationFrame(loop); initScnUI();
}
boot();
