'use strict';
/* ===== Shorts: cenas curtas e animadas com voz. A pessoa ouve, escreve o que foi dito e responde. ===== */
const P = (who, face, text, pt) => ({ who, face, text, pt });
const BASE_SHORTS = [
  { id: 's-coffee', level: 'A1', title: 'At the coffee shop', bg: '☕', lines: [P('Barista', '👩‍🍳', 'Hi! What would you like?', 'Oi! O que você gostaria?'), P('Tom', '🧑', 'A small coffee, please.', 'Um café pequeno, por favor.'), P('Barista', '👩‍🍳', 'Sure. It is three dollars.', 'Claro. São três dólares.')], dictate: 1,
    reply: { q: 'O atendente pergunta: “For here or to go?” Você quer levar. O que responde?', ok: 'To go, please.', options: ['To go, please.', 'I am fine, thanks.', 'Yes, I do.'], pt: 'For here or to go = para comer aqui ou levar.' },
    quiz: { q: 'Quanto custa o café?', options: ['2 dólares', '3 dólares', '13 dólares'], answer: 1 } },
  { id: 's-name', level: 'A1', title: 'A new friend', bg: '🏫', lines: [P('Ana', '👩', 'Hello! My name is Ana. What is your name?', 'Olá! Meu nome é Ana. Qual é o seu?'), P('Leo', '👦', 'I am Leo. Nice to meet you.', 'Eu sou o Leo. Prazer.'), P('Ana', '👩', 'Nice to meet you too. Where are you from?', 'Prazer também. De onde você é?')], dictate: 2,
    reply: { q: 'Ana perguntou de onde você é. Responda que é do Brasil.', ok: 'I am from Brazil.', options: ['I am from Brazil.', 'I have Brazil.', 'I go Brazil.'], pt: 'Use “I am from…” para origem.' },
    quiz: { q: 'Quem se apresentou primeiro?', options: ['Ana', 'Leo', 'Ninguém'], answer: 0 } },
  { id: 's-store', level: 'A2', title: 'Trying on a jacket', bg: '👕', lines: [P('Clerk', '🧑‍💼', 'Can I help you find anything?', 'Posso ajudar a encontrar algo?'), P('Maya', '👩‍🦱', 'Yes, do you have this jacket in a medium?', 'Sim, você tem essa jaqueta em M?'), P('Clerk', '🧑‍💼', 'Let me check. The fitting room is on your left.', 'Vou ver. O provador fica à esquerda.')], dictate: 1,
    reply: { q: 'O vendedor pergunta: “How does it fit?” A jaqueta está um pouco grande.', ok: 'It is a little too big.', options: ['It is a little too big.', 'It fits me yesterday.', 'I am very big.'], pt: '“a little too big” = um pouco grande demais.' },
    quiz: { q: 'Onde fica o provador?', options: ['À direita', 'À esquerda', 'No andar de cima'], answer: 1 } },
  { id: 's-weekend', level: 'A2', title: 'Monday small talk', bg: '🏢', lines: [P('Sam', '👨', 'How was your weekend?', 'Como foi seu fim de semana?'), P('Kate', '👩‍💻', 'It was great. I visited my parents.', 'Foi ótimo. Visitei meus pais.'), P('Sam', '👨', 'Nice! Did you have a good time?', 'Que bom! Você se divertiu?')], dictate: 1,
    reply: { q: 'Responda que sim, vocês cozinharam juntos.', ok: 'Yes, we cooked together.', options: ['Yes, we cooked together.', 'Yes, we cook together yesterday.', 'Yes, we are cooking together last Sunday.'], pt: 'Fim de semana passado → passado simples.' },
    quiz: { q: 'O que Kate fez?', options: ['Viajou a trabalho', 'Visitou os pais', 'Ficou doente'], answer: 1 } },
  { id: 's-meeting', level: 'B1', title: 'Running late', bg: '🚇', lines: [P('Nina', '👩‍💼', "Hey, I'm running late. The train has been delayed.", 'Vou me atrasar. O trem atrasou.'), P('Raj', '🧔', "No worries. Should we start without you?", 'Sem problema. Começamos sem você?'), P('Nina', '👩‍💼', "Go ahead, I'll catch up as soon as I get there.", 'Podem ir, eu me atualizo quando chegar.')], dictate: 2,
    reply: { q: 'Você é Raj. Como diz que vai mandar as anotações para ela?', ok: "I'll send you the notes.", options: ["I'll send you the notes.", 'I send you the notes yesterday.', "I'm send you the notes."], pt: 'Promessa/decisão na hora → will.' },
    quiz: { q: 'Por que Nina está atrasada?', options: ['O trânsito', 'O trem atrasou', 'Acordou tarde'], answer: 1 } },
  { id: 's-phone', level: 'B1', title: 'Calling the landlord', bg: '🔧', lines: [P('Jo', '🧑', "Hi, I'm calling about the heater. It stopped working last night.", 'Ligo sobre o aquecedor. Parou ontem à noite.'), P('Mr. Hill', '👴', "I'm sorry to hear that. Have you tried turning it off and on again?", 'Sinto muito. Já tentou desligar e ligar?'), P('Jo', '🧑', "Yes, but nothing happened. Could you send someone today?", 'Sim, mas nada. Pode mandar alguém hoje?')], dictate: 0,
    reply: { q: 'O proprietário diz que alguém vai às 3. Confirme educadamente.', ok: "That works for me, thank you.", options: ['That works for me, thank you.', 'I work for three.', 'It is working me.'], pt: '“That works for me” = para mim está ótimo.' },
    quiz: { q: 'Quando o aquecedor parou?', options: ['Ontem à noite', 'Hoje cedo', 'Semana passada'], answer: 0 } },
  { id: 's-deadline', level: 'B2', title: 'Pushing a deadline', bg: '📊', lines: [P('Boss', '👨‍💼', "If we had started earlier, we wouldn't be in this position.", 'Se tivéssemos começado antes, não estaríamos assim.'), P('Lia', '👩‍🔬', "Fair enough, but the requirements were changed twice.", 'Justo, mas os requisitos mudaram duas vezes.'), P('Boss', '👨‍💼', "What would it take to deliver by Friday?", 'O que seria preciso para entregar até sexta?')], dictate: 0,
    reply: { q: 'Responda propondo uma solução realista.', ok: 'We could deliver the core features by Friday and the rest next week.', options: ['We could deliver the core features by Friday and the rest next week.', 'Friday is deliver.', 'We would deliver if Friday was came.'], pt: 'Proponha uma entrega parcial: “core features”.' },
    quiz: { q: 'Qual foi a justificativa de Lia?', options: ['Falta de pessoal', 'Os requisitos mudaram duas vezes', 'Problema no servidor'], answer: 1 } },
  { id: 's-review', level: 'C1', title: 'Giving feedback', bg: '🗂️', lines: [P('Eva', '👩‍🏫', "Not only was the report thorough, but it also anticipated our concerns.", 'O relatório foi completo e ainda antecipou nossas dúvidas.'), P('Max', '🧑‍💻', "That's kind of you, though I suspect the conclusion could be tighter.", 'Gentileza sua, mas acho que a conclusão pode ser mais enxuta.'), P('Eva', '👩‍🏫', "Were you to trim it, I'd be happy to take another look.", 'Se você a enxugar, reviso de novo com prazer.')], dictate: 2,
    reply: { q: 'Aceite a oferta de forma cortês.', ok: "I'd appreciate that; I'll send a revised version tomorrow.", options: ["I'd appreciate that; I'll send a revised version tomorrow.", 'I appreciate if you would looked.', 'Yes, look it again you.'], pt: 'Registro formal: “I’d appreciate that”.' },
    quiz: { q: 'O que Max acha que pode melhorar?', options: ['A introdução', 'A conclusão', 'Os gráficos'], answer: 1 } },
];
const SHORTS_KEY = 'et.shorts';
const loadShorts = () => { try { return JSON.parse(localStorage.getItem(SHORTS_KEY)) || []; } catch { return []; } };
const SH = { i: 0, list: [], seq: 0, level: null };

