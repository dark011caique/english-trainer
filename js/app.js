'use strict';

/* =========================================================
   Estado e progresso (salvo no localStorage)
   ========================================================= */
const STORE = 'englishTrainer.v1';
const DEFAULTS = {
  level: 'A1', placementDone: false,
  xp: 0, streak: 0, lastDay: null, days: {},
  lessons: {},            // id -> { best, attempts, done }
  mistakes: [],           // exercícios que errei
  stats: { answered: 0, correct: 0 },
  settings: { rate: 0.95, goal: 50, voice: '', model: 'claude-haiku-5-5' },
  custom: [],             // lições geradas por IA
  themes: [],             // temas de vocabulário gerados por IA
  recent: [],             // últimas respostas (true/false) p/ sugerir nível
};
const ALL = () => LESSONS.concat(S.custom || [], COMMUNITY.lesson); // inclui as lições aprovadas da comunidade

function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE));
    if (!raw) return structuredClone(DEFAULTS);
    const s = Object.assign(structuredClone(DEFAULTS), raw);
    s.settings = Object.assign({}, DEFAULTS.settings, raw.settings);
    s.stats = Object.assign({}, DEFAULTS.stats, raw.stats);
    s.custom = raw.custom || []; s.themes = raw.themes || []; s.recent = raw.recent || [];
    return s;
  } catch { return structuredClone(DEFAULTS); }
}
let S = loadState();
const save = () => localStorage.setItem(STORE, JSON.stringify(S));

const dayKey = (d = new Date()) => d.toLocaleDateString('sv-SE');
function addXP(n) {
  const today = dayKey();
  S.xp += n;
  S.days[today] = (S.days[today] || 0) + n;
  if (S.lastDay !== today) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    S.streak = S.lastDay === dayKey(y) ? S.streak + 1 : 1;
    S.lastDay = today;
  }
  save();
}
const levelIdx = (id) => LEVELS.findIndex((l) => l.id === id);

/* =========================================================
   Utilidades
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, n) => shuffle(a).slice(0, n);

/* =========================================================
   Voz: síntese (ouvir) e reconhecimento (repetir)
   ========================================================= */
let voices = [];
// Pontua as vozes: as "Natural/Neural" (Edge) e "Google" soam bem melhores que as vozes locais antigas.
function voiceScore(v) {
  const n = v.name.toLowerCase();
  let s = 0;
  if (/natural/.test(n)) s += 100;
  if (/neural/.test(n)) s += 90;
  if (/online/.test(n)) s += 40;
  if (/google/.test(n)) s += 50;
  if (/aria|jenny|guy|ava|andrew|emma|brian|samantha|daniel|karen/.test(n)) s += 20;
  if (v.lang === 'en-US') s += 10; else if (v.lang === 'en-GB') s += 6;
  if (/zira|david|mark|desktop/.test(n)) s -= 15; // vozes locais robóticas do Windows
  return s;
}
function loadVoices() {
  voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en')).sort((a, b) => voiceScore(b) - voiceScore(a));
}
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

