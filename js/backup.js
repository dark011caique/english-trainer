'use strict';
/* ===== Backup completo. As chaves de IA e de voz (et.llm, et.tts, et.key) NUNCA entram. ===== */
const BACKUP_KEYS = ['et.shorts', 'et.sims', 'et.scenarios', 'et.game', 'et.srs', 'et.log', 'et.readings', 'et.errors', 'et.community', 'et.clips'];

function buildBackup() {
  const data = {};
  BACKUP_KEYS.forEach((k) => { try { const v = JSON.parse(localStorage.getItem(k)); if (v) data[k] = v; } catch {} });
  return { app: 'english-trainer', v: 2, state: S, data };
}

/* Um backup pode vir de outra pessoa: nada dele pode virar código na página. */
const SAFE_TAGS = new Set(['P', 'B', 'STRONG', 'I', 'EM', 'UL', 'OL', 'LI', 'BR', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'H3', 'H4', 'CODE']);
function safeHTML(html) {
  const doc = new DOMParser().parseFromString(String(html), 'text/html');
  const clean = (node) => [...node.childNodes].map((n) => {
    if (n.nodeType === 3) return n.textContent.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    if (n.nodeType !== 1 || ['SCRIPT', 'STYLE'].includes(n.tagName)) return '';
    const tag = n.tagName.toLowerCase();
    return SAFE_TAGS.has(n.tagName) ? `<${tag}>${clean(n)}</${tag}>` : clean(n);
  }).join('');
  return clean(doc.body);
}
function cleanData(value, key = '') {
  if (Array.isArray(value)) return value.map((v) => cleanData(v, key));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).filter(([k]) => !/["'<>]/.test(k) && k !== '__proto__').map(([k, v]) => [k, cleanData(v, k)]));
  if (typeof value !== 'string') return value;
  if (key === 'theory') return safeHTML(value);
  return value.replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”');
}

function restoreBackup(json) {
  const full = json?.app === 'english-trainer' && json.state;
  const state = cleanData(full ? json.state : json);
  if (!state || typeof state !== 'object' || Array.isArray(state) || !('xp' in state || 'level' in state)) throw new Error('Arquivo inválido.');
  S = Object.assign(structuredClone(DEFAULTS), state);
  S.settings = Object.assign({}, DEFAULTS.settings, state.settings);
  S.stats = Object.assign({}, DEFAULTS.stats, state.stats);
  S.xp = +S.xp || 0; S.streak = +S.streak || 0; S.settings.goal = +S.settings.goal || 50; S.settings.rate = +S.settings.rate || 0.95;
  if (!LEVELS.some((l) => l.id === S.level)) S.level = 'A1';
  save();
  if (full) BACKUP_KEYS.forEach((k) => { if (json.data?.[k]) localStorage.setItem(k, JSON.stringify(cleanData(json.data[k]))); });
}
const clearExtras = () => BACKUP_KEYS.forEach((k) => localStorage.removeItem(k));