/* atividades 4 e 5 saem das próprias falas (evitando a do ditado), então valem também para shorts criados por IA */
function extraTasks(s) {
  const words = (t) => t.replace(/’/g, "'").match(/[A-Za-z0-9'-]+/g) || [];
  const others = s.lines.map((_, i) => i).filter((i) => i !== s.dictate).sort((a, b) => words(s.lines[b].text).length - words(s.lines[a].text).length);
  const gap = others[0], build = others[others.length - 1];
  const names = s.lines.flatMap((l) => words(l.who.toLowerCase()));
  const word = words(s.lines[gap].text).filter((w) => !names.includes(w.toLowerCase())).sort((a, b) => b.length - a.length)[0] || words(s.lines[gap].text)[0];
  const text = s.lines[gap].text.replace(/’/g, "'").replace(new RegExp(`(^|[^A-Za-z'])${word}(?![A-Za-z'])`), '$1_____');
  return { gap, word, text, build, parts: words(s.lines[build].text) };
}

async function aiShort(topic, level) {
  const sys = `You write very short video scenes (like a "short") for Brazilian learners of English. CEFR level: ${level}. ${cefrGuide(level)}
Respond ONLY with JSON: {"title":"English title","bg":"one emoji for the place","lines":[{"who":"name","face":"one person emoji","text":"spoken English line","pt":"tradução"} x3 or x4],
"dictate":index of the line the student must type,
"reply":{"q":"pergunta em português: what would you answer?","options":["correct English reply","wrong","wrong"],"ok":"the correct reply, identical to one option","pt":"explicação curta em português"},
"quiz":{"q":"pergunta de compreensão em português","options":["a","b","c"],"answer":0}}`;
  const j = AI.parse(await AI.ask(sys, [{ role: 'user', content: `Topic: ${topic}` }], 1400));
  const lines = (j.lines || []).filter((l) => l && l.text).map((l) => P(String(l.who || '?'), String(l.face || '🧑').slice(0, 8), String(l.text), String(l.pt || '')));
  const r = j.reply || {}, q = j.quiz || {};
  if (lines.length < 2 || !Array.isArray(r.options) || !r.options.includes(r.ok) || !Array.isArray(q.options) || !(q.answer >= 0 && q.answer < q.options.length)) throw new Error('O short veio incompleto. Tente de novo.');
  const s = { id: 's-' + Date.now(), level, title: '✨ ' + String(j.title || topic).slice(0, 50), bg: String(j.bg || '🎬').slice(0, 8), lines, dictate: Math.min(lines.length - 1, Math.max(0, j.dictate | 0)), reply: { q: String(r.q), options: r.options.map(String), ok: String(r.ok), pt: String(r.pt || '') }, quiz: { q: String(q.q), options: q.options.map(String), answer: q.answer | 0 } };
  localStorage.setItem(SHORTS_KEY, JSON.stringify([s, ...loadShorts()].slice(0, 30)));
  return s;
}

/* fala uma linha; com a voz do navegador cada personagem ganha voz/tom diferentes */
function sayLine(text, speaker, slow, onend) {
  if (TTS.enabled() || !('speechSynthesis' in window)) return speak(text, slow, onend);
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; u.rate = slow ? 0.6 : S.settings.rate; u.pitch = speaker ? 0.8 : 1.15;
  const v = voices[speaker % Math.min(2, voices.length || 1)]; if (v) { u.voice = v; u.lang = v.lang; }
  u.onend = onend; u.onerror = onend;
  speechSynthesis.speak(u);
}

function playShort(s, slow = false, only = null) {
  const id = ++SH.seq, names = [...new Set(s.lines.map((l) => l.who))];
  const queue = only === null ? s.lines.map((_, i) => i) : [only];
  const next = () => {
    const scr = document.querySelector('.short-screen');
    if (id !== SH.seq || !scr) return;
    scr.querySelectorAll('.actor').forEach((a) => a.classList.remove('talk'));
    if (!queue.length) { scr.classList.remove('playing'); return; }
    const i = queue.shift(), l = s.lines[i];
    scr.classList.add('playing');
    scr.querySelector(`.actor[data-n="${names.indexOf(l.who)}"]`)?.classList.add('talk');
    $('.short-cap').textContent = `${l.who} está falando…`;
    scr.querySelector('.short-bar i').style.width = ((i + 1) / s.lines.length) * 100 + '%';
    sayLine(l.text, names.indexOf(l.who), slow, () => setTimeout(next, 350));
  };
  next();
}

/* módulo do nível = os shorts prontos (10); os criados com IA entram depois, como extras */
const shortModule = (lv) => BASE_SHORTS.filter((s) => s.level === lv);
const shortsDone = (lv) => shortModule(lv).filter((s) => S.shortsDone?.[s.id]).length;

function finishShort(s) {
  logEvent('short', s.title);
  const lv = s.level, mod = shortModule(lv), first = !S.shortsDone?.[s.id];
  S.shortsDone = S.shortsDone || {}; S.shortsDone[s.id] = true; save();
  if (first && mod.some((x) => x.id === s.id) && shortsDone(lv) === mod.length) { addXP(30); updateChips(); toast(`🏆 Módulo ${lv} de Shorts concluído! +30 XP`); }
}
/** Cartão de encerramento do módulo, com o convite para o próximo nível. */
function moduleCard() {
  const lv = S.level, total = shortModule(lv).length;
  if (shortsDone(lv) < total) return '';
  const next = LEVELS[levelIdx(lv) + 1];
  return `<div class="card"><div class="feedback ok" style="margin:0"><b>🏆 Módulo ${lv} concluído!</b>Você fez os ${total} shorts deste nível.</div>
    <div class="row" style="margin-top:10px">${next ? `<button class="btn st-up">Ir para o nível ${next.id} →</button>` : '<span>Você concluiu o último nível. Parabéns! 🎉</span>'}</div></div>`;
}
function wireModuleCard() {
  main.querySelectorAll('.st-up').forEach((b) => (b.onclick = () => { const sel = $('#chip-level'); sel.value = LEVELS[levelIdx(S.level) + 1].id; sel.dispatchEvent(new Event('change')); window.scrollTo(0, 0); }));
}
const shortsProgress = () => `Concluídos no ${S.level}: ${shortsDone(S.level)} de ${shortModule(S.level).length}<div class="bar"><i style="width:${(shortsDone(S.level) / shortModule(S.level).length) * 100}%"></i></div>`;

function viewShorts(arg) {
  SH.seq++;
  SH.list = [...shortModule(S.level), ...[...COMMUNITY.short, ...loadShorts()].filter((s) => s.level === S.level)]; // só o nível escolhido no topo
  if (SH.level !== S.level) { SH.level = S.level; SH.i = Math.max(0, SH.list.findIndex((s) => !S.shortsDone?.[s.id])); } // continua de onde parou
  if (arg?.id) SH.i = Math.max(0, SH.list.findIndex((s) => s.id === arg.id));
  SH.i = ((SH.i % SH.list.length) + SH.list.length) % SH.list.length;
  const s = SH.list[SH.i], names = [...new Set(s.lines.map((l) => l.who))];
  const opts = shuffle(s.reply.options);
  const x = extraTasks(s);
  let bank = shuffle(x.parts.map((w, i) => ({ w, i })));
  if (bank.map((b) => b.w).join(' ') === x.parts.join(' ')) bank.reverse();
  main.innerHTML = `<h1>Shorts 🎬</h1><p class="sub">Assista, ouça com atenção e responda. As falas só aparecem depois que você tentar.</p>
    <div class="row" style="margin-bottom:12px"><button class="btn sec" id="st-video">🎥 Vídeo do professor (assistir e transcrever)</button></div>
    <div class="card"><div class="row"><input class="txt" id="st-topic" style="flex:1;min-width:180px" placeholder="Criar short com IA sobre… (ex.: pegar um táxi)" value="${esc(arg?.topic || '')}">
      <button class="btn" id="st-gen">✨ Criar (${S.level})</button></div><div class="hint" id="st-msg"></div></div>
    <div id="st-module">${moduleCard()}</div>
    <div class="short-wrap">
      <div>
        <div class="short-screen"><div class="short-bar"><i></i></div><div class="short-title"><span class="badge ${s.level}">${s.level}</span> ${esc(s.title)}</div>
          <div class="short-bg">${esc(s.bg)}</div>
          <div class="short-actors">${names.map((n, i) => `<div class="actor" data-n="${i}"><span>${esc(s.lines.find((l) => l.who === n).face)}</span><b>${esc(n)}</b></div>`).join('')}</div>
          <div class="short-cap">Toque em ▶ para assistir</div></div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn sec" id="st-prev">⬆ Anterior</button><button class="btn" id="st-play">▶ Assistir</button><button class="btn sec" id="st-slow">🐢</button><button class="btn sec" id="st-next">Próximo ⬇</button></div>
        <div class="hint" style="text-align:center"><b>${SH.i < shortModule(S.level).length ? `Short ${SH.i + 1} de ${shortModule(S.level).length}` : `Extra ${SH.i + 1 - shortModule(S.level).length}`}</b>${S.shortsDone?.[s.id] ? ' ✅' : ''}<div id="st-prog">${shortsProgress()}</div></div>
      </div>
      <div>
        <div class="card"><b>1. Escreva o que foi dito</b><div class="hint">A ${s.dictate + 1}ª fala, de ${esc(s.lines[s.dictate].who)}. <button class="icon-btn mini" id="st-line">🔊 Só essa fala</button></div>
          <textarea class="txt" rows="2" id="st-dic" placeholder="Digite o que ouviu…" spellcheck="false"></textarea><button class="btn" id="st-c1">Conferir</button><div id="st-f1"></div></div>
        <div class="card"><b>2. Qual seria a resposta?</b><div>${esc(s.reply.q)}</div>${opts.map((o) => `<button class="opt" data-r="${esc(o)}">${esc(o)}</button>`).join('')}
          <input class="txt" id="st-own" placeholder="Ou escreva sua própria resposta…" ${AI.ready ? '' : 'hidden'}><button class="btn sec" id="st-ev" ${AI.ready ? '' : 'hidden'}>Avaliar com IA</button><div id="st-f2"></div></div>
        <div class="card"><b>3. Entendeu?</b><div>${esc(s.quiz.q)}</div>${s.quiz.options.map((o, i) => `<button class="opt" data-q="${i}">${esc(o)}</button>`).join('')}</div>
        <div class="card"><b>4. Complete a palavra que falta</b><div class="hint">Fala de ${esc(s.lines[x.gap].who)}. <button class="icon-btn mini" id="st-gapsay">🔊 Ouvir</button></div>
          <div>${esc(x.text)}</div><input class="txt" id="st-gap" placeholder="Palavra que falta…" autocomplete="off" spellcheck="false"><button class="btn" id="st-c4">Conferir</button><div id="st-f4"></div></div>
        <div class="card"><b>5. Monte a frase</b><div class="hint">Toque nas palavras na ordem da fala de ${esc(s.lines[x.build].who)}. <button class="icon-btn mini" id="st-bsay">🔊 Ouvir</button></div>
          <div class="st-ans" id="st-ans"></div><div class="st-bank">${bank.map((b) => `<button class="word" data-w="${b.i}">${esc(b.w)}</button>`).join('')}</div>
          <button class="btn" id="st-c5">Conferir</button> <button class="btn sec" id="st-clear">Limpar</button><div id="st-f5"></div></div>
        <div id="st-script"></div>
      </div>
    </div>`;

  $('#st-video').onclick = viewVideo;
  wireModuleCard();
  const done = new Set();
  const complete = (k) => {
    const last = !done.has(k) && done.size === 4;
    done.add(k);
    if (last) { finishShort(s); $('#st-prog').innerHTML = shortsProgress(); $('#st-module').innerHTML = ''; }
    if (done.size === 5) $('#st-script').innerHTML = `<div class="card"><b>Transcrição</b>${s.lines.map((l) => `<div class="phrase"><div><div class="en">${esc(l.who)}: ${esc(l.text)}</div><div class="pt">${esc(l.pt)}</div></div></div>`).join('')}</div>`;
    // o encerramento (ou o botão para seguir) aparece embaixo da transcrição, onde a pessoa está olhando
    if (last) {
      $('#st-script').insertAdjacentHTML('beforeend', moduleCard() || '<button class="btn" id="st-go">Próximo short →</button>');
      wireModuleCard();
      if ($('#st-go')) $('#st-go').onclick = () => $('#st-next').click();
    }
  };
  const note = (info, ok, given) => (ok ? fixError('shorts', info) : logError('shorts', { ...info, given }));
  const fb = (el, ok, html) => (el.innerHTML = `<div class="feedback ${ok}">${html}</div>`);
  let got1 = false;
  $('#st-play').onclick = () => playShort(s);
  $('#st-slow').onclick = () => playShort(s, true);
  $('#st-line').onclick = () => playShort(s, false, s.dictate);
  const move = (d) => { stopAudio(); SH.i += d; viewShorts(); window.scrollTo(0, 0); };
  $('#st-prev').onclick = () => move(-1); $('#st-next').onclick = () => move(1);
  $('#st-c1').onclick = () => {
    const v = $('#st-dic').value.trim(); if (!v) return;
    const r = textResult(v, [s.lines[s.dictate].text]);
    fb($('#st-f1'), r.status, (r.status === 'ok' ? '<b>Perfeito!</b>' : '') + r.html);
    note({ q: `${s.title}: escreva a fala de ${s.lines[s.dictate].who}`, right: s.lines[s.dictate].text, say: s.lines[s.dictate].text }, r.status === 'ok', v);
    if (r.status !== 'bad' && !got1) { got1 = true; addXP(5); updateChips(); }
    complete(1);
  };
  main.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
    const ok = b.dataset.r === s.reply.ok;
    note({ q: `${s.title}: ${s.reply.q}`, right: s.reply.ok, why: s.reply.pt, options: s.reply.options }, ok, b.dataset.r);
    main.querySelectorAll('[data-r]').forEach((x) => { x.disabled = true; if (x.dataset.r === s.reply.ok) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong'); else { addXP(5); updateChips(); }
    fb($('#st-f2'), ok ? 'ok' : 'bad', esc(s.reply.pt)); complete(2);
  }));
  $('#st-ev').onclick = async () => {
    const v = $('#st-own').value.trim(); if (!v) return;
    fb($('#st-f2'), 'almost', '⏳ Avaliando…');
    try {
      const t = await AI.ask(`You are an English teacher. Level ${s.level}. Scene: ${s.lines.map((l) => l.who + ': ' + l.text).join(' ')} Task (pt): ${s.reply.q}. Judge the student's reply. Answer in Brazilian Portuguese, max 60 words: is it appropriate and correct? give the improved English version.`, [{ role: 'user', content: v }], 300);
      if ($('#st-f2')) { fb($('#st-f2'), 'almost', mdLite(t)); complete(2); }
    } catch (e) { if ($('#st-f2')) fb($('#st-f2'), 'bad', esc(e.message)); }
  };
  main.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => {
    main.querySelectorAll('[data-q]').forEach((x) => { x.disabled = true; if (+x.dataset.q === s.quiz.answer) x.classList.add('right'); });
    note({ q: `${s.title}: ${s.quiz.q}`, right: s.quiz.options[s.quiz.answer], options: s.quiz.options }, +b.dataset.q === s.quiz.answer, s.quiz.options[b.dataset.q]);
    if (+b.dataset.q !== s.quiz.answer) b.classList.add('wrong'); else { addXP(5); updateChips(); }
    complete(3);
  }));
  $('#st-gapsay').onclick = () => playShort(s, false, x.gap);
  $('#st-bsay').onclick = () => playShort(s, false, x.build);
  let got4 = false, got5 = false;
  $('#st-c4').onclick = () => {
    const v = $('#st-gap').value.trim().replace(/’/g, "'"); if (!v) return;
    const r = textResult(v, [x.word]);
    fb($('#st-f4'), r.status, r.status === 'ok' ? '<b>Certo!</b>' : r.html);
    note({ q: `${s.title} — complete: ${x.text}`, right: x.word, say: s.lines[x.gap].text }, r.status === 'ok', v);
    if (r.status !== 'bad' && !got4) { got4 = true; addXP(5); updateChips(); }
    complete(4);
  };
  const picked = [];
  const drawAns = () => {
    $('#st-ans').innerHTML = picked.map((i) => `<button class="word" data-b="${i}">${esc(x.parts[i])}</button>`).join('');
    main.querySelectorAll('[data-w]').forEach((b) => (b.disabled = picked.includes(+b.dataset.w)));
    $('#st-ans').querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => { picked.splice(picked.indexOf(+b.dataset.b), 1); drawAns(); }));
  };
  main.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { picked.push(+b.dataset.w); drawAns(); }));
  $('#st-clear').onclick = () => { picked.length = 0; $('#st-f5').innerHTML = ''; drawAns(); };
  $('#st-c5').onclick = () => {
    if (!picked.length) return;
    const ok = picked.map((i) => x.parts[i]).join(' ').toLowerCase() === x.parts.join(' ').toLowerCase();
    note({ q: `${s.title}: monte a fala de ${s.lines[x.build].who} (${s.lines[x.build].pt})`, right: x.parts.join(' '), say: s.lines[x.build].text }, ok, picked.map((i) => x.parts[i]).join(' '));
    fb($('#st-f5'), ok ? 'ok' : 'bad', ok ? '<b>Certo!</b>' : 'Ainda não. Ouça de novo e tente outra ordem.');
    if (ok && !got5) { got5 = true; addXP(5); updateChips(); }
    complete(5);
  };
  $('#st-gen').onclick = async () => {
    const topic = $('#st-topic').value.trim(), msg = $('#st-msg'), btn = $('#st-gen');
    if (!topic) return (msg.textContent = 'Digite um assunto.');
    if (!AI.ready) return (msg.textContent = '⚠️ Conecte uma IA em Config para criar shorts.');
    btn.disabled = true; msg.textContent = '⏳ Criando o short…';
    try { const n = await aiShort(topic, S.level); if (btn.isConnected) { SH.i = 0; viewShorts({ id: n.id }); } }
    catch (e) { msg.textContent = '⚠️ ' + e.message; btn.disabled = false; }
  };
}
