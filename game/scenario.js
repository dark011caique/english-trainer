'use strict';
/* Cenários criados pela IA: a IA descreve as salas e os móveis (JSON), o jogo VALIDA, desenha e gera as tarefas.
   Salvo em localStorage ('et.scenarios'). Nada vindo da IA é executado: só números e nomes de uma lista fechada. */

const SCN_KEY = 'et.scenarios';
const FLOORS = ['wood', 'wood2', 'tile', 'carpet', 'dark', 'marble', 'redcarpet', 'grass', 'forest', 'cobble', 'dirt', 'stone'];
const PROP_SIZE = { desk: [3, 1], table: [5, 2], counter: [3, 1], coffee: [1, 1], fridge: [1, 1], server: [1, 1], sofa: [2, 1], printer: [1, 1], plant: [1, 1], board: [1, 1], bookshelf: [1, 1], throne: [2, 1], pillar: [1, 1], stall: [2, 1], fountain: [2, 2], house: [2, 2], inn: [3, 2], smithy: [3, 2], castle: [5, 3], rock: [1, 1], tree: [1, 1], bush: [1, 1] };
const FIXED_SIZE = new Set(['throne', 'fountain', 'house', 'inn', 'smithy', 'castle']); // tamanhos que não variam
const ITEM_POOL = { food: ['foodO', 'foodR'], supplies: ['supplyO', 'supplyO'], tech: ['techO', 'techO'], gear: ['gearR', 'gearR'], loot: ['lootR', 'lootR'] };
const toInt = (v) => Math.round(Number(v));

