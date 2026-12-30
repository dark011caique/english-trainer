'use strict';
/* Gerador de tarefas: completa 15 tarefas por nível em cada tema (escritório / reino).
   Determinístico (mesmas tarefas a cada carga) e valida alcance dos itens por BFS. */

const BUILT = {}; Object.keys(WORLD_DEFS).forEach((k) => (BUILT[k] = buildWorld(k)));
const FLAVOR = { office: 'office', rpg: 'rpg' }; // tema -> estilo de conteúdo (trabalho ou fantasia)
const SCENES = [['A1', 'A2', 'B1'], ['B2', 'C1']];
const sceneOfLv = (lv) => (LV.indexOf(lv) >= 3 ? 1 : 0);
const mapKey = (theme, lv) => theme + (sceneOfLv(lv) ? '2' : '');
const mapOf = (t) => mapKey(t.world, t.lv);

function rngFor(seed) { let s = 2166136261; for (const c of seed) { s ^= c.charCodeAt(0); s = Math.imul(s, 16777619); } s >>>= 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const pickN = (arr, n, r) => { const a = arr.slice(); const out = []; while (a.length && out.length < n) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
const plural = (w) => (/(s|x|z|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's');
const art = (w) => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;
const joinEn = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const joinPt = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);

/* ---------- geometria dos mapas ---------- */
const NB = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const handCoords = {}; // coordenadas já usadas por tarefas escritas à mão (para não colocar inimigos em cima)
ALL_TASKS.forEach((t) => {
  const k = mapOf(t); const s = (handCoords[k] = handCoords[k] || new Set());
  (t.items || []).concat(t.spots || []).forEach((i) => s.add(i.x + ',' + i.y)); if (t.enemy) s.add(t.enemy.x + ',' + t.enemy.y);
});
const FIXED_ENEMIES = {}; // inimigos escritos à mão por mapa
ALL_TASKS.filter((t) => t.type === 'battle').forEach((t) => (FIXED_ENEMIES[mapOf(t)] = (FIXED_ENEMIES[mapOf(t)] || []).concat([[t.enemy.x, t.enemy.y]])));
const MI = {};
function info(key) {
  if (MI[key]) return MI[key];
  const wb = BUILT[key], npc = new Set(Object.values(NPCS).filter((n) => n.w === key).map((n) => n.x + ',' + n.y));
  const enemy = new Set((FIXED_ENEMIES[key] || []).map(([x, y]) => x + ',' + y));
  return (MI[key] = { wb, npc, enemy, doors: new Set(wb.def.doors.map(([x, y]) => x + ',' + y)), enemyList: [] });
}
const walk = (wb, x, y) => x >= 0 && y >= 0 && x < W && y < H && !wb.solid[y][x];
function reach(key, extra) {
  const m = info(key), seen = new Set(), [sx, sy] = m.wb.spawn, q = [[sx, sy]]; seen.add(sx + ',' + sy);
  const blk = (x, y) => m.npc.has(x + ',' + y) || m.enemy.has(x + ',' + y) || (extra && extra.has(x + ',' + y));
  while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of NB) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (seen.has(k) || !walk(m.wb, nx, ny) || blk(nx, ny)) continue; seen.add(k); q.push([nx, ny]); } }
  return seen;
}
/** Tiles livres e alcançáveis (opcionalmente de uma zona), sem NPC/inimigo. */
function freeTiles(key, zone) {
  const m = info(key), r = reach(key);
  return [...r].map((s) => s.split(',').map(Number)).filter(([x, y]) => (!zone || m.wb.zoneOf[y][x] === zone));
}
function placeEnemy(key, rnd) {
  const m = info(key), base = reach(key);
  const hand = handCoords[key] || new Set();
  const cands = pickN([...base].map((s) => s.split(',').map(Number)), 400, rnd);
  for (const [x, y] of cands) {
    const k = x + ',' + y; if (hand.has(k) || m.doors.has(k)) continue;
    if (NB.some(([dx, dy]) => m.doors.has((x + dx) + ',' + (y + dy)))) continue;
    if (NB.filter(([dx, dy]) => walk(m.wb, x + dx, y + dy)).length < 3) continue;
    const far = (list) => list.every(([ex, ey]) => Math.hypot(ex - x, ey - y) >= 4);
    if (!far([...m.npc].map((s) => s.split(',').map(Number))) || !far([...m.enemy].map((s) => s.split(',').map(Number)))) continue;
    if (Math.hypot(x - m.wb.spawn[0], y - m.wb.spawn[1]) < 3) continue;
    const after = reach(key, new Set([k]));
    if (after.size !== base.size - 1) continue; // não pode isolar nenhuma área
    m.enemy.add(k); return [x, y];
  }
  return null;
}