function browserSpeak(text, slow = false, onend) {
  if (!('speechSynthesis' in window)) { alert('Seu navegador não suporta voz. Use Chrome ou Edge.'); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = slow ? Math.max(0.5, S.settings.rate - 0.35) : S.settings.rate;
  const v = voices.find((x) => x.voiceURI === S.settings.voice) || voices[0];
  if (v) { u.voice = v; u.lang = v.lang; }
  if (onend) { u.onend = onend; u.onerror = onend; }
  speechSynthesis.speak(u);
}
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

/* =========================================================
   Corretor
   ========================================================= */
const CONTR = [
  [/\bi'm\b/g, 'i am'], [/\byou're\b/g, 'you are'], [/\bwe're\b/g, 'we are'], [/\bthey're\b/g, 'they are'],
  [/\b(he|she|it|that|there|what|who)'s\b/g, '$1 is'], [/\bi've\b/g, 'i have'], [/\b(you|we|they)'ve\b/g, '$1 have'],
  [/\b(i|you|he|she|it|we|they)'ll\b/g, '$1 will'], [/\b(i|you|he|she|it|we|they)'d\b/g, '$1 would'],
  [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'],
  [/\b(is|are|was|were|do|does|did|have|has|had|would|could|should|must)n't\b/g, '$1 not'],
];
function norm(s) {
  s = s.toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"“”]/g, ' ');
  for (const [re, to] of CONTR) s = s.replace(re, to);
  return s.replace(/\s+/g, ' ').trim();
}
function lev(a, b) { // Levenshtein para strings ou arrays
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
function wordDiff(user, right) { // destaca o que está errado (vermelho) e o que faltou/correto (verde)
  const u = user.split(' ').filter(Boolean), r = right.split(' ').filter(Boolean);
  const L = Array.from({ length: u.length + 1 }, () => Array(r.length + 1).fill(0));
  for (let i = u.length - 1; i >= 0; i--) for (let j = r.length - 1; j >= 0; j--)
    L[i][j] = u[i] === r[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  let i = 0, j = 0, out = [];
  while (i < u.length && j < r.length) {
    if (u[i] === r[j]) { out.push(esc(u[i])); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) out.push(`<del>${esc(u[i++])}</del>`);
    else out.push(`<ins>${esc(r[j++])}</ins>`);
  }
  while (i < u.length) out.push(`<del>${esc(u[i++])}</del>`);
  while (j < r.length) out.push(`<ins>${esc(r[j++])}</ins>`);
  return out.join(' ');
}
/** Corrige a resposta digitada: retorna { status:'ok'|'almost'|'bad', best, diff } */
function grade(input, answers, allowTypo = true) {
  const u = norm(input);
  const cands = answers.map((a) => ({ raw: a, n: norm(a) }));
  if (u && cands.some((c) => c.n === u)) return { status: 'ok' };
  let best = cands[0], bd = Infinity;
  for (const c of cands) { const d = lev(u, c.n); if (d < bd) { bd = d; best = c; } }
  if (allowTypo && u && bd <= 1 && best.n.length > 6) return { status: 'almost', best: best.raw, diff: wordDiff(u, best.n) };
  return { status: 'bad', best: best.raw, diff: u ? wordDiff(u, best.n) : '' };
}
function similarity(a, b) {
  a = norm(a).split(' '); b = norm(b).split(' ');
  return 1 - lev(a, b) / Math.max(a.length, b.length, 1);
}

/* =========================================================
   Navegação / telas
   ========================================================= */
const main = $('#main');
let current = 'home';
function go(view, arg) {
  stopSpeech();
  clearInterval(window.gameTimer);
  hideWordPop();
  if (typeof chat !== 'undefined') { chat.active = false; stopListen(true); }
  current = view;
  document.querySelectorAll('nav button').forEach((b) => b.classList.toggle('active', b.dataset.v === view));
  ({ home: viewHome, lessons: viewLessons, lesson: viewLesson, review: viewReview, progress: viewProgress, settings: viewSettings, placement: startPlacement, chat: viewChat, games: viewGames, trail: viewTrail, clip: viewClip, community: viewCommunity, reading: viewReading, produce: viewProduce, material: viewMaterial, shorts: viewShorts, sim: viewSim, notebook: viewNotebook, essay: viewEssay, report: viewReport }[view])(arg);
  window.scrollTo(0, 0);
  updateChips();
}
function stopSpeech() { clipStop(); SH.seq++; SIM.run++; TTS.stop(); if ('speechSynthesis' in window) speechSynthesis.cancel(); if (recog) { try { recog.abort(); } catch {} } }
function updateChips() {
  $('#chip-xp').textContent = `⭐ ${S.xp} XP`;
  $('#chip-streak').textContent = `🔥 ${S.streak}`;
  $('#chip-level').value = S.level;
}
// o nível pode ser trocado a qualquer momento, em qualquer tela
$('#chip-level').innerHTML = LEVELS.map((l) => `<option value="${l.id}">${l.id}</option>`).join('');
$('#chip-level').addEventListener('change', (e) => {
  S.level = e.target.value; lessonTab = S.level; S.recent = []; save();
  if (['home', 'lessons', 'games', 'shorts', 'sim'].includes(current)) go(current);
});
document.querySelectorAll('nav button').forEach((b) => b.addEventListener('click', () => b.dataset.v && go(b.dataset.v)));
$('.logo').addEventListener('click', () => go('home'));

function stars(best) {
  const n = best >= 90 ? 3 : best >= 70 ? 2 : best >= 50 ? 1 : 0;
  return `<span class="stars">${[0, 1, 2].map((i) => `<span class="${i < n ? 'on' : ''}">★</span>`).join('')}</span>`;
}
function ring(pct, label) {
  const r = 46, c = 2 * Math.PI * r, p = Math.min(1, pct);
  return `<svg class="ring" viewBox="0 0 110 110"><circle cx="55" cy="55" r="${r}" fill="none" style="stroke:var(--line)" stroke-width="10"/>
    <circle cx="55" cy="55" r="${r}" fill="none" stroke="#4f6df5" stroke-width="10" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 55 55)"/>
    <text x="55" y="60" text-anchor="middle" font-size="16" style="fill:var(--text)">${label}</text></svg>`;
}
function nextLesson() {
  const lv = LESSONS.filter((l) => l.level === S.level);
  return nextTrailLesson() || lv[0] || null;
}

/* ---------- Início ---------- */
function viewHome() {
  const today = S.days[dayKey()] || 0, goal = S.settings.goal;
  const nl = nextLesson();
  const lv = LEVELS[levelIdx(S.level)];
  const plan = todayPlan();
  const prog = levelProgress(S.level), weak = weakLessons()[0];
  main.innerHTML = `
    <h1>Olá! Vamos praticar inglês 👋</h1>
    <p class="sub">Seu nível atual: <span class="badge ${S.level}">${S.level}</span> ${lv.name} — ${lv.desc}</p>
    ${S.placementDone ? '' : `<div class="card"><h2 style="margin-top:0">Descubra seu nível</h2>
      <p>Faça um teste rápido de 15 perguntas e o app escolhe as lições ideais para você.</p>
      <button class="btn big" id="b-place">Fazer teste de nível</button>
      <button class="btn ghost" id="b-skip">Prefiro escolher</button></div>`}
    <div class="grid">
      <div class="card row">${ring(today / goal, `${today}/${goal}`)}
        <div><b>Meta diária</b><div class="sub" style="margin:0">${today >= goal ? '✅ Meta batida!' : `Faltam ${goal - today} XP`}</div></div></div>
      <div class="card"><div class="row">
        <div class="stat"><div class="n">🔥 ${S.streak}</div><div class="l">dias seguidos</div></div>
        <div class="stat"><div class="n">⭐ ${S.xp}</div><div class="l">XP total</div></div>
        <div class="stat"><div class="n">${S.stats.answered ? Math.round((S.stats.correct / S.stats.answered) * 100) : 0}%</div><div class="l">acertos</div></div>
      </div></div>
    </div>
    <div class="card"><div class="row"><b>📅 Treino de hoje</b><div class="spacer"></div><span class="sub" style="margin:0">${plan.filter((p) => p.done).length}/${plan.length}</span></div>
      <div class="bar" style="margin:8px 0"><i style="width:${(plan.filter((p) => p.done).length / plan.length) * 100}%"></i></div>
      ${plan.map((p, i) => `<div class="plan-i ${p.done ? 'done' : ''}"><span>${p.done ? '✅' : p.icon}</span><div style="flex:1"><b>${p.name}</b><div class="hint" style="margin:0">${esc(p.info)}</div></div><button class="btn ${p.done ? 'ghost' : 'sec'}" data-plan="${i}">${p.done ? 'Repetir' : 'Fazer'}</button></div>`).join('')}</div>
    <div class="card"><div class="row"><b>🗺️ Sua trilha · ${S.level}</b><div class="spacer"></div><span class="sub" style="margin:0">${prog.done}/${prog.total} unidades · ${prog.pct}%</span></div>
      <div class="bar" style="margin:8px 0"><i style="width:${prog.pct}%"></i></div>
      ${weak ? `<div class="feedback almost" style="margin:0 0 8px">⚠️ Domínio baixo em <b style="display:inline">${esc(weak.title)}</b> (${mastery(weak.id)}%). Vale revisar antes de avançar. <button class="btn sec" id="b-weak">Revisar</button></div>` : ''}
      <button class="btn ghost" id="b-trail">Ver trilha completa</button></div>
    <h2>Continuar</h2>
    <div class="card lesson-item" id="b-next"><div><span class="rec-tag">RECOMENDADA</span>
      <div style="font-weight:800;font-size:1.1rem">${nl ? esc(nl.title) : '✨ Lição personalizada com IA'}</div><div class="sub" style="margin:0">Nível ${S.level}${nl ? '' : ' — peça qualquer tema à IA'}</div></div>
      <div class="spacer"></div><button class="btn">Começar</button></div>
    <h2>Treinos rápidos</h2>
    <div class="grid">
      <div class="card"><b>🗣️ Conversar com o tutor</b><p class="sub">Fale em inglês de verdade e receba correções na hora (IA).</p><button class="btn" id="b-chat">Conversar</button></div>
      <div class="card"><b>🎮 Jogos</b><p class="sub">Caça-palavras, quiz, memória e mais.</p><button class="btn" id="b-games">Jogar</button></div>
      <div class="card"><b>🎧 Ouvir e repetir</b><p class="sub">Ditado e pronúncia com as frases do seu nível.</p><button class="btn sec" id="b-voice">Treinar voz</button></div>
      <div class="card"><b>🔁 Revisar erros</b><p class="sub">${pendingErrors()} erro(s) para rever.</p><button class="btn sec" id="b-rev">Revisar</button></div>
    </div>`;
  $('#b-next').onclick = () => (nl ? go('lesson', nl.id) : go('lessons'));
  $('#b-trail').onclick = () => { trailTab = S.level; go('trail'); };
  if ($('#b-weak')) $('#b-weak').onclick = () => go('lesson', weak.id);
  main.querySelectorAll('[data-plan]').forEach((b) => (b.onclick = () => plan[b.dataset.plan].run()));
  $('#b-chat').onclick = () => go('chat');
  $('#b-games').onclick = () => go('games');
  $('#b-voice').onclick = startVoiceTraining;
  $('#b-rev').onclick = () => go('review');
  if ($('#b-place')) { $('#b-place').onclick = () => go('placement'); $('#b-skip').onclick = () => { S.placementDone = true; save(); go('lessons'); }; }
}

/* ---------- Lista de lições ---------- */
let lessonTab = null;
function viewLessons() {
  lessonTab = lessonTab || S.level;
  const nl = nextLesson();
  const genLevel = lessonTab === 'ai' ? S.level : lessonTab; // nível em que a lição nova será criada e salva
  main.innerHTML = `<h1>Lições</h1><p class="sub">Todos os níveis estão liberados. Faça ≥ 90% para ganhar 3 estrelas — e peça à IA uma lição sobre qualquer assunto.</p>
    <div class="tabs">${LEVELS.map((l) => `<button class="tab ${l.id === lessonTab ? 'active' : ''}" data-l="${l.id}">${l.id} · ${l.name}</button>`).join('')}
      <button class="tab ${lessonTab === 'ai' ? 'active' : ''}" data-l="ai">✨ Minhas lições IA (${S.custom.length})</button></div>
    <div class="card" style="background:linear-gradient(135deg,var(--soft),var(--subtle))"><b>✨ Lição com IA no nível ${genLevel}</b>
      <p class="sub" style="margin:4px 0 10px">Digite um assunto de gramática ou vocabulário (ex: <i>phrasal verbs, pedir comida, reuniões de trabalho, passado perfeito</i>).</p>
      <div class="row"><input class="txt" id="aitopic" placeholder="Qual assunto você quer aprender?" style="flex:1;min-width:200px"><button class="btn" id="aigen">Gerar lição</button></div>
      <div class="hint" id="aist"></div></div>
    ${ALL().filter((l) => (lessonTab === 'ai' ? l.ai : l.level === lessonTab)).map((l) => {
      const p = S.lessons[l.id];
      return `<div class="card lesson-item" data-id="${l.id}"><div><div style="font-weight:800">${esc(l.title)} ${l.ai ? `<span class="badge ${l.level}">${l.level}</span>` : ''}${l.community ? ' <span class="rec-tag">👥 COMUNIDADE</span>' : ''}</div>
        <div class="sub" style="margin:0">${p ? `Melhor: ${p.best}% · ${p.attempts} tentativa(s)` : 'Ainda não feita'}${nl && nl.id === l.id ? ' · <span class="rec-tag">RECOMENDADA</span>' : ''}</div></div>
        <div class="spacer"></div>${stars(p?.best ?? -1)}${l.ai ? `<button class="icon-btn" data-del="${l.id}" title="Apagar esta lição">🗑</button>` : ''}</div>`;
    }).join('') || `<div class="card empty">${lessonTab === 'ai' ? 'Você ainda não gerou lições com IA. Digite um assunto acima! ✨' : 'Ainda não há lições prontas neste nível. Gere a primeira com a IA acima! ✨'}</div>`}`;
  $('#aigen').onclick = async () => {
    const t = $('#aitopic').value.trim(); if (!t) return;
    if (!AI.ready) return ($('#aist').textContent = '⚠️ Configure sua chave da API em Config (⚙️) para usar a IA.');
    $('#aist').textContent = '✨ Criando sua lição… (uns 10 segundos)'; $('#aigen').disabled = true;
    try { const l = await aiLesson(t, genLevel); go('lesson', l.id); } catch (e) { $('#aist').textContent = '⚠️ ' + e.message; $('#aigen').disabled = false; }
  };
  $('#aitopic').onkeydown = (e) => { if (e.key === 'Enter') { e.stopPropagation(); $('#aigen').click(); } };
  main.querySelectorAll('.tab').forEach((t) => (t.onclick = () => { lessonTab = t.dataset.l; viewLessons(); }));
  main.querySelectorAll('.lesson-item').forEach((c) => (c.onclick = () => go('lesson', c.dataset.id)));
  main.querySelectorAll('[data-del]').forEach((b) => (b.onclick = (ev) => {
    ev.stopPropagation();
    if (!confirm('Apagar esta lição gerada pela IA?')) return;
    S.custom = S.custom.filter((x) => x.id !== b.dataset.del); delete S.lessons[b.dataset.del]; save(); viewLessons();
  }));
}

/* ---------- Teoria da lição ---------- */
function viewLesson(id) {
  const l = ALL().find((x) => x.id === id);
  main.innerHTML = `<div class="row"><button class="btn ghost" id="back">← Lições</button></div>
    <h1 style="margin-top:12px">${esc(l.title)} <span class="badge ${l.level}">${l.level}</span></h1>
    <div class="card theory">${l.theory}</div>
    <div class="card"><b>Frases para ouvir</b><span class="sub"> (clique no 🔊 / 🐢)</span>
      ${l.phrases.map((p, i) => `<div class="phrase"><button class="icon-btn" data-s="${i}">🔊</button><button class="icon-btn" data-sl="${i}">🐢</button>
        <div><div class="en">${esc(p.en)}</div><div class="pt">${esc(p.pt)}</div></div></div>`).join('')}</div>
    <div class="row"><button class="btn big" id="go">Começar exercícios</button><button class="btn sec big" id="b-prod">✍️ Escrever minhas 3 frases</button></div>
    <div class="hint">Aula completa: 1) leia a explicação · 2) ouça os exemplos · 3) faça os exercícios · 4) produza suas frases.${S.produced?.[l.id] ? ' ✅ Frases feitas.' : ''}</div>`;
  $('#b-prod').onclick = () => go('produce', l.id);
  $('#back').onclick = () => go('lessons');
  main.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => speak(l.phrases[b.dataset.s].en)));
  main.querySelectorAll('[data-sl]').forEach((b) => (b.onclick = () => speak(l.phrases[b.dataset.sl].en, true)));
  $('#go').onclick = () => startSession({ title: l.title, lessonId: l.id, exercises: buildLessonExercises(l) });
}
function buildLessonExercises(l) {
  const ph = shuffle(l.phrases);
  const ex = [...l.ex.map((e) => ({ ...e, lesson: l.id })),
    { t: 'listen', text: ph[0].en, pt: ph[0].pt, lesson: l.id },
    { t: 'speak', text: ph[1 % ph.length].en, pt: ph[1 % ph.length].pt, lesson: l.id }];
  return ex;
}

/* =========================================================
   Motor de exercícios (sessão)
   ========================================================= */
let sess = null;
function startSession(cfg) {
  sess = { ...cfg, i: 0, correct: 0, counted: 0, wrong: [], xp: 0 };
  renderExercise();
}
function renderExercise() {
  const e = sess.exercises[sess.i];
  const pct = (sess.i / sess.exercises.length) * 100;
  const labels = { mc: 'Escolha a correta', fill: 'Complete a frase', order: 'Monte a frase', write: 'Traduza para o inglês', listen: 'Ouça e escreva', speak: 'Ouça e repita em voz alta' };
  main.innerHTML = `<div class="row"><button class="btn ghost" id="quit">✕ Sair</button><div class="spacer"></div><span class="sub" style="margin:0">${sess.i + 1} / ${sess.exercises.length}</span></div>
    <div class="progress" style="margin-top:10px"><i style="width:${pct}%"></i></div>
    <div class="card"><div class="ex-type">${labels[e.t]}</div><div id="ex-body"></div><div id="fb"></div>
    <div class="row" style="margin-top:18px"><div class="spacer"></div><button class="btn ghost" id="skip" hidden>Pular</button><button class="btn" id="act" disabled>Verificar</button></div></div>`;
  $('#quit').onclick = () => { if (confirm('Sair do exercício? O progresso desta sessão será perdido.')) go(sess.back || 'lessons'); };
  const ctl = RENDER[e.t](e, $('#ex-body'));
  const act = $('#act');
  let checked = false;
  ctl.onReady((ready) => (act.disabled = !ready && !checked));
  const finishCheck = (res) => {
    checked = true;
    const fb = $('#fb');
    if (res.skipped) { fb.innerHTML = `<div class="feedback almost"><b>Pulado</b>Sem problemas! Esse exercício não conta na nota.</div>`; }
    else {
      sess.counted++; S.stats.answered++;
      if (!sess.placement) { S.recent.push(res.status !== 'bad'); S.recent = S.recent.slice(-20); }
      if (!sess.placement) recordMastery(e.lesson, res.status !== 'bad');
      if (res.status !== 'bad') { sess.correct++; S.stats.correct++; sess.xp += 10; }
      else { sess.wrong.push(e); if (!sess.placement) rememberMistake(e); }
      { const x = errInfo(e); if (res.status !== 'ok') logError(x.area, { ...x, given: res.given }); else fixError(x.area, x); }
      if (sess.review && res.status !== 'bad') { // revisão espaçada: só avança o que já venceu
        const m = S.mistakes.find((x) => mistakeKey(x) === mistakeKey(e));
        if (m && isDue(m) && !schedule(m, true)) S.mistakes = S.mistakes.filter((x) => x !== m);
      }
      const cls = res.status === 'ok' ? 'ok' : res.status === 'almost' ? 'almost' : 'bad';
      const title = res.status === 'ok' ? '✅ Correto! +10 XP' : res.status === 'almost' ? '🟡 Quase! Atenção à grafia (+10 XP)' : '❌ Não foi dessa vez';
      fb.innerHTML = `<div class="feedback ${cls}"><b>${title}</b>${res.html || ''}</div>`;
      if (res.status === 'bad' && res.given !== undefined) showWhy(e, res, fb); // explica o erro
    }
    save();
    act.textContent = sess.i === sess.exercises.length - 1 ? 'Ver resultado' : 'Continuar';
    act.disabled = false; $('#skip').hidden = true;
    ctl.lock && ctl.lock();
  };
  act.onclick = () => {
    if (checked) { sess.i++; sess.i < sess.exercises.length ? renderExercise() : finishSession(); return; }
    finishCheck(ctl.check());
  };
  if (ctl.skippable) { const sk = $('#skip'); sk.hidden = false; sk.onclick = () => finishCheck({ skipped: true }); }
  ctl.onAuto && ctl.onAuto(finishCheck); // exercícios que se corrigem sozinhos (voz)
  const first = main.querySelector('input.txt, textarea.txt'); if (first) first.focus();
}
// Enter = verificar / continuar
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && sess && current !== 'home' && $('#act') && !$('#act').disabled && document.activeElement?.tagName !== 'BUTTON') { ev.preventDefault(); $('#act').click(); }
});

const mistakeKey = (e) => e.t + '|' + (e.q || e.pt || e.text);
function rememberMistake(e) {
  const old = S.mistakes.find((m) => mistakeKey(m) === mistakeKey(e));
  if (old) schedule(old, false); else S.mistakes.push({ ...e, box: 0, due: dayKey() });
  S.mistakes = S.mistakes.slice(-50);
}

/* ---- renderizadores por tipo ---- */
const RENDER = {
  mc(e, box) {
    const opts = shuffle(e.options.map((o, i) => ({ o, c: i === e.answer })));
    box.innerHTML = `<div class="ex-q">${esc(e.q)}</div>` + opts.map((x, i) => `<button class="opt" data-i="${i}">${esc(x.o)}</button>`).join('');
    let sel = -1, ready = () => {};
    box.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
      if (b.disabled) return; sel = +b.dataset.i;
      box.querySelectorAll('.opt').forEach((x) => x.classList.toggle('sel', x === b)); ready(true);
    }));
    return {
      onReady: (f) => (ready = f),
      check() {
        const ok = opts[sel].c;
        box.querySelectorAll('.opt').forEach((b, i) => { b.disabled = true; b.classList.remove('sel'); if (opts[i].c) b.classList.add('right'); else if (i === sel) b.classList.add('wrong'); });
        return { status: ok ? 'ok' : 'bad', given: opts[sel].o, correct: opts.find((x) => x.c).o, html: ok ? '' : `Resposta correta: <b style="display:inline">${esc(opts.find((x) => x.c).o)}</b>` };
      },
    };
  },
  fill(e, box) {
    const [a, b] = e.q.split('___');
    box.innerHTML = `<div class="ex-q">${esc(a)}<input class="txt inline" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(b || '')}</div>${e.hint ? `<div class="hint">Dica: ${esc(e.hint)}</div>` : ''}`;
    const inp = $('input', box); let ready = () => {};
    inp.oninput = () => ready(inp.value.trim().length > 0);
    return {
      onReady: (f) => (ready = f), lock: () => (inp.disabled = true),
      check() {
        const g = grade(inp.value, e.answers, false);
        return { status: g.status, given: inp.value.trim(), correct: e.answers[0], html: g.status === 'ok' ? '' : `Resposta correta: <b style="display:inline">${esc(e.answers[0])}</b>${e.answers.length > 1 ? ` <span class="hint">(também: ${esc(e.answers.slice(1).join(', '))})</span>` : ''}` };
      },
    };
  },
  write(e, box) {
    box.innerHTML = `<div class="ex-q">“${esc(e.pt)}”</div><textarea class="txt" rows="2" placeholder="Escreva em inglês…" autocomplete="off" spellcheck="false"></textarea>`;
    const inp = $('textarea', box); let ready = () => {};
    inp.oninput = () => ready(inp.value.trim().length > 0);
    return { onReady: (f) => (ready = f), lock: () => (inp.disabled = true), check: () => textResult(inp.value, e.answers) };
  },
  order(e, box) {
    box.innerHTML = `<div class="ex-q">“${esc(e.pt)}”</div><div class="answer-area" id="ans"></div><div class="bank" id="bank"></div>`;
    const words = shuffle(e.words.map((w, i) => ({ w, i }))); const chosen = []; let ready = () => {}; let locked = false;
    const draw = () => {
      $('#ans', box).innerHTML = chosen.map((x, k) => `<button class="word" data-k="${k}">${esc(x.w)}</button>`).join('');
      $('#bank', box).innerHTML = words.map((x) => `<button class="word ${chosen.includes(x) ? 'used' : ''}" data-i="${x.i}">${esc(x.w)}</button>`).join('');
      $('#ans', box).querySelectorAll('.word').forEach((b) => (b.onclick = () => { if (locked) return; chosen.splice(+b.dataset.k, 1); draw(); }));
      $('#bank', box).querySelectorAll('.word').forEach((b) => (b.onclick = () => { if (locked) return; const x = words.find((w) => w.i === +b.dataset.i); if (!chosen.includes(x)) { chosen.push(x); draw(); } }));
      ready(chosen.length > 0);
    };
    draw();
    return { onReady: (f) => (ready = f), lock: () => (locked = true), check: () => textResult(chosen.map((x) => x.w).join(' '), e.answers, false) };
  },
  listen(e, box) {
    box.innerHTML = `<div class="ex-q">Ouça a frase e escreva o que ouviu</div>
      <div class="row" style="margin-bottom:12px"><button class="icon-btn" id="p1">🔊 Ouvir</button><button class="icon-btn" id="p2">🐢 Devagar</button></div>
      <textarea class="txt" rows="2" placeholder="Digite o que você ouviu…" autocomplete="off" spellcheck="false"></textarea>`;
    $('#p1', box).onclick = () => speak(e.text); $('#p2', box).onclick = () => speak(e.text, true);
    setTimeout(() => speak(e.text), 300);
    const inp = $('textarea', box); let ready = () => {};
    inp.oninput = () => ready(inp.value.trim().length > 0);
    return { onReady: (f) => (ready = f), lock: () => (inp.disabled = true), check: () => textResult(inp.value, [e.text], true, `<div class="hint">Significa: ${esc(e.pt)}</div>`) };
  },
  speak(e, box) {
    box.innerHTML = `<div class="ex-q">${esc(e.text)}</div><div class="hint" style="margin:-10px 0 14px">${esc(e.pt)}</div>
      <div class="row"><button class="icon-btn" id="p1">🔊 Ouvir</button><button class="icon-btn" id="p2">🐢 Devagar</button>
      <button class="icon-btn" id="mic" ${SR ? '' : 'disabled'}>🎤 Falar</button></div>
      <div class="heard" id="heard">${SR ? 'Clique em 🎤 e repita a frase.' : 'Seu navegador não suporta reconhecimento de voz (use Chrome ou Edge). Você pode pular este exercício.'}</div>`;
    $('#p1', box).onclick = () => speak(e.text); $('#p2', box).onclick = () => speak(e.text, true);
    let finish = null;
    $('#mic', box).onclick = () => {
      const heard = $('#heard', box); const mic = $('#mic', box);
      stopAudio();
      startRecognition(mic, (alts) => {
        const best = alts.reduce((m, t) => (similarity(t, e.text) > similarity(m, e.text) ? t : m), alts[0]);
        const sim = similarity(best, e.text);
        heard.innerHTML = `Você disse: “${esc(best)}” — ${Math.round(sim * 100)}% de semelhança`;
        if (sim >= 0.8) finish({ status: 'ok', html: 'Ótima pronúncia!' });
        else finish({ status: 'bad', html: `Tente de novo mais devagar.<br>Esperado: <b style="display:inline">${esc(e.text)}</b><br>${wordDiff(norm(best), norm(e.text))}${pronTips(best, e.text)}` });
      }, (err) => { heard.textContent = err === 'not-allowed' ? 'Permita o uso do microfone no navegador.' : err === 'no-speech' ? 'Não ouvi nada. Tente novamente.' : 'Erro no reconhecimento: ' + err; });
    };
    return { onReady: () => {}, skippable: true, onAuto: (f) => (finish = f), check: () => ({ status: 'bad' }) };
  },
};
function textResult(input, answers, allowTypo = true, extra = '') {
  const g = grade(input, answers, allowTypo);
  if (g.status === 'ok') return { status: 'ok', html: extra };
  const sh = answers[0];
  return {
    status: g.status, given: String(input).trim(), correct: g.best,
    html: `${g.diff ? `<div>Sua resposta: ${g.diff}</div>` : ''}<div>Correta: <b style="display:inline">${esc(g.best)}</b></div>` +
      (answers.length > 1 ? `<div class="hint">Outras formas aceitas: ${esc(answers.filter((a) => a !== g.best).join(' / '))}</div>` : '') + extra,
  };
}
let recog = null;
function startRecognition(btn, onResult, onError) {
  if (recog) { try { recog.abort(); } catch {} }
  recog = new SR(); recog.lang = 'en-US'; recog.maxAlternatives = 3; recog.interimResults = false;
  btn.classList.add('rec'); btn.textContent = '🎙️ Ouvindo…';
  recog.onresult = (ev) => onResult([...ev.results[0]].map((a) => a.transcript));
  recog.onerror = (ev) => onError(ev.error);
  recog.onend = () => { btn.classList.remove('rec'); btn.textContent = '🎤 Falar'; };
  recog.start();
}