/** Valida e normaliza UM mapa vindo da IA. Lança Error com a causa (usada para pedir correção à IA). */
function sanitizeMap(raw, idx) {
  const tag = `Mapa ${idx + 1}`;
  if (!raw || !Array.isArray(raw.zones) || !Array.isArray(raw.props)) throw new Error(`${tag}: faltam "zones" ou "props".`);
  const indoor = raw.kind !== 'outdoor';
  if (raw.zones.length < 4 || raw.zones.length > 7) throw new Error(`${tag}: precisa de 4 a 7 zonas (veio ${raw.zones.length}).`);
  const ids = new Set(), zones = [];
  raw.zones.forEach((z, i) => {
    const id = String(z.id || 'z' + i).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14) || 'z' + i;
    if (ids.has(id)) throw new Error(`${tag}: id de zona repetido "${id}".`); ids.add(id);
    const x = toInt(z.x), y = toInt(z.y), w = toInt(z.w), h = toInt(z.h);
    if ([x, y, w, h].some((n) => !Number.isFinite(n))) throw new Error(`${tag}: zona "${id}" com números inválidos.`);
    if (w < 3 || h < 3) throw new Error(`${tag}: zona "${id}" muito pequena (mínimo 3x3).`);
    if (x < 1 || y < 1 || x + w > 23 || y + h > 13) throw new Error(`${tag}: zona "${id}" fora dos limites (x 1..22, y 1..12; x+w<=23, y+h<=13).`);
    const en = String(z.en || id).replace(/[<>"&]/g, '').slice(0, 22);
    zones.push({ id, en, x, y, w, h, floor: FLOORS.includes(z.floor) ? z.floor : (indoor ? 'wood' : 'grass'), items: ITEM_POOL[z.items] ? z.items : 'loot' });
  });
  if (indoor) { // salas não podem se sobrepor nem encostar (precisa de 1 tile de parede entre elas)
    for (let i = 0; i < zones.length; i++) for (let j = i + 1; j < zones.length; j++) {
      const a = zones[i], b = zones[j];
      if (!(a.x + a.w + 1 <= b.x || b.x + b.w + 1 <= a.x || a.y + a.h + 1 <= b.y || b.y + b.h + 1 <= a.y)) throw new Error(`${tag}: zonas "${a.id}" e "${b.id}" se sobrepõem ou encostam (deixe 1 tile de parede entre salas).`);
    }
  }
  // portas automáticas entre salas separadas por exatamente 1 tile de parede
  const doors = [];
  if (indoor) {
    const add = (x, y) => { if (!doors.some(([a, b]) => a === x && b === y)) doors.push([x, y]); };
    for (let i = 0; i < zones.length; i++) for (let j = 0; j < zones.length; j++) {
      if (i === j) continue; const a = zones[i], b = zones[j];
      if (b.x === a.x + a.w + 1) { const lo = Math.max(a.y, b.y), hi = Math.min(a.y + a.h, b.y + b.h) - 1; if (hi >= lo) add(a.x + a.w, Math.floor((lo + hi) / 2)); }
      if (b.y === a.y + a.h + 1) { const lo = Math.max(a.x, b.x), hi = Math.min(a.x + a.w, b.x + b.w) - 1; if (hi >= lo) { const m = Math.floor((lo + hi) / 2); add(m, a.y + a.h); if (hi - lo >= 2) add(m + 1, a.y + a.h); } }
    }
  }
  // grade de chão
  const floorAt = Array.from({ length: H }, () => Array(W).fill(false));
  zones.forEach((z) => { for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) floorAt[y][x] = true; });
  if (!indoor) for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) floorAt[y][x] = true;
  doors.forEach(([x, y]) => (floorAt[y][x] = true));
  const near = (x, y) => doors.some(([dx, dy]) => Math.abs(dx - x) <= 1 && Math.abs(dy - y) <= 1);
  const occ = Array.from({ length: H }, () => Array(W).fill(false));
  const connected = () => { // todas as casas livres precisam ser alcançáveis
    let start = null, total = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (floorAt[y][x] && !occ[y][x]) { total++; if (!start) start = [x, y]; }
    if (!start) return { ok: false, total: 0 };
    const seen = new Set([start.join(',')]), q = [start];
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of NB) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H || !floorAt[ny][nx] || occ[ny][nx] || seen.has(nx + ',' + ny)) continue; seen.add(nx + ',' + ny); q.push([nx, ny]); } }
    return { ok: seen.size === total, total };
  };
  if (!connected().ok) throw new Error(`${tag}: nem todas as salas se conectam. Salas vizinhas devem ficar separadas por exatamente 1 tile de parede e ter lados que se encontram.`);
  // móveis: só tipos da lista, dentro do chão, sem bloquear portas nem isolar áreas
  const props = [];
  raw.props.slice(0, 70).forEach((p) => {
    const t = String(p.t || p.type || ''); if (!PROP_SIZE[t]) return;
    let [mw, mh] = PROP_SIZE[t]; let w = FIXED_SIZE.has(t) ? mw : Math.min(mw, Math.max(1, toInt(p.w) || 1)), h = FIXED_SIZE.has(t) ? mh : Math.min(mh, Math.max(1, toInt(p.h) || 1));
    const x = toInt(p.x), y = toInt(p.y); if (![x, y].every(Number.isFinite)) return;
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (xx < 1 || yy < 1 || xx >= W - 1 || yy >= H - 1 || !floorAt[yy][xx] || occ[yy][xx] || near(xx, yy)) return;
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) occ[yy][xx] = true;
    if (!connected().ok) { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) occ[yy][xx] = false; return; }
    props.push({ t, x, y, w, h });
  });
  const c = connected(); if (c.total < 70) throw new Error(`${tag}: pouco espaço livre (${c.total} casas). Use menos móveis ou salas maiores.`);
  // ponto de partida: primeira casa livre perto do centro da 1ª zona
  const z0 = zones[0]; let spawn = null, bd = 1e9;
  for (let y = z0.y; y < z0.y + z0.h; y++) for (let x = z0.x; x < z0.x + z0.w; x++) if (!occ[y][x]) { const d = Math.hypot(x - (z0.x + z0.w / 2), y - (z0.y + z0.h / 2)); if (d < bd) { bd = d; spawn = [x, y]; } }
  if (!spawn) throw new Error(`${tag}: a primeira zona não tem casa livre.`);
  return { kind: indoor ? 'office' : 'rpg', zones, doors, props, spawn };
}

/* ---------- registro (cria mapas, pools e tarefas) ---------- */
const poolFor = (items, fl) => ITEM_POOL[items][fl === 'office' ? 0 : 1];
function registerScenario(sc) {
  const fl = sc.flavor === 'fantasy' ? 'rpg' : 'office';
  sc.maps.forEach((d, i) => {
    const k = sc.id + (i ? '2' : '');
    WORLD_DEFS[k] = { ...d, name: i ? `${sc.emoji} ${sc.name} (fase 2)` : `${sc.emoji} ${sc.name}` };
    BUILT[k] = buildWorld(k);
    ZONE_POOL[k] = Object.fromEntries(d.zones.map((z) => [z.id, poolFor(z.items, fl)]));
    delete MI[k];
  });
  FLAVOR[sc.id] = fl; ENEMIES[sc.id] = ENEMIES[fl]; LOOT[sc.id] = LOOT[fl];
  applyStory(sc); // personagens antes das outras tarefas, para nada cair em cima deles
  fillTheme(sc.id); sortTasks();
}
function unregisterScenario(id) {
  for (let i = ALL_TASKS.length - 1; i >= 0; i--) if (ALL_TASKS[i].world === id) ALL_TASKS.splice(i, 1);
  [id, id + '2'].forEach((k) => { delete WORLD_DEFS[k]; delete BUILT[k]; delete ZONE_POOL[k]; delete MI[k]; delete handCoords[k]; });
  delete FLAVOR[id]; delete ENEMIES[id]; delete LOOT[id];
  removeStory(id);
}
const loadScenarios = () => { try { return JSON.parse(localStorage.getItem(SCN_KEY)) || []; } catch { return []; } };
const saveScenarios = (a) => localStorage.setItem(SCN_KEY, JSON.stringify(a));

