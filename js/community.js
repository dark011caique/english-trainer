'use strict';
/* ===== Comunidade: conteúdo criado por alunos, publicado só depois de aprovado.
   O aluno baixa um arquivo; o professor importa, confere e gera o community/content.json.
   Nenhuma chave do repositório existe no app. Todo arquivo recebido é tratado como não confiável. ===== */
const COMMUNITY = { lesson: [], short: [], sim: [], reading: [] };
const COM_KEY = 'et.community'; // rascunho do professor: { add: [...], remove: [ids] }
const COM_TYPES = { lesson: '📘 Lição', short: '🎬 Short', sim: '💼 Simulação', reading: '📖 Leitura' };

/* ---------- validação: reconstrói o item só com os campos esperados ---------- */
const cStr = (v, max = 400) => String(v ?? '').replace(/</g, '‹').replace(/>/g, '›').replace(/"/g, '”').trim().slice(0, max);
const cList = (v, max = 20) => (Array.isArray(v) ? v.slice(0, max) : []);
const cHash = (s) => { let h = 5381; for (const ch of s) h = ((h * 33) ^ ch.codePointAt(0)) >>> 0; return h.toString(36); };
const cIndex = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
const cQuestion = (q) => { const options = cList(q?.options, 4).map((o) => cStr(o)); return q?.q && options.length >= 2 && cIndex(q.answer, options.length) ? { q: cStr(q.q), options, answer: q.answer } : null; };
const cExercise = (e) => {
  if (!validEx(e)) return null;
  if (e.t === 'mc') return { t: 'mc', q: cStr(e.q), options: cList(e.options, 6).map((o) => cStr(o)), answer: e.answer };
  const answers = cList(e.answers, 8).map((a) => cStr(a));
  if (e.t === 'fill') return { t: 'fill', q: cStr(e.q), hint: cStr(e.hint), answers };
  if (e.t === 'order') return { t: 'order', pt: cStr(e.pt), words: cList(e.words, 30).map((w) => cStr(w, 40)), answers };
  return { t: 'write', pt: cStr(e.pt), answers };
};

const CLEAN = {
  lesson(x) {
    const ex = cList(x.ex, 20).map(cExercise).filter((e) => e && (e.t !== 'mc' || e.answer < e.options.length));
    const phrases = cList(x.phrases, 20).filter((p) => p?.en && p?.pt).map((p) => ({ en: cStr(p.en), pt: cStr(p.pt) }));
    return ex.length >= 3 && x.theory ? { title: cStr(x.title, 90), theory: safeHTML(String(x.theory).slice(0, 8000)), phrases, ex } : null;
  },
  short(x) {
    const lines = cList(x.lines, 6).filter((l) => l?.text).map((l) => P(cStr(l.who, 30), cStr(l.face, 8), cStr(l.text), cStr(l.pt)));
    const r = x.reply || {}, options = cList(r.options, 4).map((o) => cStr(o)), quiz = cQuestion(x.quiz);
    if (lines.length < 2 || !cIndex(x.dictate, lines.length) || !options.includes(cStr(r.ok)) || !quiz) return null;
    return { title: cStr(x.title, 60), bg: cStr(x.bg, 8), lines, dictate: x.dictate, reply: { q: cStr(r.q), ok: cStr(r.ok), options, pt: cStr(r.pt) }, quiz };
  },
  sim(x) {
    const steps = cList(x.steps, 4).map((s) => {
      const goals = cList(s?.goals, 6).filter((g) => g?.pt && Array.isArray(g.any) && g.any.length).map((g) => ({ pt: cStr(g.pt), any: cList(g.any, 12).map((a) => cStr(a, 60)) }));
      if (!goals.length || !s.task) return null;
      const base = { task: cStr(s.task), goals, model: cStr(s.model, 1500) };
      if (s.kind === 'talk' && s.says) return { ...base, kind: 'talk', says: cStr(s.says), pt: cStr(s.pt) };
      if (s.kind === 'email' && s.forward) { const to = cList(s.to, 5).map((t) => cStr(t, 80)); return cIndex(s.right, to.length) ? { ...base, kind: 'email', forward: true, to, right: s.right, subject: cStr(s.subject, 120) } : null; }
      if (s.kind === 'email' && s.body) return { ...base, kind: 'email', from: cStr(s.from, 120), subject: cStr(s.subject, 120), body: cStr(s.body, 2000) };
      return null;
    }).filter(Boolean);
    return steps.length ? { title: cStr(x.title, 90), icon: cStr(x.icon, 8), brief: cStr(x.brief, 600), npc: { name: cStr(x.npc?.name, 40), face: cStr(x.npc?.face, 8) }, steps } : null;
  },
  reading(x) {
    const qs = cList(x.qs, 6).map(cQuestion).filter(Boolean);
    return x.text && qs.length >= 2 ? { title: cStr(String(x.title ?? '').replace(/^✨\s*/, ''), 60), text: cStr(x.text, 3000), qs } : null;
  },
};
/** { type, item } limpo e com id estável, ou null se não for conteúdo válido. */
function cleanEntry(entry) {
  try {
    const type = entry?.type, raw = entry?.item;
    if (!Object.hasOwn(CLEAN, type) || !raw || !LEVELS.some((l) => l.id === raw.level)) return null;
    const item = CLEAN[type](raw);
    if (!item || !item.title) return null;
    item.level = raw.level;
    return { type, item: { id: `c-${type}-${cHash(JSON.stringify(item))}`, ...item, community: true } };
  } catch { return null; }
}

/* ---------- conteúdo publicado ---------- */
async function loadCommunity() {
  try {
    const res = await fetch('community/content.json', { cache: 'no-store' });
    if (!res.ok) return;
    cList((await res.json()).items, 500).map(cleanEntry).filter(Boolean).forEach(({ type, item }) => { if (!COMMUNITY[type].some((x) => x.id === item.id)) COMMUNITY[type].push(item); });
    if (['community', 'lessons', 'shorts', 'reading', 'sim'].includes(current)) go(current);
  } catch {} // sem o arquivo (ou aberto como file://) o app segue normal
}
addEventListener('DOMContentLoaded', loadCommunity);

/* ---------- tela ---------- */
const myContent = () => [
  ...(S.custom || []).map((item) => ({ type: 'lesson', item })), ...readLS('et.shorts').map((item) => ({ type: 'short', item })),
  ...readLS('et.sims').map((item) => ({ type: 'sim', item })), ...readLS('et.readings').map((item) => ({ type: 'reading', item })),
];
const comDraft = () => { try { const d = JSON.parse(localStorage.getItem(COM_KEY)) || {}; return { add: cList(d.add, 500), remove: cList(d.remove, 500) }; } catch { return { add: [], remove: [] }; } };
const saveDraft = (d) => localStorage.setItem(COM_KEY, JSON.stringify(d));
const published = () => Object.entries(COMMUNITY).flatMap(([type, list]) => list.map((item) => ({ type, item })));
function downloadJson(name, data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
/** Prévia completa, para o aluno revisar antes de enviar e o professor antes de aprovar. */
function previewHTML({ type, item: x }) {
  const qs = (list) => `<ol>${list.map((q) => `<li>${esc(q.q)} <span class="hint">${q.options.map((o, i) => (i === q.answer ? `✅ ${esc(o)}` : esc(o))).join(' · ')}</span></li>`).join('')}</ol>`;
  if (type === 'lesson') return `<div class="theory">${x.theory}</div><ul>${x.phrases.map((p) => `<li>${esc(p.en)} — ${esc(p.pt)}</li>`).join('')}</ul><ol>${x.ex.map((e) => `<li>${esc(e.q || e.pt)} <span class="hint">✅ ${esc(e.t === 'mc' ? e.options[e.answer] : e.answers.join(' / '))}</span></li>`).join('')}</ol>`;
  if (type === 'short') return `<ul>${x.lines.map((l) => `<li><b>${esc(l.who)}:</b> ${esc(l.text)} <span class="hint">${esc(l.pt)}</span></li>`).join('')}</ul><p>${esc(x.reply.q)} <span class="hint">✅ ${esc(x.reply.ok)}</span></p>${qs([x.quiz])}`;
  if (type === 'sim') return `<p>${esc(x.brief)}</p><ol>${x.steps.map((s) => `<li>${esc(s.says || s.body || s.subject || '')}<div class="hint">Tarefa: ${esc(s.task)} · Objetivos: ${s.goals.map((g) => esc(g.pt)).join('; ')}</div></li>`).join('')}</ol>`;
  return `<p>${esc(x.text)}</p>${qs(x.qs)}`;
}
function openItem({ type, item }) {
  if (type === 'lesson') return go('lesson', item.id);
  if (type === 'short') return go('shorts', { id: item.id });
  if (type === 'reading') return go('reading', item.id);
  go('sim'); runSim(item);
}

function viewCommunity() {
  const mine = myContent(), pub = published(), draft = comDraft();
  const head = (e) => `${COM_TYPES[e.type]} <span class="badge ${e.item.level}">${esc(e.item.level)}</span> <b>${esc(e.item.title)}</b>`;
  main.innerHTML = `<h1>Comunidade 👥</h1><p class="sub">Conteúdo criado por alunos com IA e aprovado pelo professor.</p>
    <div class="card"><b>Publicado</b>${pub.length ? pub.map((e, i) => `<div class="plan-i"><div style="flex:1">${head(e)}</div><button class="btn sec" data-open="${i}">Abrir</button></div>`).join('') : '<div class="hint">Ainda não há conteúdo publicado.</div>'}</div>
    <div class="card"><b>Meu conteúdo criado</b><div class="hint">“Compartilhar” gera um arquivo só com o conteúdo (sem progresso, chaves ou seu nome). Envie ao seu professor.</div>
      ${mine.length ? mine.map((e, i) => `<div class="plan-i"><div style="flex:1">${head(e)}</div><button class="btn sec" data-share="${i}">Compartilhar</button></div>`).join('') : '<div class="hint">Crie uma lição, um short, uma simulação ou uma leitura com a IA e ela aparece aqui.</div>'}<div id="cm-share"></div></div>
    <details class="card" id="cm-mod" ${draft.add.length || draft.remove.length ? 'open' : ''}><summary><b>Aprovar conteúdo (professor)</b></summary>
      <p class="hint">1) Importe os arquivos recebidos · 2) Leia a prévia e aprove · 3) Baixe o <code>content.json</code>, substitua o arquivo em <code>community/</code> e envie ao GitHub.</p>
      <input type="file" id="cm-file" accept=".json,application/json" multiple><div id="cm-queue"></div>
      ${draft.add.length ? `<p><b>Aprovados, ainda não publicados</b></p>${draft.add.map((e, i) => `<div class="plan-i"><div style="flex:1">${head(e)}</div><button class="btn ghost" data-drop="${i}">Desfazer</button></div>`).join('')}` : ''}
      ${pub.length ? `<p><b>Retirar do ar</b></p>${pub.map((e, i) => `<div class="plan-i"><div style="flex:1">${head(e)}</div><button class="btn ghost" data-rm="${i}">${draft.remove.includes(e.item.id) ? '↩ Manter' : '🗑️ Retirar'}</button></div>`).join('')}` : ''}
      <p><button class="btn" id="cm-pack" ${draft.add.length || draft.remove.length ? '' : 'disabled'}>⬇ Baixar content.json</button></p></details>`;

  main.querySelectorAll('[data-open]').forEach((b) => (b.onclick = () => openItem(pub[b.dataset.open])));
  main.querySelectorAll('[data-share]').forEach((b) => (b.onclick = () => {
    const src = mine[b.dataset.share], e = cleanEntry(src), box = $('#cm-share');
    if (!e) return (box.innerHTML = '<div class="feedback bad">Este conteúdo está incompleto e não pode ser compartilhado.</div>');
    box.innerHTML = `<div class="card"><label class="f" style="margin-top:0">Título</label><input class="txt" id="cm-title" value="${esc(e.item.title)}">
      <div class="feedback almost">⚠️ Confira se não há nomes, dados pessoais ou textos copiados de livros. Depois de publicado, qualquer pessoa pode ver.</div>${previewHTML(e)}
      <button class="btn" id="cm-down">⬇ Baixar arquivo para enviar</button></div>`;
    $('#cm-down').onclick = () => {
      const final = cleanEntry({ type: e.type, item: { ...e.item, title: $('#cm-title').value } });
      if (!final) return toast('Dê um título.');
      downloadJson(`compartilhar-${final.type}-${final.item.id.split('-').pop()}.json`, { app: 'english-trainer', kind: 'community', v: 1, ...final });
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  $('#cm-file').onchange = async (ev) => {
    const queue = $('#cm-queue'); queue.innerHTML = '';
    for (const file of [...ev.target.files].slice(0, 30)) {
      let e = null;
      try { if (file.size <= 200000) { const j = JSON.parse(await file.text()); if (j?.app === 'english-trainer' && j.kind === 'community') e = cleanEntry(j); } } catch {}
      const card = document.createElement('div'); card.className = 'card';
      if (!e) card.innerHTML = `<div class="feedback bad">“${esc(file.name)}” não é um conteúdo válido.</div>`;
      else if ([...draft.add, ...pub].some((x) => x.item.id === e.item.id)) card.innerHTML = `${head(e)}<div class="hint">Já aprovado ou publicado.</div>`;
      else {
        card.innerHTML = `${head(e)}${previewHTML(e)}<div class="row"><button class="btn" data-a="ok">✅ Aprovar</button><button class="btn ghost" data-a="no">Recusar</button></div>`;
        card.querySelector('[data-a=no]').onclick = () => card.remove();
        card.querySelector('[data-a=ok]').onclick = () => { const d = comDraft(); d.add.push(e); saveDraft(d); card.innerHTML = `✅ Aprovado: <b>${esc(e.item.title)}</b>`; $('#cm-pack').disabled = false; };
      }
      queue.appendChild(card);
    }
  };
  main.querySelectorAll('[data-drop]').forEach((b) => (b.onclick = () => { const d = comDraft(); d.add.splice(+b.dataset.drop, 1); saveDraft(d); viewCommunity(); }));
  main.querySelectorAll('[data-rm]').forEach((b) => (b.onclick = () => {
    const d = comDraft(), id = pub[b.dataset.rm].item.id;
    d.remove = d.remove.includes(id) ? d.remove.filter((x) => x !== id) : [...d.remove, id]; saveDraft(d); viewCommunity();
  }));
  $('#cm-pack').onclick = () => {
    const d = comDraft(), approved = d.add.map(cleanEntry).filter(Boolean);
    const items = [...pub, ...approved].filter((e, i, all) => !d.remove.includes(e.item.id) && all.findIndex((x) => x.item.id === e.item.id) === i);
    downloadJson('content.json', { app: 'english-trainer', kind: 'community-pack', v: 1, items });
  };
}