/* ---------- conteúdo ---------- */
const POOLS = {
  foodO: [['coffee', '☕', 'café', 1], ['tea', '🍵', 'chá', 1], ['milk', '🥛', 'leite', 1], ['juice', '🧃', 'suco', 1], ['apple', '🍎', 'maçã'], ['banana', '🍌', 'banana'], ['sandwich', '🥪', 'sanduíche'], ['cake', '🍰', 'bolo'], ['cookie', '🍪', 'biscoito'], ['pizza', '🍕', 'pizza'], ['salad', '🥗', 'salada'], ['donut', '🍩', 'rosquinha']],
  supplyO: [['pen', '🖊️', 'caneta'], ['notebook', '📓', 'caderno'], ['scissors', '✂️', 'tesoura', 0, 1], ['ruler', '📏', 'régua'], ['paper clip', '📎', 'clipe'], ['calculator', '🧮', 'calculadora'], ['folder', '📁', 'pasta'], ['envelope', '✉️', 'envelope'], ['pencil', '✏️', 'lápis'], ['lamp', '💡', 'lâmpada'], ['red book', '📕', 'livro vermelho'], ['green book', '📗', 'livro verde'], ['blue book', '📘', 'livro azul']],
  techO: [['laptop', '💻', 'notebook'], ['mouse', '🖱️', 'mouse'], ['keyboard', '⌨️', 'teclado'], ['charger', '🔌', 'carregador'], ['headphones', '🎧', 'fones', 0, 1], ['phone', '📱', 'celular'], ['camera', '📷', 'câmera'], ['battery', '🔋', 'bateria'], ['USB drive', '💾', 'pen drive'], ['monitor', '🖥️', 'monitor']],
  foodR: [['apple', '🍎', 'maçã'], ['bread', '🍞', 'pão', 1], ['cheese', '🧀', 'queijo', 1], ['fish', '🐟', 'peixe'], ['carrot', '🥕', 'cenoura'], ['meat', '🍖', 'carne', 1], ['egg', '🥚', 'ovo'], ['corn', '🌽', 'milho', 1], ['grapes', '🍇', 'uvas', 0, 1], ['pear', '🍐', 'pera'], ['honey', '🍯', 'mel', 1], ['milk', '🥛', 'leite', 1]],
  gearR: [['sword', '🗡️', 'espada'], ['shield', '🛡️', 'escudo'], ['bow', '🏹', 'arco'], ['axe', '🪓', 'machado'], ['hammer', '🔨', 'martelo'], ['trident', '🔱', 'tridente'], ['helmet', '⛑️', 'capacete'], ['boots', '🥾', 'botas', 0, 1], ['ring', '💍', 'anel'], ['crown', '👑', 'coroa']],
  lootR: [['potion', '🧪', 'poção'], ['scroll', '📜', 'pergaminho'], ['map', '🗺️', 'mapa'], ['gem', '💎', 'gema'], ['key', '🔑', 'chave'], ['book', '📖', 'livro'], ['candle', '🕯️', 'vela'], ['crystal ball', '🔮', 'bola de cristal'], ['coin', '💰', 'moeda'], ['bag', '👝', 'bolsa']],
};
const ZONE_POOL = {
  office: { kitchen: 'foodO', open: 'supplyO', it: 'techO' }, office2: { cafeteria: 'foodO', exec: 'supplyO', datacenter: 'techO' },
  rpg: { market: 'foodR', blacksmith: 'gearR', inn: 'lootR' }, rpg2: { courtyard: 'foodR', armory: 'gearR', library: 'lootR' },
};
const LOOT = {
  office: [['keys', '🔑', 'chaves', 0, 1], ['phone', '📱', 'celular'], ['glasses', '👓', 'óculos', 0, 1], ['watch', '⌚', 'relógio'], ['umbrella', '☂️', 'guarda-chuva'], ['badge', '📇', 'crachá'], ['laptop', '💻', 'notebook'], ['USB drive', '💾', 'pen drive'], ['report', '📄', 'relatório'], ['charger', '🔌', 'carregador'], ['notebook', '📓', 'caderno'], ['contract', '📑', 'contrato'], ['camera', '📷', 'câmera'], ['wallet', '👛', 'carteira']],
  rpg: [['key', '🔑', 'chave'], ['coin', '💰', 'moeda'], ['ring', '💍', 'anel'], ['letter', '✉️', 'carta'], ['map', '🗺️', 'mapa'], ['gem', '💎', 'gema'], ['crown', '👑', 'coroa'], ['potion', '🧪', 'poção'], ['scroll', '📜', 'pergaminho'], ['book', '📖', 'livro'], ['boot', '🥾', 'bota'], ['candle', '🕯️', 'vela'], ['shield', '🛡️', 'escudo'], ['dagger', '🗡️', 'adaga']],
};
const PROP_EN = { desk: 'desk', table: 'table', counter: 'counter', coffee: 'coffee machine', fridge: 'fridge', server: 'server', sofa: 'sofa', printer: 'printer', plant: 'plant', board: 'whiteboard', stall: 'market stall', fountain: 'fountain', house: 'house', inn: 'inn', smithy: 'forge', castle: 'castle', rock: 'rock', tree: 'tree', bush: 'bush', bookshelf: 'bookshelf', throne: 'throne', pillar: 'pillar' };
const zsay = (en) => 'the ' + en.toLowerCase();
const ENEMIES = {
  office: { A1: [['Bug', '🐛', 'bug'], ['Virus', '🦠', 'virus']], A2: [['Spam bot', '🤖', 'spam bot'], ['Popup', '⚠️', 'popup']], B1: [['Phishing email', '📧', 'phishing email'], ['Glitch', '👾', 'glitch']], B2: [['Hacker', '🕵️', 'hacker'], ['Outage', '🔥', 'outage']], C1: [['Ransomware', '💀', 'ransomware'], ['Rogue AI', '🧠', 'rogue AI']] },
  rpg: { A1: [['Slime', '🟢', 'slime'], ['Rat', '🐀', 'rat'], ['Snake', '🐍', 'snake']], A2: [['Goblin', '👺', 'goblin'], ['Bat', '🦇', 'bat'], ['Spider', '🕷️', 'spider']], B1: [['Troll', '👹', 'troll'], ['Wolf', '🐺', 'wolf'], ['Skeleton', '💀', 'skeleton']], B2: [['Bandit', '🕵️', 'bandit'], ['Zombie', '🧟', 'zombie'], ['Witch', '🧙', 'witch']], C1: [['Dragon', '🐉', 'dragon'], ['Ogre', '👹', 'ogre'], ['Demon', '😈', 'demon']] },
};

