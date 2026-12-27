/* ===== Jogos de vocabulário ===== */
let gameTheme = 'food';
window.gameTimer = null;

const allThemes = () => ({ ...VOCAB, ...Object.fromEntries((S.themes || []).map((t) => [t.id, t])) });
const wi = (lv) => levelIdx(lv);

/** Distância de nível: 0 = exatamente o seu nível; palavras muito mais fáceis ficam por último. */
function levelRank(lv) {
  const d = wi(lv) - levelIdx(S.level);
  return d === 0 ? 0 : d === -1 ? 1 : d === 1 ? 2 : d < 0 ? 2 - d : 3 + d; // -2→4, -3→5 … (+2→5)
}
/** Palavras do tema na faixa do seu nível (nível e 1 abaixo primeiro; só completa com fáceis/difíceis se faltar). */
function pickWords(n, singleOnly = false, filter) {
  const th = allThemes()[gameTheme] || VOCAB.food;
  let list = th.words.map(([en, pt, lv]) => ({ en, pt, lv }));
  if (singleOnly) list = list.filter((w) => /^[a-z]+$/.test(w.en) && w.en.length <= 10);
  if (filter) list = list.filter(filter);
  const seen = new Set();
  list = list.filter((w) => !seen.has(w.en) && seen.add(w.en));
  return shuffle(list).sort((a, b) => levelRank(a.lv) - levelRank(b.lv)).slice(0, n); // sort é estável: sorteio dentro de cada faixa
}
/** Alternativas erradas parecidas em nível com a palavra certa (evita opções absurdamente fáceis no C1). */
function distractors(word, n, key) {
  const pool = Object.values(allThemes()).flatMap((t) => t.words).map(([en, pt, lv]) => ({ en, pt, lv }));
  const seen = new Set([word[key]]); const out = [];
  const near = (w) => Math.abs(wi(w.lv) - wi(word.lv));
  for (const w of shuffle(pool).sort((a, b) => near(a) - near(b))) {
    if (!seen.has(w[key])) { seen.add(w[key]); out.push(w[key]); }
    if (out.length === n) break;
  }
  return out;
}
const gameBack = () => `<div class="row"><button class="btn ghost" id="gback">← Jogos</button></div>`;
function bindBack() { $('#gback').onclick = () => go('games'); }
function endScreen(title, lines, xp, replay) {
  clearInterval(window.gameTimer);
  if (xp > 0) addXP(xp);
  main.innerHTML = `<div class="card" style="text-align:center"><div class="big-num">+${xp}</div><div class="sub">XP</div>
    <h2 style="margin:8px 0">${title}</h2>${lines.map((l) => `<p class="sub" style="margin:4px 0">${l}</p>`).join('')}
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="again">Jogar de novo</button><button class="btn ghost" id="gm">Menu de jogos</button></div></div>`;
  $('#again').onclick = replay; $('#gm').onclick = () => go('games'); updateChips();
}