/* ---------- Fim de sessão ---------- */
function finishSession() {
  const total = sess.counted, pct = total ? Math.round((sess.correct / total) * 100) : 0;
  let bonus = 0;
  if (sess.lessonId) {
    const p = S.lessons[sess.lessonId] || { best: 0, attempts: 0 };
    p.attempts++; p.best = Math.max(p.best, pct); p.done = p.best >= 70; S.lessons[sess.lessonId] = p;
    if (pct === 100) bonus = 10;
  }
  addXP(sess.xp + bonus);
  logEvent(sess.lessonId ? 'lesson' : sess.review ? 'review' : 'training', sess.title, { score: pct });
  const msg = pct >= 90 ? 'Excelente! 🎉' : pct >= 70 ? 'Muito bem! 👏' : pct >= 50 ? 'Bom começo, continue! 💪' : 'Vamos revisar e tentar de novo! 📚';
  // sugestão de avanço de nível
  let up = '';
  // nível dinâmico: sugere subir/descer conforme o desempenho recente
  if (S.recent.length >= 10) {
    const acc = S.recent.filter(Boolean).length / S.recent.length, i = levelIdx(S.level);
    if (acc >= 0.85 && i < LEVELS.length - 1) up = `<div class="card" style="background:var(--ok-bg)"><b>🚀 Você está mandando bem (${Math.round(acc * 100)}% de acertos recentes)!</b><p class="sub">Que tal subir para o nível ${LEVELS[i + 1].id} (${LEVELS[i + 1].name})?</p><button class="btn" id="lvup">Subir para ${LEVELS[i + 1].id}</button></div>`;
    else if (acc < 0.5 && i > 0) up = `<div class="card" style="background:var(--warn-bg)"><b>📚 Os acertos recentes estão em ${Math.round(acc * 100)}%.</b><p class="sub">Voltar para ${LEVELS[i - 1].id} ajuda a firmar a base — mas você decide.</p><button class="btn sec" id="lvdown">Voltar para ${LEVELS[i - 1].id}</button></div>`;
  }
  main.innerHTML = `<div class="card" style="text-align:center"><div class="big-num">${pct}%</div><h2 style="margin:8px 0">${msg}</h2>
    <p class="sub">${sess.correct} de ${total} corretas · +${sess.xp + bonus} XP${bonus ? ' (bônus de 100%!)' : ''}</p>
    <div class="row" style="justify-content:center">${sess.wrong.length ? '<button class="btn sec" id="rw">Refazer erros</button>' : ''}
    ${sess.lessonId && pct >= 70 ? '<button class="btn" id="prod">✍️ Último passo: suas 3 frases</button>' : ''}<button class="btn sec" id="again">Tentar de novo</button><button class="btn ghost" id="home">Início</button></div></div>${up}
    ${sess.wrong.length ? `<div class="card"><b>O que você errou</b>${sess.wrong.map((e) => `<div class="mist">${esc(e.q || e.pt || e.text)}<div class="hint">Resposta: ${esc(answerText(e))}</div></div>`).join('')}</div>` : ''}`;
  const cfg = { ...sess };
  if ($('#prod')) $('#prod').onclick = () => go('produce', cfg.lessonId);
  $('#again').onclick = () => startSession({ ...cfg, exercises: cfg.lessonId ? buildLessonExercises(ALL().find((l) => l.id === cfg.lessonId)) : cfg.rebuild ? cfg.rebuild() : cfg.exercises });
  if ($('#rw')) $('#rw').onclick = () => startSession({ ...cfg, lessonId: null, review: true, title: 'Refazer erros', exercises: cfg.wrong });
  $('#home').onclick = () => go('home');
  const shift = (d) => { S.level = LEVELS[levelIdx(S.level) + d].id; lessonTab = S.level; S.recent = []; save(); go('lessons'); };
  if ($('#lvup')) $('#lvup').onclick = () => shift(1);
  if ($('#lvdown')) $('#lvdown').onclick = () => shift(-1);
  updateChips();
}
function answerText(e) {
  if (e.t === 'mc') return e.options[e.answer];
  if (e.t === 'listen' || e.t === 'speak') return e.text;
  return e.answers[0];
}