/* ---------- pedido à IA ---------- */
const SCN_SYSTEM = `You design 2D game scenarios for an English-learning game. The player walks on a tile grid of 24 columns x 14 rows (x 0..23, y 0..13; the outer ring is wall/border, so everything must be inside x 1..22, y 1..12).
Create ONE scenario with TWO maps for the given theme: maps[0] is the easier first stage, maps[1] is a different, more advanced second stage (different place or floor of the same world).
Reply ONLY with JSON (no markdown, no comments) in this exact shape:
{"name":"English name","namePt":"nome em português","emoji":"one emoji","flavor":"work"|"fantasy",
 "maps":[{"kind":"indoor"|"outdoor","zones":[{"id":"lowercase-id","en":"English place name","x":1,"y":1,"w":7,"h":5,"floor":"<floor>","items":"<items>"}],"props":[{"t":"<prop>","x":2,"y":1,"w":1,"h":1}]}, {second map}]}
RULES:
- flavor "work" = modern jobs/city/travel settings; "fantasy" = medieval/magic/adventure settings.
- Each map has 4 to 7 zones (rooms or areas), each at least 3x3. "en" is a short English place name (e.g. "Check-in", "Gate", "Waiting room").
- indoor maps: zones are rectangles that MUST NOT overlap; neighbouring rooms must be separated by EXACTLY ONE empty tile (a wall). Doors are created automatically between rooms that are exactly one tile apart and share a side, so arrange rooms in a grid with 1-tile gaps and make sure every room touches a neighbour that way (all rooms must connect).
- outdoor maps: zones are floor patches on grass; they may touch; the whole map is walkable.
- floor: one of ${FLOORS.join(', ')}.
- items (what can be found there): food, supplies, tech, gear or loot.
- props (furniture), types: ${Object.entries(PROP_SIZE).map(([k, v]) => `${k}${v[0] > 1 || v[1] > 1 ? ` (max ${v[0]}x${v[1]})` : ''}`).join(', ')}. Place props only inside zones, never in the middle of a doorway, keep paths open. Use 12 to 30 props per map, spread over all zones, with sensible furniture for each place.
EXAMPLE of a valid indoor map (office): {"kind":"indoor","zones":[{"id":"reception","en":"Reception","x":1,"y":1,"w":7,"h":5,"floor":"wood","items":"supplies"},{"id":"kitchen","en":"Kitchen","x":9,"y":1,"w":7,"h":5,"floor":"tile","items":"food"},{"id":"meeting","en":"Meeting room","x":17,"y":1,"w":6,"h":5,"floor":"wood2","items":"supplies"},{"id":"open","en":"Open office","x":1,"y":7,"w":14,"h":6,"floor":"carpet","items":"tech"},{"id":"it","en":"IT room","x":16,"y":7,"w":7,"h":6,"floor":"dark","items":"tech"}],"props":[{"t":"desk","x":3,"y":1,"w":2,"h":1},{"t":"sofa","x":2,"y":4,"w":2,"h":1},{"t":"fridge","x":9,"y":1},{"t":"counter","x":10,"y":1,"w":2,"h":1},{"t":"table","x":18,"y":2,"w":4,"h":2},{"t":"server","x":17,"y":8},{"t":"plant","x":1,"y":1}]}`;

