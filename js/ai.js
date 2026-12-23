/* ===== IA do app (usa a camada LLM: Claude, ChatGPT, Gemini, Foundry…) =====
   As chaves ficam só no localStorage deste navegador (nunca vão no backup). */
const AI = {
  get ready() { return LLM.ready; },
  get key() { return LLM.key; },
  ask(system, messages, maxTokens = 1200) { return LLM.ask({ system, messages, maxTokens }); },

  parse(text) {
    const m = text.match(/[\[{][\s\S]*[\]}]/);
    if (!m) throw new Error('A IA respondeu em formato inesperado. Tente de novo.');
    try { return JSON.parse(m[0]); } catch { throw new Error('A IA respondeu em formato inesperado. Tente de novo.'); }
  },
};

/* markdown simplificado e seguro: **negrito**, listas com "- " */
function mdLite(s) {
  const lines = esc(String(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').split(/\n/);
  let out = '', inList = false;
  for (const ln of lines) {
    if (/^\s*[-•]\s+/.test(ln)) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${ln.replace(/^\s*[-•]\s+/, '')}</li>`; }
    else { if (inList) { out += '</ul>'; inList = false; } if (ln.trim()) out += `<p>${ln}</p>`; }
  }
  return out + (inList ? '</ul>' : '');
}

function validEx(e) {
  if (!e || typeof e !== 'object') return false;
  const arr = (a, n = 1) => Array.isArray(a) && a.length >= n && a.every((x) => typeof x === 'string' && x.trim());
  if (e.t === 'mc') return typeof e.q === 'string' && arr(e.options, 2) && Number.isInteger(e.answer) && e.answer >= 0 && e.answer < e.options.length;
  if (e.t === 'fill') return typeof e.q === 'string' && e.q.includes('___') && arr(e.answers);
  if (e.t === 'order') return typeof e.pt === 'string' && arr(e.words, 2) && arr(e.answers);
  if (e.t === 'write') return typeof e.pt === 'string' && arr(e.answers);
  return false;
}

/** Gera uma lição completa (teoria + frases + exercícios) sobre qualquer tema, no nível atual. */
async function aiLesson(topic, level = S.level) {
  const sys = `You are an expert English teacher creating a lesson for Brazilian Portuguese speakers. CEFR level: ${level}. Respond ONLY with valid JSON, no markdown fences.
Schema: {"title":"short title","theory":"explanation in Brazilian Portuguese, 80-150 words, use **bold** and lines starting with '- ' for bullets, include 2-3 English examples","phrases":[{"en":"","pt":""} x4],"ex":[8 items mixing these types:
{"t":"mc","q":"sentence with ___","options":["a","b","c"],"answer":0-based index},
{"t":"fill","q":"sentence with ___","hint":"(base word or hint in PT)","answers":["word"]},
{"t":"order","pt":"Portuguese sentence","words":["shuffled","words"],"answers":["correct sentence without final punctuation"]},
{"t":"write","pt":"Portuguese sentence","answers":["translation","alternative translation"]}]}
Calibration: ${cefrGuide(level)} Every exercise must genuinely require ${level}-level knowledge. If an item could be answered by an A2 or B1 learner, replace it with a harder one. Phrases must be natural and useful.`;
  const text = await AI.ask(sys, [{ role: 'user', content: `Topic: ${topic}` }], 3000);
  const j = AI.parse(text);
  const ex = (j.ex || []).filter(validEx);
  const phrases = (j.phrases || []).filter((p) => p && p.en && p.pt);
  if (ex.length < 4 || phrases.length < 2) throw new Error('A lição gerada veio incompleta. Tente novamente.');
  const lesson = { id: 'ai-' + Date.now(), level, topic, created: Date.now(), title: '✨ ' + String(j.title || topic), theory: mdLite(j.theory || ''), phrases, ex, ai: true };
  S.custom.unshift(lesson); S.custom = S.custom.slice(0, 100); save();
  return lesson;
}

/** Gera uma lista de palavras de um tema para os jogos. */
async function aiWords(topic) {
  const sys = `You create vocabulary lists for Brazilian learners of English. Target CEFR level: ${S.level}. ${cefrGuide(S.level)} Respond ONLY with a JSON array of 14 objects {"en":"single english word, letters only, 4-10 letters","pt":"Portuguese meaning","lv":"A1|A2|B1|B2|C1"}. At least 10 words must be at ${S.level} level and the rest one level below. Label each word with its TRUE CEFR level - never inflate it. Words must relate to the topic.`;
  const j = AI.parse(await AI.ask(sys, [{ role: 'user', content: `Topic: ${topic}` }], 1200));
  const words = (Array.isArray(j) ? j : []).filter((w) => w && /^[a-zA-Z]{3,12}$/.test(w.en || '') && w.pt).map((w) => [w.en.toLowerCase(), String(w.pt), LEVELS.some((l) => l.id === w.lv) ? w.lv : 'B1']);
  if (words.length < 8) throw new Error('A IA gerou poucas palavras. Tente outro tema.');
  const theme = { id: 't-' + Date.now(), name: String(topic).slice(0, 24), emoji: '✨', words };
  S.themes.unshift(theme); S.themes = S.themes.slice(0, 30); save();
  return theme;
}

/** Descrição do que significa cada nível CEFR — usada nos prompts para a IA não "inflar" ou "rebaixar" o conteúdo. */
const CEFR_GUIDE = {
  A1: 'A1 = beginner: only the most common ~500 words, present simple, to be, can, very short sentences, concrete daily topics.',
  A2: 'A2 = elementary: ~1000-1500 common words, past simple, future with going to/will, comparatives, simple connectors (and, but, because), familiar everyday topics.',
  B1: 'B1 = intermediate: opinions, experiences, plans; present perfect, first conditional, modals of advice/obligation, relative clauses, common phrasal verbs; avoid rare vocabulary.',
  B2: 'B2 = upper-intermediate: abstract and technical topics; second/third conditionals, passive in all tenses, reported speech, wish, modals of deduction, linking devices, less common vocabulary and collocations.',
  C1: 'C1 = advanced: nuance, register and implication; inversion, cleft sentences, mixed and formal conditionals, subjunctive, advanced passives, idioms, collocations, academic/professional vocabulary. Do NOT use basic vocabulary or simple grammar; distractors must differ in subtle ways (register, collocation, nuance).',
};
const cefrGuide = (lv) => CEFR_GUIDE[lv] || '';

/* ===== Explicação do erro: por que está errado e por que a resposta correta está certa ===== */
const WHY_CACHE = new Map();

function exerciseSummary(e, res) {
  const lines = [`Exercise type: ${e.t}`];
  if (e.t === 'mc') lines.push(`Question: ${e.q}`, `Options: ${e.options.join(' | ')}`);
  else if (e.t === 'fill') lines.push(`Sentence with gap: ${e.q}`, e.hint ? `Hint: ${e.hint}` : '');
  else if (e.t === 'order') lines.push(`Task: put the words in order to say (Portuguese): ${e.pt}`, `Words: ${e.words.join(' ')}`);
  else if (e.t === 'write') lines.push(`Task: translate to English (Portuguese): ${e.pt}`);
  else if (e.t === 'listen') lines.push('Task: dictation (the student listened and typed what they heard)');
  lines.push(`Student answered: ${res.given || '(empty)'}`, `Correct answer: ${res.correct}`);
  return lines.filter(Boolean).join('\n');
}

async function explainMistake(e, res, level) {
  const key = exerciseSummary(e, res);
  if (WHY_CACHE.has(key)) return WHY_CACHE.get(key);
  const sys = `You are a friendly English teacher for Brazilian Portuguese speakers. Student CEFR level: ${level}.
A student got an exercise wrong. Reply in Brazilian Portuguese, plain text (no JSON), at most ~90 words, with exactly these three labeled parts, using **bold** for the labels:
**Por que está errado:** explain specifically what is wrong with the student's answer (grammar rule, word choice, spelling, meaning). If the answer was empty, skip this and say so briefly.
**Por que a correta está certa:** name the rule or point of vocabulary that makes the correct answer right.
**Exemplo:** one short English sentence using the same point, with the Portuguese translation in parentheses.
Be specific to THIS sentence, never generic.`;
  const text = (await AI.ask(sys, [{ role: 'user', content: key }], 450)).trim();
  WHY_CACHE.set(key, text);
  return text;
}

/** Resumo da regra da lição (mostrado quando não há IA configurada ou ela falha). */
function ruleFallback(e) {
  const l = typeof ALL === 'function' ? ALL().find((x) => x.id === e.lesson) : null;
  return l && l.theory ? `<details class="rule"><summary>📘 Revisar a regra: ${esc(l.title)}</summary>${l.theory}</details>` : '';
}

function showWhy(e, res, fb) {
  const lesson = typeof ALL === 'function' ? ALL().find((x) => x.id === e.lesson) : null;
  const box = document.createElement('div');
  box.className = 'why';
  fb.appendChild(box);
  const fallback = ruleFallback(e);
  if (!AI.ready) {
    box.innerHTML = `<b>💡 Por que errei?</b><div class="hint">Conecte uma IA em <b>Config</b> para receber a explicação detalhada de cada erro.</div>${fallback}`;
    return;
  }
  box.innerHTML = '<b>💡 Por que errei?</b><div class="why-body">⏳ Gerando explicação…</div>';
  explainMistake(e, res, lesson?.level || S.level).then((txt) => {
    if (!box.isConnected) return; // já passou para outro exercício
    box.innerHTML = `<b>💡 Por que errei?</b><div class="why-body">${mdLite(txt)}</div>${fallback}`;
  }).catch((err) => {
    if (!box.isConnected) return;
    box.innerHTML = `<b>💡 Por que errei?</b><div class="hint">Não consegui gerar a explicação agora (${esc(err.message)}).</div>${fallback}`;
  });
}
