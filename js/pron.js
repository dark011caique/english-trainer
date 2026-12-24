'use strict';
/* ===== Dicas de pronúncia para quem fala português, a partir das palavras não reconhecidas ===== */
const SOUNDS = [
  [/th/, 'TH: ponha a ponta da língua entre os dentes e sopre (não é “f”, “t” nem “d”).'],
  [/^h/, 'H inicial: é um sopro leve, como o “r” de “rato” bem suave. Não o engula.'],
  [/^r|[aeiou]r[aeiou]/, 'R em inglês: a língua não encosta no céu da boca.'],
  [/^s[ptkmnlw]/, 'S + consoante no início: não coloque um “i” antes (“stop”, não “istop”).'],
  [/ed$/, 'Final -ED: soa “t” (worked), “d” (played) ou “id” (wanted). Só o último cria uma sílaba.'],
  [/ee|ea/, 'EE/EA: “i” longo (sheep). Compare com o “i” curto de “ship”.'],
  [/^[vw]/, 'V morde o lábio; W arredonda os lábios, como um “u”.'],
  [/[bdgkmpt]$/, 'Consoante no final: pare nela, sem acrescentar “i” (“big”, não “bigui”).'],
];
const wordsOf = (t) => String(t).toLowerCase().replace(/[’‘]/g, "'").match(/[a-z']+/g) || [];

function pronTips(heard, expected) {
  const got = new Set(wordsOf(heard));
  const missed = [...new Set(wordsOf(expected))].filter((w) => !got.has(w)).slice(0, 6);
  if (!missed.length) return '';
  const tips = SOUNDS.filter(([re]) => missed.some((w) => re.test(w))).slice(0, 3);
  return `<div class="pron"><b>Treine estas palavras (clique para ouvir devagar):</b>${missed.map((w) => `<button class="word say-w" data-w="${esc(w)}">🔊 ${esc(w)}</button>`).join(' ')}
    ${tips.length ? `<ul>${tips.map(([, t]) => `<li>${t}</li>`).join('')}</ul>` : ''}<div class="hint">Baseado no que o reconhecimento de voz entendeu, não numa análise do som.</div></div>`;
}
document.addEventListener('click', (e) => { const b = e.target.closest('.say-w'); if (b) speak(b.dataset.w, true); });