async function requestScenario(topic, onStatus) {
  let feedback = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    onStatus(`✨ Pedindo o cenário à IA… (tentativa ${attempt}/3)`);
    const raw = await LLM.ask({ system: SCN_SYSTEM, messages: [{ role: 'user', content: `Theme: ${topic}${feedback}` }], maxTokens: 4500 });
    try {
      const m = String(raw).match(/\{[\s\S]*\}/); if (!m) throw new Error('A resposta não veio em JSON.');
      const j = JSON.parse(m[0]);
      if (!Array.isArray(j.maps) || j.maps.length < 2) throw new Error('Precisa de 2 mapas em "maps".');
      const maps = [sanitizeMap(j.maps[0], 0), sanitizeMap(j.maps[1], 1)];
      const clean = (s, d) => String(s || d).replace(/[<>"&]/g, '').trim().slice(0, 28) || d;
      return { id: 'ai_' + Date.now().toString(36) + 'x', name: clean(j.namePt || j.name, topic), nameEn: clean(j.name, topic), emoji: String(j.emoji || '✨').slice(0, 4), flavor: j.flavor === 'fantasy' ? 'fantasy' : 'work', maps };
    } catch (e) { feedback = `\nYour previous attempt was REJECTED: ${e.message} Fix it and answer again with the full JSON.`; if (attempt === 3) throw new Error('A IA não conseguiu montar um cenário válido: ' + e.message); }
  }
}

/** Acrescenta a história a um cenário (novo ou antigo), recriando as tarefas. */
async function addStory(sc, onStatus) {
  const story = await requestStory(sc, onStatus);
  unregisterScenario(sc.id); sc.story = story; registerScenario(sc);
  saveScenarios(loadScenarios().map((x) => (x.id === sc.id ? sc : x))); applyThemeWords(themeId);
}

/* ---------- painel na página ---------- */
function renderScnUI() {
  const list = loadScenarios(), esc2 = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  $('#scn-list').innerHTML = list.length
    ? list.map((s) => `<div class="scn-i"><span>${esc2(s.emoji)} <b>${esc2(s.name)}</b> <small>${s.flavor === 'fantasy' ? 'fantasia' : 'trabalho'} · 2 fases</small></span><span>${s.story ? '' : `<button class="btn sm pri" data-story="${s.id}">✨ Criar missões</button> `}<button class="btn sm" data-open="${s.id}">Abrir</button> <button class="btn sm" data-del="${s.id}" title="Excluir">🗑️</button></span></div>`).join('')
    : '<div class="hint">Nenhum cenário criado ainda.</div>';
  document.querySelectorAll('#scn-list [data-open]').forEach((b) => (b.onclick = () => { setView(b.dataset.open, 0); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
  document.querySelectorAll('#scn-list [data-story]').forEach((b) => (b.onclick = async () => {
    const st = $('#scn-st'), s = loadScenarios().find((x) => x.id === b.dataset.story); if (!s) return;
    if (!LLM.ready) return (st.textContent = '⚠️ Configure um provedor de IA em Config (no app principal).');
    b.disabled = true;
    try { await addStory(s, (m) => (st.textContent = m)); st.textContent = `✅ Missões criadas em "${s.name}"!`; renderScnUI(); setView(s.id, 0); }
    catch (e) { st.textContent = '⚠️ ' + e.message; b.disabled = false; }
  }));
  document.querySelectorAll('#scn-list [data-del]').forEach((b) => (b.onclick = () => {
    const s = loadScenarios().find((x) => x.id === b.dataset.del); if (!s || !confirm(`Excluir o cenário "${s.name}"? O progresso dele será perdido.`)) return;
    saveScenarios(loadScenarios().filter((x) => x.id !== s.id)); const was = theme === s.id; unregisterScenario(s.id);
    if (R && R.task.world === s.id) { R = null; renderBanner(); }
    applyThemeWords(themeId); renderScnUI(); if (was) setView('office', 0); else renderAll();
  }));
}
function initScnUI() {
  renderScnUI();
  $('#scn-go').onclick = async () => {
    const topic = $('#scn-in').value.trim().slice(0, 60), st = $('#scn-st');
    if (!topic) return (st.textContent = 'Digite um tema, por exemplo: aeroporto, hospital, castelo de gelo.');
    if (!LLM.ready) return (st.textContent = '⚠️ Configure um provedor de IA em Config (no app principal) para criar cenários.');
    if (loadScenarios().length >= 6) return (st.textContent = '⚠️ Limite de 6 cenários. Exclua algum para criar outro.');
    $('#scn-go').disabled = true;
    try {
      const sc = await requestScenario(topic, (m) => (st.textContent = m));
      // as missões principais vêm num segundo pedido; se falhar, o cenário fica salvo e dá para tentar de novo
      let problem = '';
      try { sc.story = await requestStory(sc, (m) => (st.textContent = m)); } catch (e) { problem = ` Faltaram as missões (${e.message}). Use o botão “Criar missões”.`; }
      registerScenario(sc); saveScenarios(loadScenarios().concat([sc])); applyThemeWords(themeId);
      st.textContent = `✅ Cenário "${sc.name}" criado!${problem}`; $('#scn-in').value = ''; renderScnUI(); setView(sc.id, 0);
      toast(`✨ <b>${sc.emoji} ${sc.name}</b><br>Cenário novo com 2 fases e 15 tarefas por nível.`, 'ok');
    } catch (e) { st.textContent = '⚠️ ' + e.message; }
    $('#scn-go').disabled = false;
  };
  $('#scn-in').onkeydown = (e) => { if (e.key === 'Enter') $('#scn-go').click(); };
}
