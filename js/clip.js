'use strict';
/* ===== Modo Clipe: ouvir e completar as lacunas enquanto o vídeo toca.
   A letra/legenda é colada pela própria pessoa e fica só neste navegador. ===== */
const CLIP_KEY = 'et.clips';
const CLIP = { seq: 0, timer: null, player: null, url: '', keys: null, draft: null };
/** Aviso fixo (não some sozinho) quando o vídeo não toca, com o caminho para trocar sem perder a letra. */
function clipBlocked(box, message) {
  if (!box || box.querySelector('.clip-blocked')) return;
  if (location.hostname === '127.0.0.1') return box.insertAdjacentHTML('afterend', `<div class="clip-blocked">${moveNotice()}</div>`), wireMove();
  box.insertAdjacentHTML('afterend', `<div class="clip-blocked feedback bad"><b>⚠️ ${esc(message)}</b><div>Procure outra versão no YouTube. A letra que você colou continua guardada.</div><button class="btn" id="cl-swap">Trocar o vídeo</button></div>`);
  $('#cl-swap').onclick = () => go('clip');
}

/* textos próprios, narrados pela voz do app (não precisam de vídeo) */
const CLIP_TEXTS = [
  { id: 't-morning', level: 'A1', title: 'My morning', lines: ['I wake up when the sun is new', 'I drink my coffee hot and black', 'I close the door and say goodbye', 'I walk to work and then walk back', 'The street is small, the sky is blue', 'I start my day with things to do'] },
  { id: 't-train', level: 'A2', title: 'The night train', lines: ['Last night I took the train alone', 'I watched the lights go slowly by', 'I called my mother on the phone', 'She asked me when I would arrive', 'The window showed a silver moon', 'I told her I would be home soon'] },
  { id: 't-try', level: 'B1', title: 'Try again', lines: ['I have been waiting for the perfect day', 'But perfect days have never come my way', 'If I keep hiding, nothing will be new', 'There are some things that only I can do', 'So I will open every door I find', 'And leave the fear of falling far behind'] },
];

function clipStop() {
  CLIP.seq++; clearInterval(CLIP.timer);
  CLIP.player?.destroy(); CLIP.player = null;
  if (CLIP.keys) { document.removeEventListener('keydown', CLIP.keys); CLIP.keys = null; }
}

