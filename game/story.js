'use strict';
/* Variedade da Aventura:
   1) batalhas usam também as perguntas das lições do mesmo nível e evitam repetir as já vistas;
   2) cenários criados pela IA ganham personagens, missões de conversa, perguntas de batalha e objetos do tema.
   Nada vindo da IA é executado: tudo passa por limpeza de texto e listas fechadas. */

/* ---------- 1. banco de batalha maior ---------- */
const BASE_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const lessonQuestions = (lv) => (typeof LESSONS === 'undefined' ? [] : LESSONS.filter((l) => l.level === lv))
  .flatMap((l) => (l.ex || []).filter((e) => e.t === 'mc' && e.options?.length >= 3).map((e) => {
    const right = e.options[e.answer], wrong = e.options.filter((_, i) => i !== e.answer);
    return [e.q, right, wrong[0], wrong[1], e.why || `A resposta certa é "${right}" (lição: ${l.title}).`];
  }));

/** Perguntas de uma batalha: banco do tema + lições do nível. */
function battleBank(world, lv, kind) {
  const own = BATTLE[world + lv]?.[kind] || BATTLE[(FLAVOR[world] === 'office' ? 'office' : '') + lv][kind];
  return own.concat(lessonQuestions(lv));
}
/** Sorteia uma pergunta que ainda não saiu; a memória vale entre batalhas. */
function drawQuestion(bank) {
  P.seen = P.seen || [];
  let fresh = bank.filter((q) => !P.seen.includes(q[0]));
  if (!fresh.length) { const all = new Set(bank.map((q) => q[0])); P.seen = P.seen.filter((s) => !all.has(s)); fresh = bank; }
  const chosen = fresh[Math.floor(Math.random() * fresh.length)];
  P.seen = P.seen.concat(chosen[0]).slice(-300); saveP();
  return chosen;
}

/* ---------- 2. história dos cenários da IA ---------- */
const txt = (v, max = 200) => String(v ?? '').replace(/[<>"]/g, (c) => (c === '"' ? '”' : ' ')).replace(/\s+/g, ' ').trim().slice(0, max);
const txtList = (a, n, max) => (Array.isArray(a) ? a : []).slice(0, n).map((v) => txt(v, max)).filter(Boolean);
/** Emojis novos demais não aparecem no Windows 10. */
const safeEmoji = (e, fallback) => { const s = String(e ?? '').trim(), c = s.codePointAt(0) || 0; return s && s.length <= 8 && c > 0x2000 && !(c >= 0x1fa70 && c <= 0x1faff) ? s : fallback; };

const PHASE_LEVELS = [['A1', 'A2', 'B1'], ['B2', 'C1']];
function sanitizeStory(raw, phase) {
  const levels = PHASE_LEVELS[phase];
  const npcs = (Array.isArray(raw?.npcs) ? raw.npcs : []).slice(0, 4).map((n) => ({ name: txt(n.name, 24), em: safeEmoji(n.emoji, '🧑') })).filter((n) => n.name);
  if (!npcs.length) throw new Error('A história veio sem personagens.');
  const quests = (Array.isArray(raw.quests) ? raw.quests : []).map((q) => {
    const script = (Array.isArray(q.script) ? q.script : []).slice(0, 5).map((s) => {
      const options = (Array.isArray(s.options) ? s.options : []).slice(0, 3).map((o) => (o.ok ? { t: txt(o.t, 160), ok: 1 } : { t: txt(o.t, 160), why: txt(o.why, 240) || 'Essa frase não está correta aqui.' })).filter((o) => o.t);
      return { npc: txt(s.npc, 220), options };
    }).filter((s) => s.npc && s.options.length === 3 && s.options.filter((o) => o.ok).length === 1);
    const goals = txtList(q.goals, 3, 120), goalsPt = txtList(q.goalsPt, 3, 120);
    return { lv: q.lv, npc: Math.min(npcs.length - 1, Math.max(0, Math.round(+q.npc) || 0)), title: txt(q.title, 50), role: txt(q.role), scene: txt(q.scene, 300), goals, goalsPt: goalsPt.length === goals.length ? goalsPt : goals, hints: txtList(q.hints, 3, 80), script };
  }).filter((q) => levels.includes(q.lv) && q.title && q.role && q.goals.length >= 2 && q.script.length >= 2).slice(0, 8);
  if (quests.length < levels.length) throw new Error('A história veio incompleta (faltam conversas ou passos com 3 opções e 1 certa).');
  const battle = {};
  levels.forEach((lv) => {
    const list = (k) => (Array.isArray(raw.battle?.[lv]?.[k]) ? raw.battle[lv][k] : []).map((q) => (Array.isArray(q) ? q.map((v) => txt(v)) : [])).filter((q) => q.length === 5 && q.every(Boolean) && new Set(q.slice(1, 4)).size === 3).slice(0, 10);
    const atk = list('atk'), def = list('def');
    if (atk.length >= 3 && def.length >= 3) battle[lv] = { atk, def };
  });
  const objects = (Array.isArray(raw.objects) ? raw.objects : []).map((o) => [txt(o.en, 20).toLowerCase(), safeEmoji(o.emoji, '📦'), txt(o.pt, 24)]).filter((o) => /^[a-z][a-z ]+$/.test(o[0]) && o[2]).filter((o, i, a) => a.findIndex((x) => x[0] === o[0]) === i).slice(0, 14);
  return { npcs, quests, battle, objects };
}

const STORY_SYSTEM = `You write the story of an English-learning 2D game for Brazilian students. Reply ONLY with JSON, no markdown:
{"npcs":[{"name":"short name","emoji":"a common person emoji"}],
 "quests":[{"lv":"A1","npc":0,"title":"título em português","role":"English description of who the character is","scene":"English description of the situation","goals":["3 short English goals"],"goalsPt":["os 3 objetivos em português"],"hints":["3 English sentence starters"],
   "script":[{"npc":"line the character says in English","options":[{"t":"correct answer","ok":1},{"t":"wrong answer","why":"explicação em português de por que está errado"},{"t":"wrong answer","why":"..."}]}]}],
 "battle":{"A1":{"atk":[["Complete: ... ___ ...","right","wrong","wrong","explicação em português"]],"def":[["The enemy says: ... (in quotes)","right reply","wrong reply","wrong reply","explicação em português"]]}},
 "objects":[{"en":"english noun","emoji":"emoji","pt":"tradução"}]}
RULES: everything must belong to the theme. 3 npcs. Exactly 2 quests per requested CEFR level, each with a different situation and 3 script steps; spread them between the npcs. Per requested level: 6 atk and 4 def battle questions, all different. 12 objects that can be found in this place. Grammar and vocabulary must match each level.`;

async function requestStory(sc, onStatus) {
  const stories = [];
  for (let phase = 0; phase < 2; phase++) {
    let feedback = '';
    for (let attempt = 1; ; attempt++) {
      onStatus(`✨ Escrevendo personagens e missões (fase ${phase + 1} de 2)…`);
      const rooms = sc.maps[phase].zones.map((z) => z.en).join(', ');
      const raw = await LLM.ask({ system: STORY_SYSTEM, messages: [{ role: 'user', content: `Theme: ${sc.nameEn || sc.name}. Places on this map: ${rooms}. CEFR levels: ${PHASE_LEVELS[phase].join(', ')}.${feedback}` }], maxTokens: 8000 });
      try {
        const m = String(raw).match(/\{[\s\S]*\}/); if (!m) throw new Error('A resposta não veio em JSON.');
        stories.push(sanitizeStory(JSON.parse(m[0]), phase)); break;
      } catch (e) { if (attempt === 2) throw new Error('A IA não conseguiu escrever as missões: ' + e.message); feedback = `\nYour previous answer was REJECTED: ${e.message} Send the full JSON again, shorter if needed.`; }
    }
  }
  return stories;
}

/** Casas livres para os personagens, longe do ponto de partida e uns dos outros. */
function npcSpots(key, n) {
  const taken = [], free = freeTiles(key), r = rngFor('npc|' + key), [sx, sy] = BUILT[key].spawn;
  for (const [x, y] of pickN(free, free.length, r)) {
    if (taken.length === n) break;
    if (BUILT[key].def.doors.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) <= 1) || handCoords[key]?.has(x + ',' + y)) continue;
    if (Math.hypot(x - sx, y - sy) < 2 || taken.some(([a, b]) => Math.hypot(a - x, b - y) < 4)) continue;
    taken.push([x, y]);
  }
  return taken;
}

