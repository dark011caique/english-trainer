/* ===== Integração com a API do Claude (chamada direta do navegador) =====
   A chave fica só no localStorage deste navegador (nunca vai no backup). */
const AI = {
  get key() { return localStorage.getItem('et.key') || ''; },
  set key(v) { v ? localStorage.setItem('et.key', v.trim()) : localStorage.removeItem('et.key'); },

  async ask(system, messages, maxTokens = 1200) {
    if (!this.key) throw new Error('Configure sua chave da API em Config.');
    let r;
    try {
      r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': this.key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({ model: S.settings.model || 'claude-haiku-5-5', max_tokens: maxTokens, system, messages }),
      });
    } catch { throw new Error('Sem conexão com a API. Verifique sua internet.'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      if (r.status === 401) throw new Error('Chave da API inválida (401).');
      if (r.status === 429) throw new Error('Limite de uso atingido (429). Tente em instantes.');
      throw new Error(j.error?.message || 'Erro da API: HTTP ' + r.status);
    }
    return (j.content || []).map((b) => b.text || '').join('');
  },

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
Make vocabulary and grammar appropriate for ${level}. Phrases must be natural and useful.`;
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
  const sys = `You create vocabulary lists for Brazilian learners of English at CEFR level ${S.level}. Respond ONLY with a JSON array of 14 objects {"en":"single english word, letters only, 4-10 letters","pt":"Portuguese meaning","lv":"A1|A2|B1|B2|C1"}. Words must relate to the topic.`;
  const j = AI.parse(await AI.ask(sys, [{ role: 'user', content: `Topic: ${topic}` }], 1200));
  const words = (Array.isArray(j) ? j : []).filter((w) => w && /^[a-zA-Z]{3,12}$/.test(w.en || '') && w.pt).map((w) => [w.en.toLowerCase(), String(w.pt), LEVELS.some((l) => l.id === w.lv) ? w.lv : S.level]);
  if (words.length < 8) throw new Error('A IA gerou poucas palavras. Tente outro tema.');
  const theme = { id: 't-' + Date.now(), name: String(topic).slice(0, 24), emoji: '✨', words };
  S.themes.unshift(theme); S.themes = S.themes.slice(0, 30); save();
  return theme;
}