/* ---------- letra: LRC, SRT/VTT ou texto simples ---------- */
function parseLyrics(raw) {
  const text = String(raw).replace(/\r/g, '').slice(0, 20000);
  const clean = (s) => s.replace(/<[^>]*>/g, '').replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ').trim();
  const sec = (t) => t.replace(',', '.').split(':').reduce((a, v) => a * 60 + +v, 0);
  let lines = [];
  if (/-->/.test(text)) {
    text.split(/\n\s*\n/).forEach((block) => {
      const rows = block.split('\n'), i = rows.findIndex((r) => r.includes('-->'));
      if (i < 0) return;
      const [a, b] = rows[i].split('-->').map((t) => sec(t.trim().split(' ')[0]));
      lines.push({ t: a, end: b, text: clean(rows.slice(i + 1).join(' ')) });
    });
  } else if (/^\s*\[\d+:\d+/m.test(text)) {
    text.split('\n').forEach((row) => {
      const stamps = [...row.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
      const words = clean(row.replace(/\[[^\]]*\]/g, ''));
      stamps.forEach((m) => lines.push({ t: +m[1] * 60 + +m[2], text: words }));
    });
    lines.sort((a, b) => a.t - b.t);
    lines.forEach((l, i) => (l.end = lines[i + 1]?.t ?? l.t + 8)); // linha vazia = fim da anterior
  } else {
    return { lines: text.split('\n').map(clean).filter(Boolean).slice(0, 200).map((t) => ({ text: t })), timed: false };
  }
  lines = lines.filter((l) => l.text && Number.isFinite(l.t) && l.end > l.t).slice(0, 200);
  return { lines, timed: true };
}

/* ---------- lacunas ---------- */
const clipWords = (t) => t.replace(/’/g, "'").match(/[A-Za-z][A-Za-z']*/g) || [];
const clipNorm = (w) => w.toLowerCase().replace(/[’']/g, '').trim();
function makeGaps(lines, difficulty) {
  return lines.map((l, i) => {
    const parts = l.text.replace(/’/g, "'").split(/([A-Za-z][A-Za-z']*)/); // ímpares = palavras
    const candidates = parts.map((p, k) => (k % 2 && p.length >= 3 ? k : -1)).filter((k) => k >= 0);
    const n = difficulty === 'easy' ? (i % 2 ? 0 : 1) : difficulty === 'medium' ? 1 : 2;
    return { parts, gaps: shuffle(candidates).slice(0, n).sort((a, b) => a - b) };
  });
}

/* ---------- reprodutores: todos expõem play, pause, seek, time, rate ---------- */
function mediaPlayer(box, url) {
  box.innerHTML = '<video class="clip-video" controls playsinline></video>';
  const v = box.firstChild; v.src = url;
  return { ready: Promise.resolve(), play: () => v.play().catch(() => {}), pause: () => v.pause(), seek: (t) => (v.currentTime = t), time: () => v.currentTime, rate: (r) => (v.playbackRate = r), volume: (n) => { v.volume = n / 100; v.muted = !n; }, playing: () => !v.paused, over: () => v.ended, destroy: () => v.pause() };
}
let ytApi = null;
function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve();
  ytApi = ytApi || new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = resolve;
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = () => { ytApi = null; s.remove(); reject(new Error('Não consegui carregar o YouTube. Verifique a internet.')); };
    document.head.appendChild(s);
  });
  return ytApi;
}
function youtubePlayer(box, videoId, onError, vars = {}) {
  box.innerHTML = '<div class="clip-yt"><div></div></div>';
  let p = null, dead = false, cc = false;
  // a legenda do YouTube entrega as respostas: fica desligada até a pessoa pedir
  const applyCC = () => {
    if (!p?.loadModule) return;
    if (cc) { p.loadModule('captions'); p.setOption('captions', 'track', { languageCode: 'en' }); } else p.unloadModule('captions');
  };
  const ready = loadYouTubeApi().then(() => new Promise((resolve) => {
    if (dead) return;
    p = new YT.Player(box.querySelector('.clip-yt > div'), {
      videoId, host: 'https://www.youtube-nocookie.com', playerVars: { rel: 0, playsinline: 1, ...vars },
      events: { onReady: resolve, onStateChange: (e) => { if (e.data === 1) applyCC(); }, onApiChange: () => { if (!cc) applyCC(); }, onError: () => onError('Este vídeo não permite tocar fora do YouTube. Tente outro.') },
    });
  }));
  const call = (f, ...a) => (p && p[f] ? p[f](...a) : 0);
  return { ready, play: () => call('playVideo'), pause: () => call('pauseVideo'), seek: (t) => call('seekTo', t, true), time: () => call('getCurrentTime') || 0, rate: (r) => call('setPlaybackRate', r), captions: (on) => { cc = on; applyCC(); }, volume: (n) => { call(n ? 'unMute' : 'mute'); call('setVolume', n); }, playing: () => call('getPlayerState') === 1, over: () => call('getPlayerState') === 0, destroy: () => { dead = true; try { p?.destroy(); } catch {} } };
}

/* o YouTube recusa clipes de música em 127.0.0.1 */
const moveNotice = () => '<div class="feedback almost"><b>⚠️ Neste endereço (127.0.0.1) o YouTube bloqueia músicas</b><div>Mude para localhost. Seu progresso e a letra vão junto; só a chave de IA precisa ser digitada de novo.</div><button class="btn cl-move">Mudar para localhost</button></div>';
function wireMove() { main.querySelectorAll('.cl-move').forEach((b) => (b.onclick = () => moveToLocalhost(CLIP.draft))); }

/* ---------- música pronta: título do vídeo + letra sincronizada do LRCLIB (banco colaborativo).
   A letra é buscada na hora e fica só neste navegador; nada dela vai para o projeto. ---------- */
const CLIP_SONGS = [
  ['yKNxeF4KMsY', 'Coldplay', 'Yellow', 'mais lenta, boa para começar'],
  ['450p7goxZqg', 'John Legend', 'All of Me', 'romântica'],
  ['YQHsXMglC9A', 'Adele', 'Hello', 'dicção clara', 81],
  ['hT_nvWreIhg', 'OneRepublic', 'Counting Stars', 'ritmo médio'],
  ['ZbZSe6N_BXs', 'Pharrell Williams', 'Happy', 'animada'],
  ['JGwWNGJdvx8', 'Ed Sheeran', 'Shape of You', 'rápida, mais difícil'],
];

/* o 5º campo é o segundo do vídeo em que o canto começa (clipes com introdução) */
const sungAt = (videoId) => CLIP_SONGS.find((x) => x[0] === videoId)?.[4];
function presetSync(clip) {
  const at = sungAt(clip.yt);
  if (at && !clip.offset && clip.lines[0]?.t != null) clip.offset = Math.round((at - clip.lines[0].t - 0.2) * 10) / 10;
}
/** Nos clipes com introdução a duração engana: vale a versão cujos tempos mais concordam com as outras. */
function byConsensus(found) {
  const span = (x) => x.lines[x.lines.length - 1].t - x.lines[0].t, mid = found.map(span).sort((a, b) => a - b)[Math.floor(found.length / 2)];
  return found.sort((a, b) => Math.abs(span(a) - mid) - Math.abs(span(b) - mid));
}

/** Título e duração, lidos do próprio tocador do YouTube. */
async function videoMeta(videoId) {
  await loadYouTubeApi();
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:-9999px;width:320px;height:200px';
  box.innerHTML = '<div></div>';
  document.body.appendChild(box);
  let p;
  try {
    return await new Promise((resolve, reject) => {
      const fail = () => reject(new Error(location.hostname === '127.0.0.1' ? 'Neste endereço o YouTube bloqueia músicas. Use o botão “Mudar para localhost”.' : 'Este vídeo não permite tocar fora do YouTube. Tente outro.'));
      const timer = setTimeout(fail, 12000);
      p = new YT.Player(box.firstChild, { videoId, host: 'https://www.youtube-nocookie.com', events: {
        onReady: () => { clearTimeout(timer); const d = p.getVideoData(); d.title ? resolve({ title: d.title, author: d.author, duration: p.getDuration() }) : fail(); },
        onError: () => { clearTimeout(timer); fail(); },
      } });
    });
  } finally { try { p?.destroy(); } catch {} box.remove(); }
}
const songQuery = (t) => t.replace(/\([^)]*\)|\[[^\]]*\]|【[^】]*】/g, ' ').replace(/\b(official|music|video|audio|lyrics?|remaster(ed)?|4k|hd|mv)\b/gi, ' ').replace(/\b(feat|ft)\b.*$/i, ' ').replace(/[|–—-]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Letras com tempo, da duração mais parecida com a do vídeo para a menos. */
async function findLyrics(query, duration) {
  const r = await fetch('https://lrclib.net/api/search?q=' + encodeURIComponent(query));
  if (!r.ok) throw new Error('O serviço de letras não respondeu. Tente de novo.');
  const seen = new Set();
  return (await r.json())
    .filter((x) => x.syncedLyrics)
    .map((x) => ({ name: `${x.artistName} – ${x.trackName}`, diff: duration ? Math.abs(x.duration - duration) : 0, lines: parseLyrics(x.syncedLyrics).lines }))
    .filter((x) => x.lines.length >= 4)
    .sort((a, b) => a.diff - b.diff)
    .filter((x) => { const k = x.name.toLowerCase(); return seen.has(k + x.lines.length) ? false : seen.add(k + x.lines.length); })
    .slice(0, 6);
}

async function loadSong(videoId, known) {
  const saved = readLS(CLIP_KEY).find((c) => c.yt === videoId);
  if (saved) return clipOptions(saved);
  clipStop();
  const id = CLIP.seq, alive = () => id === CLIP.seq && current === 'clip';
  main.innerHTML = '<div class="card" style="text-align:center"><h2>🔎 Buscando a letra…</h2><button class="btn ghost" id="cl-back">Cancelar</button></div>';
  $('#cl-back').onclick = () => go('clip');
  let meta = null;
  const fail = (message) => {
    main.innerHTML = `<div class="card"><h2>Não deu desta vez</h2><p>${esc(message)}</p>
      ${meta ? `<input class="txt" id="cl-q" value="${esc(songQuery(meta.title))}" placeholder="Nome do artista e da música"><button class="btn" id="cl-retry">Buscar por este nome</button>` : ''}
      ${location.hostname === '127.0.0.1' ? moveNotice() : ''}<button class="btn ghost" id="cl-back">← Voltar</button></div>`;
    $('#cl-back').onclick = () => go('clip');
    wireMove();
    if (meta) $('#cl-retry').onclick = () => search($('#cl-q').value.trim());
  };
  const search = async (query) => {
    try {
      let found = await findLyrics(query, meta.duration);
      if (!found.length && meta.author) found = await findLyrics(`${meta.author} ${query}`, meta.duration);
      if (!alive()) return;
      if (!found.length) return fail('Não achei a letra com tempos para este vídeo. Corrija o nome e busque de novo.');
      if (sungAt(videoId)) found = byConsensus(found);
      clipOptions({ id: 'yt-' + videoId, yt: videoId, title: known || meta.title.replace(/\([^)]*\)|\[[^\]]*\]/g, '').trim(), lines: found[0].lines, offset: 0, choices: found });
    } catch (e) { if (alive()) fail(e.message || 'Sem internet?'); }
  };
  try { meta = await videoMeta(videoId); } catch (e) { if (alive()) fail(e.message); return; }
  if (alive()) search(known || songQuery(meta.title));
}

/* ---------- tela inicial ---------- */
function viewClip() {
  clipStop();
  if (CLIP.url) URL.revokeObjectURL(CLIP.url);
  CLIP.url = '';
  const saved = readLS(CLIP_KEY);
  let file = null;
  try { const d = JSON.parse(sessionStorage.getItem('et.clipDraft')); if (d) { CLIP.draft = d; sessionStorage.removeItem('et.clipDraft'); } } catch {}
  const row = (title, sub, attrs, extra = '') => `<div class="plan-i"><div style="flex:1"><b>${title}</b><div class="hint">${sub}</div></div><button class="btn sec" ${attrs}>▶ Play</button>${extra}</div>`;
  const record = (id) => (S.clips?.[id] != null ? ` · recorde ${S.clips[id]} pts` : '');
  main.innerHTML = `<h1>Modo Clipe 🎵</h1><p class="sub">Escolha uma música. Ela para sozinha quando chega a palavra que falta.</p>
    ${location.hostname === '127.0.0.1' ? moveNotice() : ''}
    <div class="card"><b>Músicas para começar</b>${CLIP_SONGS.map(([yt, artist, name, note], i) => row(esc(name), esc(`${artist} · ${note}`) + record('yt-' + yt), `data-s="${i}"`)).join('')}</div>
    <div class="card"><b>Outra música</b><div class="row" style="margin-top:8px"><input class="txt" id="cl-link" type="url" style="flex:1;min-width:180px" placeholder="Cole só o link do YouTube"><button class="btn" id="cl-load">▶ Play</button></div>
      <div class="hint">A letra é buscada sozinha no LRCLIB, um banco colaborativo, e fica só neste navegador.</div><div class="hint" id="cl-msg"></div></div>
    ${saved.length ? `<div class="card"><b>Meus clipes</b>${saved.map((c, i) => row(esc(c.title), `${c.lines.length} linhas${record(c.id)}`, `data-c="${i}"`, `<button class="btn ghost" data-x="${i}" title="Apagar">🗑️</button>`)).join('')}</div>` : ''}
    <div class="card"><b>Sem vídeo? Textos narrados pelo app</b>${CLIP_TEXTS.map((t, i) => row(`${esc(t.title)} <span class="badge ${t.level}">${t.level}</span>`, record(t.id).slice(3), `data-t="${i}"`)).join('')}</div>
    <details class="card" id="cl-own"><summary><b>Usar minha própria letra ou arquivo</b></summary>
      <input class="txt" id="cl-own-link" type="url" placeholder="Link do YouTube" style="margin-top:8px">
      <div class="row" style="margin-top:8px"><label class="btn sec">📁 ou um arquivo<input type="file" id="cl-file" hidden accept="video/*,audio/*"></label><span class="hint" id="cl-name"></span></div>
      <textarea class="txt" id="cl-text" rows="6" spellcheck="false" placeholder="Letra ou legenda em inglês: uma frase por linha, LRC ou SRT"></textarea>
      <input class="txt" id="cl-title" placeholder="Título" style="margin-top:8px">
      <div class="hint" id="cl-own-msg"></div><button class="btn" id="cl-go">Continuar →</button></details>`;
  wireMove();
  if (CLIP.draft) { $('#cl-own-link').value = CLIP.draft.link || ''; $('#cl-text').value = CLIP.draft.text || ''; $('#cl-title').value = CLIP.draft.title || ''; $('#cl-own').open = !!CLIP.draft.text; }
  ['cl-own-link', 'cl-text', 'cl-title'].forEach((f) => ($(`#${f}`).oninput = () => (CLIP.draft = { link: $('#cl-own-link').value, text: $('#cl-text').value, title: $('#cl-title').value })));
  const videoId = (text) => { const v = parseVideoLink(text); return v?.youtube ? new URL(v.youtube).searchParams.get('v') : null; };
  const load = () => { const id = videoId($('#cl-link').value.trim()); id ? loadSong(id) : ($('#cl-msg').textContent = 'Cole um link do YouTube (https://…).'); };
  $('#cl-load').onclick = load;
  $('#cl-link').onkeydown = (e) => { if (e.key === 'Enter') load(); };
  $('#cl-file').onchange = (e) => { file = e.target.files[0] || null; $('#cl-name').textContent = file ? file.name : ''; };
  main.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => { const [yt, artist, name] = CLIP_SONGS[b.dataset.s]; loadSong(yt, `${artist} ${name}`); }));
  main.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { const t = CLIP_TEXTS[b.dataset.t]; clipOptions({ id: t.id, title: t.title, voice: true, lines: t.lines.map((text) => ({ text })) }); }));
  main.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => clipOptions(saved[b.dataset.c])));
  main.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { if (!confirm('Apagar este clipe salvo?')) return; writeLS(CLIP_KEY, saved.filter((_, i) => i !== +b.dataset.x)); viewClip(); }));
  $('#cl-go').onclick = () => {
    const msg = (t) => ($('#cl-own-msg').textContent = t);
    const link = $('#cl-own-link').value.trim(), id = link ? videoId(link) : null;
    const { lines, timed } = parseLyrics($('#cl-text').value);
    if (!file && !id) return msg('Cole um link do YouTube ou escolha um arquivo.');
    if (lines.length < 2) return msg('Cole pelo menos 2 linhas de texto.');
    const clip = { id: 'k-' + Date.now(), title: $('#cl-title').value.trim().slice(0, 60) || (file ? file.name.slice(0, 60) : 'Meu clipe'), lines };
    if (file) { CLIP.url = URL.createObjectURL(file); clip.url = CLIP.url; }
    else clip.yt = id;
    timed ? (saveClip(clip), clipOptions(clip)) : clipSync(clip);
  };
}
/** Só clipes do YouTube são salvos: um arquivo local não pode ser reaberto sozinho. */
function saveClip(clip) {
  if (!clip.yt) return;
  writeLS(CLIP_KEY, [{ id: clip.id, title: clip.title, yt: clip.yt, lines: clip.lines, offset: clip.offset || 0 }, ...readLS(CLIP_KEY).filter((c) => c.id !== clip.id)].slice(0, 30));
}
const clipHeader = (clip, extra = '') => `<div class="row"><button class="btn ghost" id="cl-back">← Modo Clipe</button><div class="spacer"></div>${extra}</div><h1 style="margin-top:12px">${esc(clip.title)}</h1>`;
const makePlayer = (clip, box, onError, vars) => (clip.yt ? youtubePlayer(box, clip.yt, onError, vars) : mediaPlayer(box, clip.url));