/** Coloca personagens, conversas, perguntas e objetos no jogo. Chamado ao registrar o cenário. */
function applyStory(sc) {
  (sc.story || []).forEach((story, phase) => {
    const key = sc.id + (phase ? '2' : ''), spots = npcSpots(key, story.npcs.length);
    story.npcs.slice(0, spots.length).forEach((n, i) => (NPCS[`${key}_n${i}`] = { w: key, x: spots[i][0], y: spots[i][1], name: n.name, em: n.em }));
    delete MI[key]; // o mapa agora tem gente
    story.quests.forEach((q, i) => {
      const id = `${key}_q${i}`, npc = `${key}_n${q.npc % Math.max(1, spots.length)}`;
      if (!NPCS[npc]) return;
      QUESTS[id] = { ...q, world: sc.id, npc };
      ALL_TASKS.push({ id, world: sc.id, lv: q.lv, type: 'talk', title: q.title, npc, en: `Talk to ${NPCS[npc].name}.`, pt: `Converse com ${NPCS[npc].name}. Objetivos: ${q.goalsPt.join(' · ')}.` });
    });
    Object.entries(story.battle).forEach(([lv, bank]) => (BATTLE[sc.id + lv] = bank));
    if (story.objects.length >= 8) {
      POOLS[key] = story.objects; // objetos do tema em todas as salas desta fase
      ZONE_POOL[key] = Object.fromEntries(sc.maps[phase].zones.map((z) => [z.id, key]));
      LOOT[key] = story.objects;
    }
  });
}
function removeStory(id) {
  Object.keys(NPCS).filter((k) => k.startsWith(id + '_') || k.startsWith(id + '2_')).forEach((k) => delete NPCS[k]);
  Object.keys(QUESTS).filter((k) => k.startsWith(id + '_') || k.startsWith(id + '2_')).forEach((k) => delete QUESTS[k]);
  BASE_LEVELS.forEach((lv) => delete BATTLE[id + lv]);
  [id, id + '2'].forEach((k) => { delete POOLS[k]; delete LOOT[k]; });
}