/* ---------- Treinos: voz e revisão ---------- */
function startVoiceTraining() {
  const build = () => {
    const ph = LESSONS.filter((l) => levelIdx(l.level) <= levelIdx(S.level)).flatMap((l) => l.phrases);
    const p = pick(ph, 8);
    return [...p.slice(0, 4).map((x) => ({ t: 'listen', text: x.en, pt: x.pt })), ...p.slice(4).map((x) => ({ t: 'speak', text: x.en, pt: x.pt }))];
  };
  startSession({ title: 'Treino de voz', back: 'home', exercises: build(), rebuild: build });
}
function startReview() {
  if (!S.mistakes.length) {
    main.innerHTML = `<h1>Revisão</h1><div class="card empty">🎉 Nenhum erro para revisar. Continue praticando!<br><br><button class="btn" id="g">Ir para lições</button></div>`;
    $('#g').onclick = () => go('lessons'); return;
  }
  const due = S.mistakes.filter(isDue);
  if (!due.length) {
    const next = S.mistakes.map((m) => m.due).sort()[0];
    main.innerHTML = `<h1>Revisão</h1><div class="card empty">✅ Nada vencido hoje. Próxima revisão: ${next.split('-').reverse().join('/')}.<br><br><button class="btn sec" id="g">Praticar os erros mesmo assim</button></div>`;
    $('#g').onclick = () => startSession({ title: 'Revisão de erros', review: true, back: 'home', exercises: pick(S.mistakes, 8) }); return;
  }
  startSession({ title: 'Revisão de erros', review: true, back: 'home', exercises: pick(due, 8) });
}