/* ---------- marcar o tempo de cada linha ---------- */
function clipSync(clip) {
  clipStop();
  const id = CLIP.seq, times = [];
  main.innerHTML = `${clipHeader(clip)}<p class="sub">Isto é só a marcação, o jogo vem depois. Toque o vídeo e aperte <b>Marcar</b> (ou a barra de espaço) no momento em que cada linha <b>começa</b>.</p>
    <div class="card"><div id="cl-video"></div><div id="cl-sync"></div></div>`;
  $('#cl-back').onclick = () => go('clip');
  const player = (CLIP.player = makePlayer(clip, $('#cl-video'), (m) => clipBlocked($('#cl-video'), m)));
  player.ready.catch((e) => clipBlocked($('#cl-video'), e.message));
  const draw = () => {
    const n = times.length, total = clip.lines.length;
    $('#cl-sync').innerHTML = `<div class="hint">${n} de ${total} marcadas</div><div class="clip-line">${esc(clip.lines[n]?.text || 'Falta só o fim: marque quando a última linha terminar.')}</div>
      <div class="hint">${esc(clip.lines[n + 1]?.text || '')}</div><div class="row" style="justify-content:center;margin-top:8px"><button class="btn big" id="cl-mark">⏺ Marcar</button><button class="btn sec" id="cl-undo" ${n ? '' : 'disabled'}>Desfazer</button></div>`;
    $('#cl-mark').onclick = mark;
    $('#cl-undo').onclick = () => { times.pop(); if (times.length) player.seek(times[times.length - 1]); draw(); };
  };
  const mark = () => {
    if (id !== CLIP.seq) return;
    const t = player.time();
    if (times.length && t <= times[times.length - 1] + 0.3) return toast('Deixe o vídeo tocar até a próxima linha.');
    if (!times.length && t <= 0 ) return toast('Toque o vídeo primeiro.');
    times.push(t);
    if (times.length <= clip.lines.length) return draw();
    clip.lines = clip.lines.map((l, i) => ({ text: l.text, t: times[i], end: times[i + 1] }));
    player.pause(); saveClip(clip); clipOptions(clip);
  };
  CLIP.keys = (e) => { if (e.code === 'Space' && current === 'clip' && !/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); mark(); } };
  document.addEventListener('keydown', CLIP.keys);
  draw();
}