/* ---------- Menu ---------- */
function viewGames() {
  const themes = allThemes();
  if (!themes[gameTheme]) gameTheme = 'food';
  main.innerHTML = `<h1>Jogos 🎮</h1><p class="sub">Aprenda vocabulário brincando. As palavras seguem seu nível (<b>${S.level}</b>) — mude o nível no topo da tela.</p>
    <div class="card"><div class="row"><b>Tema:</b>
      <select id="theme">${Object.entries(themes).map(([k, t]) => `<option value="${k}" ${k === gameTheme ? 'selected' : ''}>${t.emoji} ${esc(t.name)}</option>`).join('')}</select>
      <div class="spacer"></div>
      <input class="txt" id="ait" placeholder="✨ Criar tema com IA (ex: futebol, cinema)" style="width:min(320px,100%)"><button class="btn sec" id="aib">Gerar</button></div>
      <div class="hint" id="aist"></div></div>
    <div class="grid">
      <div class="card"><div style="font-size:2rem">🔍</div><b>Caça-palavras</b><p class="sub">Veja o significado em português e encontre a palavra em inglês na grade.</p><button class="btn" data-g="ws">Jogar</button></div>
      <div class="card"><div style="font-size:2rem">⚡</div><b>Quiz relâmpago</b><p class="sub">60 segundos, 3 vidas. Traduza, escolha e ouça. Combos dão bônus!</p><button class="btn" data-g="quiz">Jogar</button></div>
      <div class="card"><div style="font-size:2rem">🃏</div><b>Jogo da memória</b><p class="sub">Combine cada palavra em inglês com a tradução. Ouça a pronúncia ao virar.</p><button class="btn" data-g="mem">Jogar</button></div>
      <div class="card"><div style="font-size:2rem">🔤</div><b>Palavra embaralhada</b><p class="sub">Desembaralhe as letras e escreva a palavra certa.</p><button class="btn" data-g="scr">Jogar</button></div>
      <div class="card"><div style="font-size:2rem">🗡️</div><b>Aventura 2D</b><p class="sub">Missões em inglês num escritório e num reino: pegue itens, procure objetos, converse e lute. Usa o <b>tema</b> e o <b>nível</b> escolhidos aqui.</p><button class="btn" data-g="adv">Jogar</button></div>
    </div>`;
  $('#theme').onchange = (e) => (gameTheme = e.target.value);
  main.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => ({ ws: gWordSearch, quiz: gQuiz, mem: gMemory, scr: gScramble, adv: gAdventure }[b.dataset.g])()));
  $('#aib').onclick = async () => {
    const t = $('#ait').value.trim(); if (!t) return;
    if (!AI.ready) return ($('#aist').textContent = '⚠️ Configure sua chave da API em Config para criar temas com IA.');
    $('#aist').textContent = '✨ Gerando palavras…'; $('#aib').disabled = true;
    try { const th = await aiWords(t); gameTheme = th.id; viewGames(); } catch (e) { $('#aist').textContent = '⚠️ ' + e.message; $('#aib').disabled = false; }
  };
}

/* ---------- Aventura 2D: abre o jogo com o tema e o nível já escolhidos no app ---------- */
function gAdventure() {
  save(); // garante que temas gerados por IA e o nível estão no armazenamento que o jogo lê
  location.href = `game/index.html?theme=${encodeURIComponent(gameTheme)}&level=${encodeURIComponent(S.level)}`;
}