/* ---------- Teste de nível ---------- */
function startPlacement() {
  main.innerHTML = `<h1>Teste de nível</h1><p class="sub">15 perguntas, do mais fácil ao mais difícil. Não se preocupe em errar — é só para encontrar o ponto de partida ideal.</p>
    <button class="btn big" id="st">Começar</button>`;
  $('#st').onclick = () => {
    startSession({ title: 'Teste de nível', placement: true, back: 'home', exercises: PLACEMENT });
    // sobrescreve finalização
    sess.placement = true;
  };
}
const _finish = finishSession;
finishSession = function () {
  if (!sess.placement) return _finish();
  const by = {}; LEVELS.forEach((l) => (by[l.id] = 0));
  const wrongSet = new Set(sess.wrong);
  PLACEMENT.forEach((q) => { if (!wrongSet.has(q)) by[q.lv]++; });
  let lvl = 'A1';
  for (const l of LEVELS) { if (by[l.id] >= 2) lvl = l.id; else break; }
  S.level = lvl; S.placementDone = true; lessonTab = lvl; addXP(20); save();
  const L = LEVELS[levelIdx(lvl)];
  main.innerHTML = `<div class="card" style="text-align:center"><div class="sub">Seu nível é</div><div class="big-num">${lvl}</div>
    <h2 style="margin:8px 0">${L.name}</h2><p class="sub">${L.desc}. Você acertou ${sess.correct} de ${PLACEMENT.length} (+20 XP). Você pode mudar o nível em Config.</p>
    <button class="btn big" id="go">Ir para as lições</button></div>`;
  $('#go').onclick = () => go('lessons'); updateChips();
};