/* ---------- modo e dificuldade ---------- */
function clipOptions(clip) {
  clipStop();
  presetSync(clip);
  const card = (v, icon, name, note, on) => `<button class="tab clip-pick ${on ? 'active' : ''}" data-v="${v}"><span>${icon}</span><b>${name}</b><small>${note}</small></button>`;
  const letter = clip.choices?.length > 1 ? `<div class="clip-field"><label for="cl-choice">Versão da letra</label><select class="txt" id="cl-choice">${clip.choices.map((c, i) => `<option value="${i}" ${c.lines === clip.lines ? 'selected' : ''}>Versão ${i + 1} · ${c.lines.length} linhas · ${esc(c.name)}</option>`).join('')}</select><div class="hint">Se a letra não bater com a música, troque aqui.</div></div>` : '';
  main.innerHTML = `${clipHeader(clip)}<div class="card clip-setup">
      <div class="clip-field"><label>Como você quer jogar?</label><div class="clip-picks" id="cl-mode">
        ${card('choose', '🔘', 'Escolher', '4 opções por lacuna', true)}${card('type', '⌨️', 'Digitar', 'Escreva a palavra')}${card('karaoke', '🎤', 'Karaokê', 'Só cantar, sem pausa')}</div></div>
      <div class="clip-field"><label>Dificuldade</label><div class="clip-picks" id="cl-diff">
        ${card('easy', '🟢', 'Fácil', 'Menos lacunas')}${card('medium', '🟡', 'Médio', '1 por linha', true)}${card('hard', '🔴', 'Difícil', '2 por linha')}</div></div>
      ${letter}<button class="btn big clip-go" id="cl-play">▶ Começar</button></div>`;
  $('#cl-back').onclick = () => go('clip');
  main.querySelectorAll('.clip-pick').forEach((b) => (b.onclick = () => { b.parentElement.querySelectorAll('.clip-pick').forEach((x) => x.classList.toggle('active', x === b)); }));
  if ($('#cl-choice')) $('#cl-choice').onchange = (e) => { clip.lines = clip.choices[e.target.value].lines; clip.offset = 0; presetSync(clip); };
  $('#cl-play').onclick = () => saveClip(clip) || clipPlay(clip, $('#cl-mode .active').dataset.v, $('#cl-diff .active').dataset.v);
}