/* ---------- geradores por tipo ---------- */
function itemText(sel, lv, r) {
  // sel: [{it:[en,em,pt,u,pl], n}]
  const en = sel.map((s) => (s.n > 1 ? `${s.n === 2 ? 'two' : 'three'} ${plural(s.it[0])}` : s.it[3] ? `some ${s.it[0]}` : s.it[4] ? s.it[0] : art(s.it[0])));
  const pt = sel.map((s) => (s.n > 1 ? `${s.n} × ${s.it[2]}` : s.it[2]));
  const L = joinEn(en);
  const A1 = [`Get ${L}.`, `Bring me ${L}.`, `Take ${L}.`], A2 = [`Get ${L}, please.`, `I need ${L} for the meeting.`], B1 = [`Could you bring me ${L}? I need them for the meeting.`, `I would like you to pick up ${L}, please.`],
    B2 = [`Would you mind fetching ${L}? I'd appreciate it if you could be quick.`, `If you have a moment, could you collect ${L} for me?`],
    C1 = [`Should you happen to pass by, I'd be grateful if you could fetch ${L}; I'm rather pressed for time.`, `Were it not too much trouble, would you be so kind as to collect ${L}?`];
  A1.push(`I want ${L}.`, `Please find ${L}.`);
  A2.push(`Can you get ${L} for me?`, `We forgot ${L}. Go and get it, please.`, `Please pick up ${L} before lunch.`);
  B1.push(`We have run out of a few things, so could you get ${L}?`, `Before you leave, please make sure you collect ${L}.`);
  B2.push(`I was wondering whether you could track down ${L} for me.`, `It would be a great help if you picked up ${L}.`);
  C1.push(`I hate to impose, but would you mind tracking down ${L} at your earliest convenience?`);
  const set = { A1, A2, B1, B2, C1 }[lv];
  return { en: set[Math.floor(r() * set.length)], pt: `Traga: ${joinPt(pt)}.` };
}
/** Varia o título conforme a posição da tarefa e o nível, para os quadros não parecerem iguais. */
const vary = (list, lv, k) => list[(LV.indexOf(lv) * 3 + k) % list.length];
const FETCH_TITLES = ['Encomenda', 'Lista de pedidos', 'Entrega urgente', 'Favor rápido', 'Preparativos', 'Está faltando', 'Reposição'];
const GOTO_TITLES = ['Percurso', 'Ronda', 'Visita guiada', 'Mensageiro', 'Inspeção', 'Caminho certo', 'Passeio'];
const SEARCH_TITLES = ['Achados e perdidos', 'Onde foi parar?', 'Caça ao objeto', 'Gaveta vazia', 'Investigação', 'Esquecidos', 'Pistas'];