/* ---------- Progresso ---------- */
function viewProgress() {
  const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return { k: dayKey(d), l: d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') }; });
  const max = Math.max(S.settings.goal, ...days.map((d) => S.days[d.k] || 0));
  const acc = S.stats.answered ? Math.round((S.stats.correct / S.stats.answered) * 100) : 0;
  const done = LESSONS.filter((l) => S.lessons[l.id]?.done).length;
  const freq = {}; S.mistakes.forEach((m) => { const l = ALL().find((x) => x.id === m.lesson); const t = l ? l.title : 'Treino de voz'; freq[t] = (freq[t] || 0) + 1; });
  main.innerHTML = `<h1>Seu progresso</h1>
    <div class="card"><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">
      <div class="stat"><div class="n">${S.xp}</div><div class="l">XP total</div></div>
      <div class="stat"><div class="n">${S.streak} 🔥</div><div class="l">dias seguidos</div></div>
      <div class="stat"><div class="n">${acc}%</div><div class="l">taxa de acerto</div></div>
      <div class="stat"><div class="n">${done}/${LESSONS.length}</div><div class="l">lições concluídas</div></div>
      <div class="stat"><div class="n">${S.stats.answered}</div><div class="l">exercícios feitos</div></div></div></div>
    <div class="card"><b>XP nos últimos 7 dias</b><div class="bars">${days.map((d) => { const v = S.days[d.k] || 0; return `<div class="col"><span>${v}</span><i class="${v ? '' : 'zero'}" style="height:${(v / max) * 100}%"></i><span>${d.l}</span></div>`; }).join('')}</div></div>
    <div class="card"><b>Por nível</b>${LEVELS.map((l) => {
      const ls = LESSONS.filter((x) => x.level === l.id), d = ls.filter((x) => S.lessons[x.id]?.done).length;
      return `<div class="bar-row"><div class="lab"><span><span class="badge ${l.id}">${l.id}</span> ${l.name}</span><span>${ls.length ? d + "/" + ls.length : "só IA ✨"}</span></div><div class="bar"><i style="width:${ls.length ? (d / ls.length) * 100 : 0}%"></i></div></div>`;
    }).join('')}</div>
    <div class="card row"><b>🧾 Relatório para o professor</b><div class="spacer"></div><button class="btn sec" id="rp">Gerar relatório</button></div>
    ${masteryCard()}
    <div class="card"><b>Onde você mais erra</b>${Object.keys(freq).length ? Object.entries(freq).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<div class="mist">${esc(t)} <span class="badge">${n} erro(s)</span></div>`).join('') + '<br><button class="btn sec" id="rv">Revisar agora</button>' : '<div class="empty">Sem erros pendentes 🎉</div>'}</div>`;
  if ($('#rv')) $('#rv').onclick = () => go('review');
  $('#rp').onclick = () => go('report');
}

/* ---------- Configurações ---------- */
function viewSettings() {
  main.innerHTML = `<h1>Configurações</h1>
    <div class="card"><label class="f" style="margin-top:0">Meu nível</label>
      <select id="lv">${LEVELS.map((l) => `<option value="${l.id}" ${l.id === S.level ? 'selected' : ''}>${l.id} — ${l.name}</option>`).join('')}</select>
      <button class="btn sec" id="pt" style="margin-left:8px">Refazer teste de nível</button>
      <label class="f">Meta diária (XP)</label><input type="number" id="goal" min="10" max="500" step="10" value="${S.settings.goal}">
      <label class="f">Voz em inglês</label><select id="voice"><option value="">Automática (a mais natural disponível)</option>${voices.map((v) => `<option value="${esc(v.voiceURI)}" ${v.voiceURI === S.settings.voice ? 'selected' : ''}>${voiceScore(v) >= 90 ? '★ ' : ''}${esc(v.name)} (${v.lang})</option>`).join('')}</select>
      <div class="hint">💡 Para a voz mais natural use o <b>Microsoft Edge</b> (vozes “Natural”, ex: Aria, Jenny, Guy) ou o Chrome (vozes “Google”). Vozes com ★ são as melhores.</div>
      <label class="f">Velocidade da voz: <span id="rv">${S.settings.rate}</span>x</label><input type="range" id="rate" min="0.5" max="1.3" step="0.1" value="${S.settings.rate}">
      <div style="margin-top:8px"><button class="btn ghost" id="test">🔊 Testar voz</button></div></div>
    <div class="card"><b>🎙️ Voz neural (soa humana, não robótica)</b>
      <p class="sub">Opcional. Usa um serviço de voz com IA. Se falhar, o app volta para a voz do navegador. As chaves ficam só neste navegador.</p>
      <label class="f" style="margin-top:0">Provedor</label>
      <select id="tp"><option value="browser">Voz do navegador (grátis)</option><option value="openai">OpenAI TTS (recomendado — barato)</option><option value="eleven">ElevenLabs</option></select>
      <div id="tp-openai"><label class="f">Chave da OpenAI</label><input class="txt" id="oak" type="password" placeholder="sk-..." autocomplete="off">
        <label class="f">Voz</label><select id="oav">${['nova', 'alloy', 'shimmer', 'coral', 'sage', 'echo', 'onyx', 'fable', 'ash', 'ballad'].map((v) => `<option>${v}</option>`).join('')}</select></div>
      <div id="tp-eleven"><label class="f">Chave da ElevenLabs</label><input class="txt" id="elk" type="password" autocomplete="off">
        <label class="f">ID da voz (voice id)</label><input class="txt" id="elv" autocomplete="off"><div class="hint">Padrão: Rachel. Copie o ID de outra voz em elevenlabs.io → Voices.</div></div>
      <div class="row" style="margin-top:12px"><button class="btn sec" id="tpsave">Salvar e ouvir</button><span class="hint" id="tpst"></span></div></div>
    <div class="card"><b>🤖 Provedor de IA</b><p class="sub">Usado na conversa por voz, nas lições geradas e nos temas dos jogos. As chaves ficam só neste navegador (não entram no backup) — não use em computador compartilhado.</p>
      <label class="f" style="margin-top:0">Provedor</label>
      <select id="llm-p">${Object.entries(LLM.PROVIDERS).map(([k, p]) => `<option value="${k}">${esc(p.name)}</option>`).join('')}</select>
      <div id="llm-endpoint"><label class="f">Endpoint do recurso Azure</label><input class="txt" id="llm-ep" placeholder="https://SEU-RECURSO.openai.azure.com  ou  https://SEU-RECURSO.services.ai.azure.com" autocomplete="off"></div>
      <div id="llm-base"><label class="f">URL base da API (OpenAI-compatível)</label><input class="txt" id="llm-bu" placeholder="https://api.groq.com/openai/v1  ·  http://localhost:11434/v1" autocomplete="off"></div>
      <label class="f" id="llm-kl">Chave da API</label><input class="txt" id="llm-key" type="password" autocomplete="off">
      <label class="f" id="llm-ml">Modelo</label><input class="txt" id="llm-model" list="llm-models" autocomplete="off"><datalist id="llm-models"></datalist>
      <div class="hint" id="llm-hint"></div>
      <div class="row" style="margin-top:12px"><button class="btn sec" id="keysave">Salvar e testar conexão</button><span class="hint" id="keyst"></span></div></div>
    <div class="card"><b>Dados</b><p class="sub">Seu progresso fica salvo neste navegador.</p>
      <button class="btn ghost" id="exp">Exportar backup</button> <label class="btn ghost" style="display:inline-block">Importar<input type="file" id="imp" accept=".json" hidden></label>
      <button class="btn danger" id="reset" style="margin-left:8px">Apagar progresso</button></div>`;
  $('#lv').onchange = (e) => { S.level = e.target.value; lessonTab = S.level; save(); updateChips(); };
  $('#pt').onclick = () => go('placement');
  // ---- provedor de IA (Claude / OpenAI / Gemini / Foundry / compatível) ----
  const fillLLM = (prov) => {
    const c = LLM.cfg(), p = LLM.PROVIDERS[prov];
    $('#llm-p').value = prov;
    $('#llm-endpoint').hidden = !p.needsEndpoint; $('#llm-base').hidden = !p.needsBase;
    $('#llm-ep').value = c.foundryEndpoint || ''; $('#llm-bu').value = c.customBase || '';
    $('#llm-key').value = c.keys[prov] || ''; $('#llm-key').placeholder = p.keyHint || '';
    $('#llm-model').value = c.models[prov] || p.model || '';
    $('#llm-ml').textContent = p.modelLabel || 'Modelo';
    $('#llm-models').innerHTML = (p.models || []).map((m) => `<option value="${m}">`).join('');
    $('#llm-hint').innerHTML = prov === 'foundry' ? 'Use o endpoint e a chave do seu recurso no portal Azure/Foundry e o <b>nome do deployment</b> como modelo. Se o navegador bloquear (CORS), será preciso um proxy da empresa.'
      : prov === 'custom' ? 'Qualquer API que aceite <code>POST /chat/completions</code> no formato OpenAI (Groq, OpenRouter, Ollama local, proxy interno…).'
      : `Crie a chave em <b>${p.link}</b>. O nome do modelo é editável — digite outro se quiser.`;
    $('#keyst').textContent = '';
  };
  $('#llm-p').onchange = (e) => { const c = LLM.cfg(); c.provider = e.target.value; LLM.save(c); fillLLM(c.provider); };
  fillLLM(LLM.provider);
  $('#keysave').onclick = async () => {
    const c = LLM.cfg(), prov = $('#llm-p').value, st = $('#keyst');
    c.provider = prov; c.keys[prov] = $('#llm-key').value.trim(); c.models[prov] = $('#llm-model').value.trim();
    c.foundryEndpoint = $('#llm-ep').value.trim(); c.customBase = $('#llm-bu').value.trim();
    LLM.save(c);
    if (!LLM.ready) { st.textContent = '⚠️ Preencha os campos obrigatórios do provedor.'; return; }
    st.textContent = 'Testando…';
    try { await AI.ask('Reply with the single word: ok', [{ role: 'user', content: 'ping' }], 16); st.textContent = '✅ Conectado!'; }
    catch (e) { st.textContent = '⚠️ ' + e.message; }
  };
  $('#goal').onchange = (e) => { S.settings.goal = Math.max(10, +e.target.value || 50); save(); };
  $('#voice').onchange = (e) => { S.settings.voice = e.target.value; save(); };
  $('#rate').oninput = (e) => { S.settings.rate = +e.target.value; $('#rv').textContent = e.target.value; save(); };
  $('#test').onclick = () => speak('Hello! Welcome to your English training.');
  const tc = TTS.cfg();
  $('#tp').value = tc.provider; $('#oak').value = tc.oaKey; $('#oav').value = tc.oaVoice; $('#elk').value = tc.elKey; $('#elv').value = tc.elVoice;
  const showTp = () => { $('#tp-openai').hidden = $('#tp').value !== 'openai'; $('#tp-eleven').hidden = $('#tp').value !== 'eleven'; };
  $('#tp').onchange = showTp; showTp();
  $('#tpsave').onclick = async () => {
    TTS.set({ provider: $('#tp').value, oaKey: $('#oak').value.trim(), oaVoice: $('#oav').value, elKey: $('#elk').value.trim(), elVoice: $('#elv').value.trim() || '21m00Tcm4TlvDq8ikWAM' });
    TTS.cache.clear(); const st = $('#tpst');
    if (!TTS.enabled()) { st.textContent = $('#tp').value === 'browser' ? 'Usando a voz do navegador.' : '⚠️ Cole a chave do provedor.'; return; }
    st.textContent = 'Gerando amostra…';
    try { await TTS.fetchAudio('Hello! This is my new voice. Let us practice English together.'); st.textContent = '✅ Funcionando!'; speak('Hello! This is my new voice. Let us practice English together.'); }
    catch (e) { st.textContent = '⚠️ ' + e.message; }
  };
  $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(buildBackup(), null, 2)], { type: 'application/json' })); a.download = 'english-trainer-backup.json'; a.click(); };
  $('#imp').onchange = async (e) => { try { restoreBackup(JSON.parse(await e.target.files[0].text())); alert('Backup importado!'); go('home'); } catch { alert('Arquivo inválido.'); } };
  $('#reset').onclick = () => { if (confirm('Apagar TODO o progresso? Isso não pode ser desfeito.')) { S = structuredClone(DEFAULTS); save(); clearExtras(); go('home'); } };
}

go(['home', 'lessons', 'chat', 'games', 'material', 'shorts', 'sim', 'trail', 'reading', 'clip', 'community', 'notebook', 'essay', 'report', 'review', 'progress', 'settings'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home');