/* ---------- jogo: placar, vídeo, letra correndo e quatro opções ---------- */
function clipPlay(clip, mode, difficulty, syncNow) {
  clipStop();
  const id = CLIP.seq, alive = () => id === CLIP.seq && current === 'clip';
  const data = makeGaps(clip.lines, mode === 'karaoke' ? 'easy' : difficulty);
  if (mode === 'karaoke') data.forEach((d) => (d.gaps = []));
  const vocabulary = [...new Set([...clip.lines.flatMap((l) => clipWords(l.text)), 'the', 'time', 'never', 'away', 'there', 'where', 'right', 'light'].map((w) => w.toLowerCase()).filter((w) => w.length >= 3))];
  const total = data.reduce((a, d) => a + d.gaps.length, 0);
  let i = 0, open = [], score = 0, streak = 0, hits = 0, wrong = 0, skipped = 0, filled = 0;
  let started = false, ended = false, paused = false, slow = false, seeking = 0, holdUntil = 0, offset = clip.offset || 0, missed = false, syncing = false;
  const bonus = () => Math.min(5, 1 + Math.floor(streak / 3));

  main.innerHTML = `<div class="clip-stage" id="cl-stage">
    <div class="clip-hud"><b class="clip-score" id="cl-score">00000</b>
      <div class="clip-meter"><div>${total ? 'LACUNAS <b id="cl-left"></b> <span class="ok">● <b id="cl-hits">0</b></span> <span class="bad">● <b id="cl-wrong">0</b></span> <span class="skip">● <b id="cl-skipped">0</b></span>' : esc(clip.title)}</div>
        <div class="clip-track"><i id="cl-bar"></i></div></div>
      <div class="clip-bonus" title="Multiplicador de pontos">×<b id="cl-bonus">1</b></div>
      ${clip.yt ? '<button class="clip-round clip-cc" id="cl-cc">CC</button>' : ''}<button class="clip-round" id="cl-pause" title="Pausar (Esc)">⏸</button></div>
    <div id="cl-video"></div>
    ${clip.voice ? '' : '<div class="clip-vol"><button type="button" id="cl-mute" title="Silenciar">🔊</button><input type="range" id="cl-vol" min="0" max="100" step="5" aria-label="Volume da música"><span id="cl-vol-n"></span></div>'}
    <div id="cl-lyrics" class="clip-lyrics"></div>
    <div class="clip-fb" id="cl-fb"></div>
    <div class="clip-nav"><button class="clip-round" id="cl-again" title="Ouvir a linha de novo">⏮</button><button class="clip-round" id="cl-skip" title="Pular a linha">⏭</button></div>
    <div id="cl-input"></div>
    <div class="clip-menu" id="cl-menu" hidden>
      <button id="cl-resume">Continuar</button><button id="cl-restart">Reiniciar</button>${clip.voice ? '' : '<button id="cl-resync">Acertar o início da letra</button>'}<button id="cl-giveup">Desistir</button><button id="cl-exit">Sair</button>
      <div class="clip-conf"><button id="cl-slow">🐢 Devagar: não</button>
        ${clip.voice ? '' : '<div>A pausa vem na hora errada?<br><button id="cl-early">Parar mais cedo</button><button id="cl-late">Parar mais tarde</button> <span id="cl-offset"></span></div>'}</div></div></div>`;
  const player = clip.voice ? null : (CLIP.player = makePlayer(clip, $('#cl-video'), (m) => { if (alive()) clipBlocked($('#cl-video'), m); }, { controls: 0, disablekb: 1 }));
  if (clip.voice) $('#cl-video').innerHTML = `<div class="clip-voice">🎧 ${esc(clip.title)}</div>`;

  const hud = () => {
    $('#cl-score').textContent = String(score).padStart(5, '0');
    $('#cl-bonus').textContent = bonus();
    $('#cl-bar').style.width = (i / clip.lines.length) * 100 + '%';
    if (!total) return;
    $('#cl-left').textContent = total - filled; $('#cl-hits').textContent = hits; $('#cl-wrong').textContent = wrong; $('#cl-skipped').textContent = skipped;
  };
  /** Linha anterior, a atual e as três próximas; lacunas futuras aparecem como •. */
  const lyrics = () => {
    $('#cl-lyrics').innerHTML = [-1, 0, 1, 2, 3].map((step) => {
      const n = i + step, d = data[n];
      if (!d) return '<div class="row-l">&nbsp;</div>';
      const text = d.parts.map((p, k) => {
        if (step < 0 || !d.gaps.includes(k)) return esc(p);
        if (step > 0) return '<span class="dot">•</span>';
        return open.includes(k) ? `<span class="gap ${k === open[0] ? 'now' : ''}">${'·'.repeat(p.length)}</span>` : `<span class="gap done">${esc(p)}</span>`;
      }).join('');
      return `<div class="row-l ${step === 0 ? 'cur' : ''}">${text}</div>`;
    }).join('');
  };
  const choices = () => {
    const box = $('#cl-input');
    if (!started) return;
    if (!open.length) return (box.innerHTML = '');
    const word = data[i].parts[open[0]];
    if (mode === 'choose') {
      const list = shuffle([word.toLowerCase(), ...shuffle(vocabulary.filter((w) => clipNorm(w) !== clipNorm(word))).slice(0, 3)]);
      box.innerHTML = `<div class="clip-opts">${list.map((o, k) => `<button class="c${k}" data-o="${esc(o)}">${esc(o)}<small>${k + 1}</small></button>`).join('')}</div>`;
      box.querySelectorAll('button').forEach((b) => (b.onclick = () => answer(b.dataset.o, b)));
    } else {
      box.innerHTML = `<div class="clip-type"><input class="txt" id="cl-ans" placeholder="Digite a palavra e aperte Enter" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" id="cl-ok">OK</button></div>`;
      const send = () => { const v = $('#cl-ans').value.trim(); if (v) answer(v); };
      $('#cl-ok').onclick = send; $('#cl-ans').onkeydown = (e) => { if (e.key === 'Enter') send(); };
      $('#cl-ans').focus({ preventScroll: true });
    }
  };
  const draw = () => { hud(); lyrics(); choices(); };

  const span = () => ({ from: Math.max(0, clip.lines[i].t + offset - (i ? 0 : 1.5)), to: clip.lines[i].end + offset });
  const waiting = () => ($('#cl-fb').textContent = '⏸ A música parou: complete a palavra que falta.');
  /** Toca a linha i. No texto narrado a voz avisa o fim; no vídeo quem cuida é o vigia abaixo. */
  const playLine = (seek) => {
    const line = clip.lines[i], n = i;
    ended = false;
    if (clip.voice) return speak(line.text, slow, () => setTimeout(() => { if (!alive() || n !== i || paused) return; ended = true; open.length ? waiting() : next(); }, 250));
    const { from, to } = span();
    // só volta o vídeo quando pedido ou quando ele está longe da linha, para não engasgar entre linhas
    if (seek || player.time() > to || player.time() < from - 3) { player.seek(from); seeking = Date.now() + 2000; }
    player.play();
  };
  const watch = () => {
    if (!alive()) return clearInterval(CLIP.timer);
    if (syncing) return;
    if (!started) { if (player.playing()) start(); return; }
    if (paused || Date.now() < holdUntil) return;
    const now = player.time(), done = now >= span().to - 0.1 || player.over();
    if (seeking) { if (!done || Date.now() > seeking) seeking = 0; else return; } // o salto demora um instante
    if (!done) return;
    if (!open.length) return next();
    if (player.playing()) player.pause();
    if (!ended) { ended = true; waiting(); }
  };
  const show = (seek) => { open = [...data[i].gaps]; missed = false; $('#cl-fb').textContent = ''; draw(); playLine(seek); };
  const next = () => {
    if (i + 1 >= clip.lines.length) return finish();
    i++; show(false);
  };
  const start = () => { if (started) return; started = true; show(true); };
  /** Clipes com introdução: a pessoa marca quando o canto começa e toda a letra anda junto. */
  const startButtons = () => {
    $('#cl-input').innerHTML = `<div class="clip-start"><button class="btn big" id="cl-start">▶ Tocar</button>${clip.voice ? '' : '<button class="clip-link" id="cl-intro">A música tem introdução? Acertar o início da letra</button>'}</div>`;
    $('#cl-start').onclick = start;
    if (!clip.voice) $('#cl-intro').onclick = beginSync;
  };
  const beginSync = () => {
    syncing = true; paused = false; $('#cl-menu').hidden = true;
    open = [...data[0].gaps]; lyrics(); // sem mostrar as respostas enquanto se ajusta
    player.seek(0); player.play();
    const first = clip.lines[0].text.split(' ').slice(0, 3).join(' ');
    $('#cl-fb').textContent = `Espere o canto começar (“${first}…”) e aperte o botão.`;
    $('#cl-input').innerHTML = '<div class="clip-start"><button class="btn big" id="cl-sung">🎤 Começou a cantar!</button><button class="clip-link" id="cl-jump">Pular 10 segundos da introdução</button><button class="clip-link" id="cl-nosync">Cancelar</button></div>';
    $('#cl-jump').onclick = () => player.seek(player.time() + 10);
    $('#cl-nosync').onclick = () => clipPlay(clip, mode, difficulty);
    $('#cl-sung').onclick = () => {
      offset = Math.round((player.time() - clip.lines[0].t - 0.3) * 10) / 10; // 0,3 s do tempo de reação
      clip.offset = offset; saveClip(clip);
      syncing = false; started = true; show(true);
    };
  };

  const info = () => ({ q: `Clipe “${clip.title}”: ${data[i].parts.map((p, k) => (k === open[0] ? '_____' : p)).join('')}`, right: data[i].parts[open[0]] });
  const closeGap = () => {
    open.shift(); missed = false; filled++;
    draw();
    if (clip.voice) { if (!open.length && ended) setTimeout(() => { if (alive() && !paused) next(); }, 500); }
    else holdUntil = Date.now() + 600; // mostra a palavra antes de seguir
  };
  const answer = (value, button) => {
    if (!alive() || paused || !open.length) return;
    const entry = info();
    if (clipNorm(value) !== clipNorm(entry.right)) {
      if (!missed) logError('clip', { ...entry, given: value });
      missed = true; streak = 0; wrong++; hud(); $('#cl-fb').textContent = '❌ Ouça de novo e tente outra vez.';
      if (button) { button.disabled = true; }
      return;
    }
    if (!missed) { score += 100 * bonus(); hits++; streak++; fixError('clip', entry); }
    $('#cl-fb').textContent = '✅ Isso!';
    closeGap();
  };

  const finish = (stopped) => {
    clipStop();
    // ao desistir, só contam as lacunas por onde a pessoa passou
    const seen = stopped === true ? filled : total;
    const pct = seen ? Math.round((hits / seen) * 100) : 0;
    const record = score > (S.clips?.[clip.id] || 0);
    S.clips = S.clips || {}; S.clips[clip.id] = Math.max(score, S.clips[clip.id] || 0); save();
    logEvent('clip', clip.title, total ? { score: pct } : {});
    if (hits) addXP(hits * 2);
    updateChips();
    main.innerHTML = `<div class="card" style="text-align:center"><div class="big-num">${total ? score : '🎤'}</div>
      <h2>${total ? `${hits} de ${seen} de primeira (${pct}%)` : 'Fim do karaokê!'}</h2>${record && score ? '<p>🏆 Novo recorde!</p>' : ''}
      <div class="row" style="justify-content:center"><button class="btn" id="cl-replay">▶ Play de novo</button><button class="btn ghost" id="cl-back">Modo Clipe</button></div></div>`;
    $('#cl-replay').onclick = () => clipOptions(clip);
    $('#cl-back').onclick = () => go('clip');
  };

  const setPaused = (on) => {
    paused = on; $('#cl-menu').hidden = !on;
    if (on) { clip.voice ? stopAudio() : player.pause(); return; }
    if (!started) return;
    if (clip.voice) return playLine(true);
    if (!(ended && open.length)) player.play();
  };
  const shift = (s) => { offset += s; clip.offset = offset; saveClip(clip); $('#cl-offset').textContent = `ajuste: ${offset > 0 ? '+' : ''}${offset.toFixed(1)}s`; };
  const showCC = () => {
    const on = !!S.clipCC, b = $('#cl-cc');
    player.captions(on); b.classList.toggle('on', on); b.title = on ? 'Tirar a legenda do vídeo' : 'Colocar a legenda do vídeo'; b.setAttribute('aria-pressed', on);
  };
  if (clip.yt) { $('#cl-cc').onclick = () => { S.clipCC = !S.clipCC; save(); showCC(); }; showCC(); }
  $('#cl-pause').onclick = () => setPaused(!paused);
  $('#cl-resume').onclick = () => setPaused(false);
  $('#cl-restart').onclick = () => clipPlay(clip, mode, difficulty);
  $('#cl-giveup').onclick = () => finish(true);
  $('#cl-exit').onclick = () => go('clip');
  $('#cl-slow').onclick = () => { slow = !slow; $('#cl-slow').textContent = `🐢 Devagar: ${slow ? 'sim' : 'não'}`; player?.rate(slow ? 0.75 : 1); };
  if (!clip.voice) $('#cl-resync').onclick = () => clipPlay(clip, mode, difficulty, true);
  if (!clip.voice) { $('#cl-early').onclick = () => shift(-0.5); $('#cl-late').onclick = () => shift(0.5); }
  $('#cl-again').onclick = () => { if (!started || paused) return; if (clip.voice) stopAudio(); $('#cl-fb').textContent = ''; playLine(true); };
  $('#cl-skip').onclick = () => {
    if (!started || paused) return;
    if (open.length && !missed) logError('clip', info());
    skipped += open.length; filled += open.length; if (open.length) streak = 0;
    open = [];
    if (clip.voice) stopAudio();
    if (i + 1 >= clip.lines.length) return finish();
    i++; show(true);
  };
  // volume da música: fica guardado para as próximas
  const volume = () => (Number.isFinite(S.clipVol) ? S.clipVol : 100);
  const showVolume = () => {
    const n = volume();
    player.volume(n); $('#cl-vol').value = n; $('#cl-vol-n').textContent = `${n}%`;
    $('#cl-mute').textContent = n ? (n < 50 ? '🔉' : '🔊') : '🔇'; $('#cl-mute').title = n ? 'Silenciar' : 'Voltar o som';
  };
  if (!clip.voice) {
    let before = volume() || 100;
    $('#cl-vol').oninput = (e) => { S.clipVol = +e.target.value; showVolume(); };
    $('#cl-vol').onchange = (e) => { save(); e.target.blur(); }; // solta o foco para as teclas 1–4 voltarem a valer
    $('#cl-mute').onclick = () => { if (volume()) before = volume(); S.clipVol = volume() ? 0 : before; save(); showVolume(); };
  }
  CLIP.keys = (e) => {
    if (!alive()) return;
    if (e.key === 'Escape') return setPaused(!paused);
    const button = /^[1-4]$/.test(e.key) && document.activeElement.tagName !== 'INPUT' && $(`#cl-input .c${e.key - 1}`);
    if (button && !button.disabled) button.click();
  };
  document.addEventListener('keydown', CLIP.keys);

  open = [...(data[0]?.gaps || [])]; // antes de tocar, as lacunas já aparecem vazias
  draw();
  // o navegador só deixa tocar som depois de um clique; o botão garante isso
  $('#cl-input').innerHTML = '<div style="text-align:center"><button class="btn big" id="cl-start" disabled>Carregando…</button></div>';
  $('#cl-stage').scrollIntoView({ block: 'start' });
  (player ? player.ready : Promise.resolve()).then(() => {
    if (!alive()) return;
    if (player) showVolume(); // o tocador só aceita o volume depois de pronto
    startButtons();
    if (player) CLIP.timer = setInterval(watch, 100);
    if (syncNow) beginSync();
  }).catch((e) => { if (alive()) $('#cl-fb').textContent = '⚠️ ' + e.message; });
}
