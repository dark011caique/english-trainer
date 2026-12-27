/* ===== Conversa por voz com o tutor (Claude) ===== */
const SCENARIOS = {
  free: ['💬 Conversa livre', 'Free, friendly conversation about daily life, hobbies and interests.'],
  cafe: ['☕ Cafeteria', 'You are a barista at a café. The student is a customer ordering food and drinks.'],
  airport: ['✈️ Aeroporto', 'You are an airline check-in agent at an airport. The student is a traveler.'],
  interview: ['💼 Entrevista de emprego', 'You are a hiring manager interviewing the student for a job.'],
  hotel: ['🏨 Hotel', 'You are a hotel receptionist. The student is a guest checking in or asking for help.'],
  doctor: ['🩺 Médico', 'You are a doctor. The student is a patient describing symptoms.'],
  shop: ['🛍️ Compras', 'You are a shop assistant in a clothing store. The student is a customer.'],
  directions: ['🧭 Pedindo direções', 'You are a local in a city. The student is a tourist who is lost and asks for directions.'],
};
const chat = { scen: 'free', msgs: [], log: [], busy: false, hands: true, tts: true, showPt: true, active: false, rec: null };

function viewChat() {
  chat.active = true;
  if (!AI.ready) {
    main.innerHTML = `<h1>Conversa com o tutor</h1><p class="sub">Pratique falando de verdade: você fala, o tutor (IA) responde em voz alta e corrige seus erros.</p>
      <div class="card"><b>Primeiro, conecte um provedor de IA</b>
      <p class="sub">Funciona com Claude (Anthropic), ChatGPT (OpenAI), Gemini (Google), Azure AI Foundry ou qualquer API compatível com OpenAI. A chave fica salva só neste navegador.</p>
      <div class="row"><button class="btn" id="sv">Configurar IA</button></div></div>`;
    $('#sv').onclick = () => go('settings');
    return;
  }
  main.innerHTML = `<div class="row"><div><h1 style="margin:0">Conversa com o tutor</h1><p class="sub" style="margin:0">Nível ${S.level} · fale em inglês, eu corrijo no fim de cada frase.</p></div></div>
    <div class="card" style="margin-top:14px">
      <div class="row">
        <select id="sc">${Object.entries(SCENARIOS).map(([k, v]) => `<option value="${k}" ${k === chat.scen ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>
        <button class="btn sec" id="new">Nova conversa</button><div class="spacer"></div>
        <label class="tg"><input type="checkbox" id="th" ${chat.hands ? 'checked' : ''}> Mãos livres</label>
        <label class="tg"><input type="checkbox" id="tt" ${chat.tts ? 'checked' : ''}> Voz do tutor</label>
        <label class="tg"><input type="checkbox" id="tp" ${chat.showPt ? 'checked' : ''}> Tradução</label>
      </div>
      <div id="log" class="chat-log"></div>
      <div id="status" class="hint" style="min-height:22px"></div>
      <div class="row" style="margin-top:6px">
        <button class="mic-big" id="mic" title="Falar" ${SR ? '' : 'disabled'}>🎤</button>
        <input class="txt" id="txt" placeholder="…ou digite em inglês" autocomplete="off" style="flex:1;min-width:160px">
        <button class="btn" id="send">Enviar</button>
      </div>
      ${SR ? '' : '<div class="hint">Seu navegador não tem reconhecimento de voz. Use Chrome ou Edge, ou digite.</div>'}
    </div>`;
  $('#sc').onchange = (e) => { chat.scen = e.target.value; newChat(); };
  $('#new').onclick = newChat;
  $('#th').onchange = (e) => { chat.hands = e.target.checked; };
  $('#tt').onchange = (e) => { chat.tts = e.target.checked; if (!chat.tts) stopAudio(); };
  $('#tp').onchange = (e) => { chat.showPt = e.target.checked; renderLog(); };
  $('#mic').onclick = () => (chat.rec ? chat.rec.stop() : listenOnce());
  $('#send').onclick = () => { const v = $('#txt').value.trim(); if (v) { $('#txt').value = ''; sendUser(v); } };
  $('#txt').onkeydown = (e) => { if (e.key === 'Enter') { e.stopPropagation(); $('#send').click(); } };
  if (!chat.log.length) newChat(); else renderLog();
}

function setStatus(t) { const s = $('#status'); if (s) s.textContent = t || ''; }

function newChat() {
  stopSpeech(); chat.msgs = []; chat.log = []; chat.busy = false; renderLog();
  sendToAI('[Start the conversation: greet the student and ask your first question. The student has not said anything yet.]', true);
}

function chatSystem() {
  return `You are a warm, patient English tutor having a SPOKEN conversation with a Brazilian Portuguese speaker. Role-play scenario: ${SCENARIOS[chat.scen][1]}
Student CEFR level: ${S.level}. ${cefrGuide(S.level)}
Rules: reply in English with 1-3 SHORT sentences (they will be read aloud) and end with a question that keeps the dialogue going. Stay in character.
Evaluate the student's LAST message: if it has grammar/word-choice mistakes, give the corrected sentence and a very short explanation in Brazilian Portuguese. Ignore capitalization/punctuation and speech-recognition artifacts. If it is fine, leave correction and explain empty.
Respond ONLY with JSON (no fences): {"reply":"your English reply","pt":"Portuguese translation of your reply","correction":"corrected student sentence or empty string","explain":"short Portuguese hint about the rule broken, WITHOUT writing the corrected sentence, or empty string"}`;
}

async function sendUser(text) {
  if (chat.busy) return;
  chat.log.push({ role: 'user', text }); renderLog();
  await sendToAI(text, false);
}

async function sendToAI(userText, silentStart) {
  chat.busy = true; stopListen(true); setStatus('🤔 O tutor está pensando…');
  const history = [...chat.msgs, { role: 'user', content: userText }].slice(-14);
  while (history.length > 1 && history[0].role !== 'user') history.shift(); // todos os provedores exigem começar por "user"
  try {
    const raw = await AI.ask(chatSystem(), history, 600);
    if (!chat.active) return;
    let j; try { j = AI.parse(raw); } catch { j = { reply: raw.trim(), pt: '', correction: '', explain: '' }; }
    chat.msgs = [...history, { role: 'assistant', content: JSON.stringify(j) }];
    if (!silentStart) {
      const last = [...chat.log].reverse().find((m) => m.role === 'user');
      if (last) { last.corr = (j.correction || '').trim(); last.expl = (j.explain || '').trim(); }
      if (last?.corr && String(norm(last.corr)) !== String(norm(last.text))) logError('chat', { q: `Corrija a frase: “${last.text}”`, given: last.text, right: last.corr, why: last.expl });
      addXP(5);
      updateChips();
    }
    chat.log.push({ role: 'ai', text: String(j.reply || ''), pt: String(j.pt || '') });
    chat.busy = false; renderLog(); setStatus('');
    afterReply(String(j.reply || ''));
  } catch (err) {
    chat.busy = false;
    if (!chat.active) return;
    setStatus('⚠️ ' + err.message);
  }
}

function afterReply(text) {
  const next = () => { if (chat.active && chat.hands && SR && !chat.busy) listenOnce(); };
  if (chat.tts && text) { setStatus('🔊 Tutor falando…'); speak(text, false, () => { setStatus(''); next(); }); }
  else next();
}

function renderLog() {
  const box = $('#log'); if (!box) return;
  box.innerHTML = chat.log.map((m, i) => m.role === 'ai'
    ? `<div class="msg ai"><div class="bub"><div>${esc(m.text)}</div>${chat.showPt && m.pt ? `<div class="tr">${esc(m.pt)}</div>` : ''}
        <button class="icon-btn mini" data-r="${i}" title="Ouvir de novo">🔊</button><button class="icon-btn mini" data-rs="${i}" title="Devagar">🐢</button></div></div>`
    : `<div class="msg me"><div class="bub"><div>${esc(m.text)}</div>
        ${m.corr ? `<div class="corr">${m.solved ? `✅ <b>Isso mesmo!</b> ${esc(m.corr)}` : m.shown ? `✏️ <b>Forma correta:</b> ${esc(m.corr)}` : '✏️ <b>Quase!</b> Tente corrigir sua frase.'}${m.expl ? `<div class="ex">${esc(m.expl)}</div>` : ''}${m.solved || m.shown ? '' : `<div class="retry" data-i="${i}">${m.tries ? '<div class="ex">Ainda não. Tente mais uma vez.</div>' : ''}<input class="txt" value="${esc(m.attempt || '')}" placeholder="Reescreva em inglês…" autocomplete="off" spellcheck="false"><button class="icon-btn mini" data-a="check">Conferir</button><button class="icon-btn mini" data-a="show">Ver resposta</button></div>`}</div>` : m.corr === '' ? '<div class="good">✅ Perfeito!</div>' : ''}</div></div>`).join('')
    + (chat.busy ? '<div class="msg ai"><div class="bub typing">• • •</div></div>' : '');
  box.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => speak(chat.log[b.dataset.r].text)));
  box.querySelectorAll('.retry').forEach((el) => {
    const m = chat.log[el.dataset.i];
    el.querySelector('[data-a=check]').onclick = () => {
      const v = el.querySelector('input').value.trim(); if (!v) return;
      m.tries = (m.tries || 0) + 1; m.attempt = v;
      if (String(norm(v)) === String(norm(m.corr))) { m.solved = true; fixError('chat', { q: `Corrija a frase: “${m.text}”`, right: m.corr }); addXP(3); updateChips(); }
      renderLog();
    };
    el.querySelector('[data-a=show]').onclick = () => { m.shown = true; renderLog(); };
    el.querySelector('input').onkeydown = (ev) => { if (ev.key === 'Enter') { ev.stopPropagation(); el.querySelector('[data-a=check]').click(); } };
  });
  box.querySelectorAll('[data-rs]').forEach((b) => (b.onclick = () => speak(chat.log[b.dataset.rs].text, true)));
  box.scrollTop = box.scrollHeight;
}

function listenOnce() {
  if (!SR || chat.rec || chat.busy) return;
  stopAudio();
  const mic = $('#mic'); if (!mic) return;
  const r = new SR(); chat.rec = r;
  r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 1;
  let finalText = '';
  mic.classList.add('rec'); setStatus('🎙️ Pode falar… (terminou? clique no 🎤 para enviar)');
  r.onresult = (ev) => {
    let t = ''; for (const res of ev.results) t += res[0].transcript;
    finalText = t; setStatus('🎙️ ' + t);
  };
  r.onerror = (ev) => {
    finalText = '';
    setStatus(ev.error === 'not-allowed' ? '⚠️ Permita o microfone no navegador.' : ev.error === 'no-speech' ? 'Não ouvi nada. Clique no 🎤 para tentar de novo.' : ev.error === 'aborted' ? '' : '⚠️ Erro no microfone: ' + ev.error);
  };
  r.onend = () => {
    chat.rec = null; const m = $('#mic'); if (m) m.classList.remove('rec');
    if (finalText.trim() && chat.active) sendUser(finalText.trim());
  };
  try { r.start(); } catch { chat.rec = null; }
}
function stopListen(silent) {
  if (chat.rec) { const r = chat.rec; r.onend = () => { chat.rec = null; const m = $('#mic'); if (m) m.classList.remove('rec'); }; try { r.abort(); } catch {} chat.rec = null; }
  if (!silent) setStatus('');
}