/* ---------- Caça-palavras ---------- */
function gWordSearch() {
  const N = 10, li = levelIdx(S.level);
  const dirs = li <= 0 ? [[0, 1], [1, 0]] : li === 1 ? [[0, 1], [1, 0], [1, 1]] : [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1], [-1, 1]];
  const grid = Array.from({ length: N }, () => Array(N).fill(''));
  const placed = [];
  for (const w of pickWords(8, true).sort((a, b) => b.en.length - a.en.length)) {
    for (let t = 0; t < 300; t++) {
      const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
      const r0 = Math.floor(Math.random() * N), c0 = Math.floor(Math.random() * N);
      const r1 = r0 + dr * (w.en.length - 1), c1 = c0 + dc * (w.en.length - 1);
      if (r1 < 0 || r1 >= N || c1 < 0 || c1 >= N) continue;
      let ok = true; for (let i = 0; i < w.en.length; i++) { const ch = grid[r0 + dr * i][c0 + dc * i]; if (ch && ch !== w.en[i].toUpperCase()) { ok = false; break; } }
      if (!ok) continue;
      for (let i = 0; i < w.en.length; i++) grid[r0 + dr * i][c0 + dc * i] = w.en[i].toUpperCase();
      placed.push({ ...w, r0, c0, dr, dc, found: false }); break;
    }
  }
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!grid[r][c]) grid[r][c] = A[Math.floor(Math.random() * 26)];
  let start = null, secs = 0, hints = 0;
  main.innerHTML = `${gameBack()}<h1 style="margin-top:12px">🔍 Caça-palavras</h1><p class="sub">Encontre em inglês as palavras do significado abaixo. Clique na <b>primeira</b> e depois na <b>última</b> letra (vale de trás pra frente também).</p>
    <div class="card"><div class="row"><span id="t" class="badge">⏱ 0s</span><span id="cnt" class="badge"></span><div class="spacer"></div><button class="btn sec" id="hint">💡 Dica</button></div>
    <div class="ws-wrap"><div class="ws" id="ws" style="grid-template-columns:repeat(${N},1fr)">${grid.map((row, r) => row.map((ch, c) => `<button class="ws-c" data-r="${r}" data-c="${c}">${ch}</button>`).join('')).join('')}</div>
    <div class="ws-list" id="wl">${placed.map((w, i) => `<div class="ws-w" data-i="${i}"><span class="pt">${esc(w.pt)}</span> <span class="en"></span></div>`).join('')}</div></div></div>`;
  bindBack();
  clearInterval(window.gameTimer); window.gameTimer = setInterval(() => { secs++; const t = $('#t'); if (t) t.textContent = `⏱ ${secs}s`; }, 1000);
  const cell = (r, c) => main.querySelector(`.ws-c[data-r="${r}"][data-c="${c}"]`);
  const count = () => { $('#cnt').textContent = `${placed.filter((w) => w.found).length}/${placed.length} encontradas`; }; count();
  const clearSel = () => { main.querySelectorAll('.ws-c.sel').forEach((x) => x.classList.remove('sel')); start = null; };
  const markFound = (w, idx) => {
    w.found = true;
    for (let i = 0; i < w.en.length; i++) cell(w.r0 + w.dr * i, w.c0 + w.dc * i).classList.add('found', 'f' + (idx % 6));
    const el = main.querySelector(`.ws-w[data-i="${idx}"]`); el.classList.add('done'); el.querySelector('.en').textContent = '→ ' + w.en;
    speak(w.en); count();
    if (placed.every((x) => x.found)) setTimeout(() => endScreen('Todas encontradas! 🎉', [`Tempo: ${secs}s`, `${placed.length} palavras do tema ${esc(allThemes()[gameTheme].name)}`, `Dicas usadas: ${hints}`], Math.max(10, placed.length * 5 + Math.max(0, 60 - secs) / 3 - hints * 3) | 0, gWordSearch), 900);
  };
  $('#ws').onclick = (ev) => {
    const b = ev.target.closest('.ws-c'); if (!b) return;
    const r = +b.dataset.r, c = +b.dataset.c;
    if (!start) { start = [r, c]; b.classList.add('sel'); return; }
    const [r0, c0] = start, dr = r - r0, dc = c - c0;
    clearSel();
    if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return;
    const len = Math.max(Math.abs(dr), Math.abs(dc)) + 1, sr = Math.sign(dr), sc = Math.sign(dc);
    let s = ''; for (let i = 0; i < len; i++) s += grid[r0 + sr * i][c0 + sc * i];
    const rev = [...s].reverse().join('').toLowerCase(); s = s.toLowerCase();
    const idx = placed.findIndex((w) => !w.found && (w.en === s || w.en === rev));
    if (idx >= 0) markFound(placed[idx], idx);
  };
  $('#hint').onclick = () => {
    const w = placed.find((x) => !x.found); if (!w) return; hints++;
    const el = cell(w.r0, w.c0); el.classList.add('hintc'); setTimeout(() => el.classList.remove('hintc'), 1800);
  };
}