function genFetch(theme, lv, k) {
  const key = mapKey(theme, lv), r = rngFor(`f|${key}|${lv}|${k}`), zp = ZONE_POOL[key];
  const zones = Object.keys(zp), z = zones[Math.floor(r() * zones.length)], pool = POOLS[zp[z]];
  let free = pickN(freeTiles(key, z), 40, r); if (free.length < 10) free = pickN(freeTiles(key), 40, r); if (free.length < 8) return null;
  const nTypes = { A1: 1 + (k % 2), A2: 2 + (k % 2), B1: 3, B2: 3, C1: 3 + (k % 2) }[lv];
  const chosen = pickN(pool, nTypes + 3, r), wants = chosen.slice(0, nTypes);
  const sel = wants.map((it) => ({ it, n: !it[3] && !it[4] && lv !== 'A1' && r() < .4 ? 2 : 1 }));
  const items = []; let i = 0; const want = {};
  sel.forEach((s) => { want[s.it[0]] = s.n; for (let n = 0; n < s.n; n++) { const [x, y] = free[i++]; items.push({ en: s.it[0], em: s.it[1], x, y }); } });
  chosen.slice(nTypes).forEach((it) => { const [x, y] = free[i++]; items.push({ en: it[0], em: it[1], x, y }); });
  const tx = itemText(sel, lv, r), zn = WORLD_DEFS[key].zones.find((q) => q.id === z).en;
  return { id: `g_${key}_${lv}_f${k}`, world: theme, lv, type: 'fetch', title: `${vary(FETCH_TITLES, lv, k)} (${zn})`, en: tx.en, pt: tx.pt, want, items };
}
function genGoto(theme, lv, k) {
  const key = mapKey(theme, lv), r = rngFor(`g|${key}|${lv}|${k}`), zs = WORLD_DEFS[key].zones.filter((z) => z.label !== false);
  const n = lv === 'A1' ? 2 : 3, order = pickN(zs, n, r), say = order.map((z) => zsay(z.en));
  const [a, b, c] = say;
  const T3 = {
    A1: [`Go to ${a}. Then go to ${b}.`, `Walk to ${a}. Now walk to ${b}.`, `Please go to ${a} and then to ${b}.`],
    A2: [`First go to ${a}, then go to ${b}, and finally go to ${c}.`, `Go to ${a} before you go to ${b}. Finish in ${c}.`, `Can you check ${a}, ${b} and then ${c}, please?`],
    B1: [`After you visit ${a}, go to ${b}, and then finish in ${c}.`, `If you have time, pass by ${a}, continue to ${b} and end up in ${c}.`, `You should start in ${a}, carry on to ${b} and finally drop by ${c}.`],
    B2: [`Having checked ${a}, head to ${b} and then report to ${c}.`, `Once ${a} has been checked, make your way to ${b}; ${c} comes last.`, `Before reporting to ${c}, you are supposed to stop by ${a} and then ${b}.`],
    C1: [`Once you have been to ${a}, proceed to ${b}, whereupon you should make your way to ${c}.`, `Only after calling at ${a} should you move on to ${b}, leaving ${c} until last.`, `Were you to begin at ${a}, you could then work your way through ${b} to ${c}.`],
  };

  return { id: `g_${key}_${lv}_g${k}`, world: theme, lv, type: 'goto', title: vary(GOTO_TITLES, lv, k), en: vary(T3[lv], lv, k), pt: 'Vá aos lugares na ordem: ' + order.map((z) => z.en).join(' → ') + '.', steps: order.map((z, i) => ({ zone: z.id, say: say[i] })) };
}
function genSearch(theme, lv, k) {
  const key = mapKey(theme, lv), r = rngFor(`s|${key}|${lv}|${k}`), m = info(key), wb = m.wb, free = new Set(freeTiles(key).map((p) => p.join(',')));
  const loot = pickN(LOOT[theme], 6, r), wants = loot.slice(0, 3), decoys = loot.slice(3);
  const zones = WORLD_DEFS[key].zones.filter((z) => z.label !== false);
  // pares (zona, tipo de prop) únicos para pistas com preposição
  const cnt = {}; wb.props.forEach((p) => { const z = wb.zoneOf[p.y]?.[p.x]; if (z && PROP_EN[p.t]) cnt[z + '|' + p.t] = (cnt[z + '|' + p.t] || 0) + 1; });
  const pairs = wb.props.filter((p) => { const z = wb.zoneOf[p.y]?.[p.x]; return z && PROP_EN[p.t] && cnt[z + '|' + p.t] === 1; });
  const adj = (p) => { const out = []; for (let y = p.y - 1; y <= p.y + p.h; y++) for (let x = p.x - 1; x <= p.x + p.w; x++) { const inside = x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h; const orth = (x >= p.x && x < p.x + p.w) || (y >= p.y && y < p.y + p.h); if (!inside && orth && free.has(x + ',' + y) && wb.zoneOf[y][x] === wb.zoneOf[p.y][p.x]) out.push([x, y]); } return out; };
  const used = new Set(), spots = [], clues = [];
  const anyFree = pickN([...free].map((s) => s.split(',').map(Number)), 80, r);
  if (lv === 'A1' || lv === 'A2' || pairs.length < 3) {
    const zs = pickN(zones, lv === 'A1' ? 1 : 3, r);
    wants.forEach((it, i) => { const z = zs[i % zs.length], t = pickN(freeTiles(key, z.id), 30, r).find(([x, y]) => !used.has(x + ',' + y)); if (!t) return; used.add(t.join(',')); spots.push({ en: it[0], em: it[1], x: t[0], y: t[1] }); clues.push({ it, z }); });
  } else {
    pickN(pairs, 12, r).forEach((p) => { if (clues.length >= 3) return; const a = adj(p).find(([x, y]) => !used.has(x + ',' + y)); if (!a) return; const it = wants[clues.length]; used.add(a.join(',')); spots.push({ en: it[0], em: it[1], x: a[0], y: a[1] }); clues.push({ it, p, z: zones.find((q) => q.id === wb.zoneOf[p.y][p.x]) }); });
  }
  if (spots.length < 3) return null;
  decoys.forEach((it) => { const t = anyFree.find(([x, y]) => !used.has(x + ',' + y)); if (t) { used.add(t.join(',')); spots.push({ en: it[0], em: it[1], x: t[0], y: t[1] }); } });
  const names = wants.map((w) => w[0]), nm = (it) => 'the ' + it[0], be = (it, past) => (it[4] ? (past ? 'were' : 'are') : (past ? 'was' : 'is'));
  let en, pt, show = false;
  if (lv === 'A1') { en = `Find ${joinEn(wants.map((w) => (w[3] || w[4] ? 'your ' + w[0] : 'your ' + w[0])))} in ${zsay(clues[0].z.en)}.`; pt = `Encontre ${joinPt(wants.map((w) => w[2]))} em ${clues[0].z.en}.`; show = true; }
  else if (lv === 'A2') { en = `Look in ${joinEn(clues.map((c) => zsay(c.z.en)))}. Find ${joinEn(wants.map(nm))}.`; pt = `Procure em ${joinPt([...new Set(clues.map((c) => c.z.en))])}. Encontre ${joinPt(wants.map((w) => w[2]))}.`; }
  else {
    const C = clues.map((c) => c.p ? { s: PROP_EN[c.p.t], z: c.z.en, it: c.it } : { s: null, z: c.z.en, it: c.it });
    if (lv === 'B1') en = C.map((c) => `${cap(nm(c.it))} ${be(c.it)} ${c.s ? 'next to the ' + c.s + ' in ' : 'in '}${zsay(c.z)}.`).join(' ');
    else if (lv === 'B2') en = C.map((c) => `${cap(nm(c.it))} ${be(c.it, 1)} left ${c.s ? 'next to the ' + c.s + ', in ' : 'in '}${zsay(c.z)}.`).join(' ');
    else en = C.map((c, i) => `${['Should you check', 'If you were to look', 'Were you to search'][i % 3]} ${c.s ? 'beside the ' + c.s + ' in ' : 'in '}${zsay(c.z)}, you might well find ${nm(c.it)}.`).join(' ');
    pt = 'Procure: ' + C.map((c) => `${c.it[2]} (${c.s ? 'perto de ' + c.s + ', ' : ''}${c.z})`).join('; ') + '.';
  }
  return { id: `g_${key}_${lv}_s${k}`, world: theme, lv, type: 'search', title: vary(SEARCH_TITLES, lv, k), en, pt, showSpots: show, want: names, spots };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
function genBattle(theme, lv, k, existingN) {
  const key = mapKey(theme, lv), r = rngFor(`b|${key}|${lv}|${k}`), list = ENEMIES[theme][lv], e = list[(existingN + k) % list.length];
  const pos = placeEnemy(key, r); if (!pos) return null;
  const hp = 3 + (LV.indexOf(lv) >= 2 ? 1 : 0) + (lv === 'C1' ? 1 : 0);
  return { id: `g_${key}_${lv}_b${k}`, world: theme, lv, type: 'battle', title: `${e[0]} à vista`, en: FLAVOR[theme] === 'office' ? `A ${e[2]} is attacking the system. Stop it!` : `A ${e[2]} blocks your way. Defeat it!`, pt: `Derrote o inimigo: ${e[0]}.`, enemy: { em: e[1], name: e[0], en: e[2], x: pos[0], y: pos[1], hp } };
}

/* ---------- tarefas de vocabulário do tema (dependem do tema escolhido) ---------- */
function genWords(themeId, th) {
  for (let i = ALL_TASKS.length - 1; i >= 0; i--) if (ALL_TASKS[i].sub === 'words') ALL_TASKS.splice(i, 1);
  if (!th || !th.words) return;
  const clean = (w) => w[1] && w[1].length <= 16 && !w[0].includes(' ');
  const seen = new Set(), all = th.words.filter((w) => clean(w) && !seen.has(w[0]) && seen.add(w[0])).map(([en, pt, lv]) => ({ en, pt, lv: lv || 'A1' }));
  Object.keys(WORLD_DEFS).filter((k) => !k.endsWith('2')).forEach((theme) => LV.forEach((lv, li) => {
    const rank = (w) => Math.abs(LV.indexOf(w.lv) - li) + (LV.indexOf(w.lv) > li ? .5 : 0);
    const ranked = all.slice().sort((a, b) => rank(a) - rank(b));
    const usedW = new Set();
    for (let k = 0; k < 3; k++) {
      const key = mapKey(theme, lv), r = rngFor(`w|${themeId}|${key}|${lv}|${k}`), band = (() => { const u = ranked.filter((w) => !usedW.has(w.en)); return u.length >= 6 ? u.slice(0, 16) : ranked.slice(0, 12); })();
      const picks = pickN(band, 8, r); if (picks.length < 6) return; picks.forEach((p) => usedW.add(p.en));
      const nW = li === 0 ? 2 : li < 3 ? 3 : 4, wants = picks.slice(0, nW), decoys = picks.slice(nW, nW + 4);
      const free = pickN(freeTiles(key), 60, r), pts = [];
      for (const [x, y] of free) { if (pts.every(([a, b]) => Math.abs(a - x) >= 3 || Math.abs(b - y) >= 2)) pts.push([x, y]); if (pts.length >= wants.length + decoys.length) break; }
      if (pts.length < wants.length + decoys.length) continue;
      const items = wants.concat(decoys).map((w, i) => ({ en: w.en, em: '', tag: w.pt, x: pts[i][0], y: pts[i][1] }));
      const want = Object.fromEntries(wants.map((w) => [w.en, 1]));
      ALL_TASKS.push({ id: `w_${themeId}_${key}_${lv}_${k}`, world: theme, lv, type: 'fetch', sub: 'words', title: `${th.emoji || '📚'} ${th.name}: vocabulário ${k + 1}`, en: `Collect the tags that mean: ${joinEn(wants.map((w) => w.en))}.`, pt: `Pegue as etiquetas com o significado: ${joinPt(wants.map((w) => w.pt))}.`, want, items });
    }
  }));
  sortTasks();
}
function sortTasks() {
  const order = { talk: 0, fetch: 1, goto: 2, search: 3, battle: 4 };
  ALL_TASKS.sort((a, b) => LV.indexOf(a.lv) - LV.indexOf(b.lv) || order[a.type] - order[b.type] || (a.sub === 'words') - (b.sub === 'words') || a.id.localeCompare(b.id));
}

/* ---------- preenche até 15 por nível e tema (sem contar as de vocabulário, que são 3 extras por nível) ---------- */
function fillThemes(themes) {
  const QUOTA = { battle: 3, goto: 2, search: 3, fetch: 3 };
  themes.forEach((theme) => LV.forEach((lv) => {
    const have = (ty) => ALL_TASKS.filter((t) => t.world === theme && t.lv === lv && t.type === ty && t.sub !== 'words').length;
    const total = () => ALL_TASKS.filter((t) => t.world === theme && t.lv === lv && t.sub !== 'words').length;
    const counters = { battle: have('battle'), goto: have('goto'), search: have('search'), fetch: have('fetch') };
    let guard = 0;
    while (total() < 12 && guard++ < 40) { // 12 + 3 de vocabulário = 15
      let ty = Object.keys(QUOTA).map((t) => [t, QUOTA[t] - counters[t]]).sort((a, b) => b[1] - a[1])[0];
      ty = ty[1] > 0 ? ty[0] : 'fetch';
      const k = counters[ty]++, g = { battle: () => genBattle(theme, lv, k, have('battle')), goto: () => genGoto(theme, lv, k), search: () => genSearch(theme, lv, k), fetch: () => genFetch(theme, lv, k) }[ty]();
      if (g) { ALL_TASKS.push(g); const hs = (handCoords[mapOf(g)] = handCoords[mapOf(g)] || new Set()); (g.items || []).concat(g.spots || []).forEach((i) => hs.add(i.x + ',' + i.y)); }
    }
  }));
  sortTasks();
}
fillThemes(['office', 'rpg']);
const fillTheme = (t) => fillThemes([t]);

/* ---------- escritório: perguntas de batalha ---------- */
const OB = (q, a, b, c, why) => [q, a, b, c, why];
BATTLE.officeA1 = { atk: [OB('Complete: I ___ a new engineer.', 'am', 'is', 'are', 'Com "I" usamos "am".'), OB('Translate: computador', 'computer', 'keyboard', 'screen', '"Computador" = computer.'), OB('Complete: She ___ a laptop.', 'has', 'have', 'are', 'Com she/he/it usamos "has".'), OB('Choose: "Eu tenho um erro."', 'I have an error.', 'I has an error.', 'I am an error.', 'Com "I" usamos "have".')], def: [OB('The enemy says: "Hello! What is your name?"', 'My name is Alex.', 'I am name Alex.', 'You name Alex.', 'Use "My name is…".'), OB('The enemy says: "Where do you work?"', 'I work here.', 'I works here.', 'I am work here.', 'Com "I" o verbo não leva -s.'), OB('The enemy says: "Do you like bugs?"', 'No, I do not.', 'No, I am not.', 'No, I not.', 'Resposta curta com "do": "No, I do not."')] };
BATTLE.officeA2 = { atk: [OB('Complete: Yesterday I ___ the bug.', 'fixed', 'fix', 'fixing', 'Passado simples regular: fixed.'), OB('Complete: This laptop is ___ than that one.', 'faster', 'more fast', 'fastest', 'Adjetivo curto + -er.'), OB('Complete: I am ___ to restart the server.', 'going', 'will', 'go', '"Be going to" para planos.'), OB('Complete: How ___ files do you have?', 'many', 'much', 'few', 'Contável → how many.')], def: [OB('The enemy says: "Give me your password!"', 'I am sorry, but I can\'t.', 'I no can give.', 'I can not to give.', '"Can\'t" + verbo base.'), OB('The enemy says: "Why are you here?"', 'I came to fix the system.', 'I come to fix yesterday.', 'Because I fixing.', 'Passado simples: came.'), OB('The enemy says: "What are you going to do?"', 'I am going to shut you down.', 'I go to shut down tomorrow.', 'I will shutting you.', '"Am going to" + verbo base.')] };
BATTLE.officeB1 = { atk: [OB('Complete: I ___ never seen this error before.', 'have', 'am', 'did', 'Experiência → present perfect.'), OB('Complete: If we ___ the patch, the bug will disappear.', 'install', 'will install', 'installed', '1ª condicional: if + presente.'), OB('Complete: The server ___ by the intruder last night.', 'was attacked', 'attacked', 'has attack', 'Passiva no passado.'), OB('Complete: She asked me ___ the logs.', 'to check', 'check', 'checking', '"Ask someone to + verbo".')], def: [OB('The enemy says: "Have you ever stopped an attack?"', 'No, I haven\'t, but I\'m ready.', 'No, I didn\'t ever.', 'No, I never have stopped.', 'Resposta curta: "No, I haven\'t."'), OB('The enemy says: "If you leave, I will delete everything."', 'I won\'t leave, even if you threaten me.', 'I not leave.', 'I don\'t leave even you threaten.', '"Won\'t" + even if.'), OB('The enemy says: "Why should I stop?"', 'Because you have caused enough damage.', 'Because you cause enough damaged.', 'Because you are caused damage.', 'Present perfect: have caused.')] };
BATTLE.officeB2 = { atk: [OB('Complete: Had we backed up the data, we ___ it.', 'would have saved', 'would save', 'had saved', '3ª condicional.'), OB('Complete: The firewall ___ before the attack began.', 'had been installed', 'was installing', 'has installed', 'Passiva no past perfect.'), OB('Complete: I wish we ___ a better antivirus.', 'had', 'have', 'would have', '"Wish" + passado simples.'), OB('Complete: He suggested ___ the system.', 'rebooting', 'to reboot', 'reboot', '"Suggest" + gerúndio.')], def: [OB('The enemy says: "Surrender, or lose everything."', 'If I were you, I would think twice before threatening us.', 'If I was you, I will think twice.', 'I think twice, if I am you.', '2ª condicional: if + were, would.'), OB('The enemy says: "Who sent you?"', 'I\'m not at liberty to say, but it wasn\'t the CEO.', 'I am not liberty to say.', 'I can\'t to say who.', '"Not at liberty to say."'), OB('The enemy says: "Your team is already locked out."', 'Even if they were, we would still fight on.', 'Even they are, we will fight.', 'Even if they are, we would to fight.', '"Even if" + passado → would.')] };
BATTLE.officeC1 = { atk: [OB('Complete: Not only ___ the malware spread, but it also hides.', 'does', 'is', 'has', 'Inversão após "Not only".'), OB('Complete: Seldom ___ such a sophisticated attack.', 'have I seen', 'I have seen', 'did I saw', 'Inversão após advérbio negativo.'), OB('Complete: The system, ___ logs were erased, is offline.', 'whose', 'which', 'who', '"Whose" indica posse.'), OB('Complete: Should the backup ___, restore the archive.', 'fail', 'fails', 'failed', 'Should + sujeito + verbo base.')], def: [OB('The enemy says: "No one has ever stopped me."', 'So I have heard, though I intend to be the first.', 'I hear so, but I intending be first.', 'So I heard but I will be first.', 'Present perfect + "intend to".'), OB('The enemy says: "What do you want from me?"', 'I came in the hope that we might reach an understanding.', 'I came for hope we reach understanding.', 'I come with hope to understand.', '"In the hope that" + oração.'), OB('The enemy says: "Why should I spare your network?"', 'Because attacking us would gain you nothing, whereas sparing us could prove worthwhile.', 'Because to attack us gain nothing, spare us worth.', 'Because attacking gains nothing, while spare could worthy.', 'Gerúndio como sujeito + "whereas".')] };