/* ---------- Quiz relâmpago ---------- */
function gQuiz() {
  const words = pickWords(14); if (words.length < 4) return alert('Tema com poucas palavras.');
  let time = 60, lives = 3, score = 0, streak = 0, best = 0, q = null, lock = false;
  const next = () => {
    lock = false;
    const w = words[Math.floor(Math.random() * words.length)];
    const mode = ['en2pt', 'pt2en', 'listen'][Math.floor(Math.random() * 3)];
    const key = mode === 'en2pt' ? 'pt' : 'en';
    q = { w, mode, opts: shuffle([w[key], ...distractors(w, 3, key)]), right: w[key] };
    draw(); if (mode === 'listen') speak(w.en);
  };
  const draw = () => {
    const prompt = q.mode === 'en2pt' ? `<div class="ex-q">${esc(q.w.en)}</div><button class="icon-btn" id="pl">🔊</button>`
      : q.mode === 'pt2en' ? `<div class="ex-q">${esc(q.w.pt)}</div>` : `<div class="ex-q">🎧 O que você ouviu?</div><button class="icon-btn" id="pl">🔊 Ouvir de novo</button>`;
    main.innerHTML = `${gameBack()}<div class="card" style="margin-top:12px"><div class="row"><span class="badge" id="tm">⏱ ${time}s</span><span class="badge">❤️ ${lives}</span>
      <span class="badge">⭐ ${score}</span><span class="badge">🔥 ${streak}</span></div><div class="progress" style="margin-top:10px"><i id="tb" style="width:${(time / 60) * 100}%"></i></div>
      ${prompt}<div style="margin-top:14px">${q.opts.map((o) => `<button class="opt" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`;
    bindBack(); if ($('#pl')) $('#pl').onclick = () => speak(q.w.en);
    main.querySelectorAll('.opt').forEach((b) => (b.onclick = () => answer(b)));
  };
  const answer = (b) => {
    if (lock) return; lock = true;
    const ok = b.dataset.o === q.right;
    const info = { q: q.mode === 'en2pt' ? `O que significa “${q.w.en}”?` : q.mode === 'pt2en' ? `Como se diz “${q.w.pt}” em inglês?` : 'Qual palavra você ouviu?', right: q.right, given: b.dataset.o, options: q.opts, say: q.mode === 'listen' ? q.w.en : '' };
    if (ok) fixError('games', info); else logError('games', info);
    main.querySelectorAll('.opt').forEach((x) => { if (x.dataset.o === q.right) x.classList.add('right'); });
    if (ok) { streak++; best = Math.max(best, streak); score += 1 + (streak % 5 === 0 ? 3 : 0); if (q.mode !== 'listen') speak(q.w.en); }
    else { b.classList.add('wrong'); streak = 0; lives--; }
    if (lives <= 0) return finish();
    setTimeout(next, ok ? 600 : 1100);
  };
  const finish = () => endScreen(lives <= 0 ? 'Fim das vidas! 💔' : 'Tempo esgotado! ⏰', [`Pontos: ${score}`, `Maior combo: ${best}`], score * 3, gQuiz);
  clearInterval(window.gameTimer);
  window.gameTimer = setInterval(() => {
    time--; const t = $('#tm'); if (t) { t.textContent = `⏱ ${time}s`; $('#tb').style.width = (time / 60) * 100 + '%'; }
    if (time <= 0) { clearInterval(window.gameTimer); finish(); }
  }, 1000);
  next();
}

/* ---------- Jogo da memória ---------- */
function gMemory() {
  // evita cartas idênticas (hotel/hotel), traduções muito longas (estouram a carta) e traduções repetidas
  const usedPt = new Set();
  const fits = (w) => norm(w.en) !== norm(w.pt) && w.pt.length <= 16 && !/\s.*\s.*\s/.test(w.pt);
  let ws = pickWords(24, false, fits).filter((w) => !usedPt.has(norm(w.pt)) && usedPt.add(norm(w.pt))).slice(0, 8);
  if (ws.length < 6) ws = pickWords(8);
  const cards = shuffle(ws.flatMap((w, i) => [{ k: i, txt: w.en, lang: 'en' }, { k: i, txt: w.pt, lang: 'pt' }]));
  let open = [], matched = 0, moves = 0, secs = 0, busy = false;
  main.innerHTML = `${gameBack()}<h1 style="margin-top:12px">🃏 Jogo da memória</h1><p class="sub">Combine a palavra em inglês (azul) com a tradução (verde).</p>
    <div class="card"><div class="row"><span class="badge" id="mv">Jogadas: 0</span><span class="badge" id="tm">⏱ 0s</span></div>
    <div class="mem">${cards.map((c, i) => `<button class="mc ${c.lang}" data-i="${i}"><span class="back">?</span><span class="front">${esc(c.txt)}</span></button>`).join('')}</div></div>`;
  bindBack();
  clearInterval(window.gameTimer); window.gameTimer = setInterval(() => { secs++; const t = $('#tm'); if (t) t.textContent = `⏱ ${secs}s`; }, 1000);
  main.querySelector('.mem').onclick = (ev) => {
    const b = ev.target.closest('.mc'); if (!b || busy || b.classList.contains('open') || b.classList.contains('done')) return;
    const c = cards[b.dataset.i]; b.classList.add('open'); if (c.lang === 'en') speak(c.txt);
    open.push(b);
    if (open.length === 2) {
      moves++; $('#mv').textContent = `Jogadas: ${moves}`;
      const [a, d] = open;
      if (cards[a.dataset.i].k === cards[d.dataset.i].k) {
        a.classList.add('done'); d.classList.add('done'); open = []; matched++;
        if (matched === ws.length) setTimeout(() => endScreen('Memória de elefante! 🐘', [`${moves} jogadas em ${secs}s`], Math.max(10, 50 - (moves - ws.length) * 2), gMemory), 700);
      } else { busy = true; setTimeout(() => { a.classList.remove('open'); d.classList.remove('open'); open = []; busy = false; }, 1000); }
    }
  };
}

/* ---------- Palavra embaralhada ---------- */
function gScramble() {
  const ws = pickWords(8, true).filter((w) => w.en.length >= 4); if (ws.length < 3) return alert('Tema com poucas palavras.');
  let i = 0, ok = 0, tries = 0, xp = 0, usedHint = false;
  const scr = (s) => { let r; do { r = shuffle([...s]).join(''); } while (r === s && s.length > 1); return r; };
  const show = () => {
    const w = ws[i]; tries = 0; usedHint = false;
    main.innerHTML = `${gameBack()}<div class="progress" style="margin-top:12px"><i style="width:${(i / ws.length) * 100}%"></i></div>
      <div class="card"><div class="ex-type">Palavra ${i + 1} de ${ws.length}</div><div class="ex-q">${esc(w.pt)}</div>
      <div class="tiles">${[...scr(w.en)].map((ch) => `<span class="tile">${ch.toUpperCase()}</span>`).join('')}</div>
      <input class="txt" id="ans" placeholder="Escreva a palavra em inglês" autocomplete="off" autocapitalize="off" spellcheck="false">
      <div class="hint" id="hh"></div><div id="fb"></div>
      <div class="row" style="margin-top:14px"><button class="btn ghost" id="hb">💡 Dica</button><button class="btn ghost" id="sk">Pular</button><div class="spacer"></div><button class="btn" id="ck">Verificar</button></div></div>`;
    bindBack(); $('#ans').focus();
    const info = { q: `Escreva em inglês: ${w.pt}`, right: w.en };
    const nxt = () => { i++; i < ws.length ? show() : endScreen('Palavras desvendadas! 🔤', [`${ok} de ${ws.length} corretas`], xp, gScramble); };
    $('#hb').onclick = () => { usedHint = true; $('#hh').textContent = `Começa com “${w.en[0].toUpperCase()}” e tem ${w.en.length} letras.`; };
    $('#sk').onclick = () => { logError('games', info); $('#fb').innerHTML = `<div class="feedback bad"><b>Era:</b> ${esc(w.en)}</div>`; speak(w.en); setTimeout(nxt, 1400); };
    const check = () => {
      if ($('#ans').value.trim() && norm($('#ans').value) !== w.en) logError('games', { ...info, given: $('#ans').value });
      if (norm($('#ans').value) === w.en) { if (!tries) fixError('games', info); ok++; xp += usedHint ? 3 : 5; speak(w.en); $('#fb').innerHTML = '<div class="feedback ok"><b>✅ Correto!</b></div>'; $('#ck').disabled = true; setTimeout(nxt, 900); }
      else { tries++; $('#fb').innerHTML = `<div class="feedback bad"><b>Ainda não…</b> tente de novo${tries >= 2 ? ' (use a dica!)' : ''}.</div>`; }
    };
    $('#ck').onclick = check; $('#ans').onkeydown = (e) => { if (e.key === 'Enter') { e.stopPropagation(); check(); } };
  };
  show();
}
