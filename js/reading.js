'use strict';
/* ===== Leitura graduada: textos curtos com perguntas de interpretação ===== */
const Q = (q, answer, ...options) => ({ q, options, answer });
const READINGS = [
  { id: 'a1-meet', level: 'A1', title: 'Meet Julia', text: 'Hi! My name is Julia. I am twenty-five years old. I am from Recife, in Brazil. I am a nurse. I have one brother. His name is Pedro. He is a student. We have a small dog. The dog is black and white. I like music and coffee.',
    qs: [Q('De onde é a Julia?', 1, 'Salvador', 'Recife', 'Lisboa'), Q('Qual é a profissão dela?', 0, 'Enfermeira', 'Professora', 'Estudante'), Q('Quem é Pedro?', 2, 'O namorado', 'O cachorro', 'O irmão')] },
  { id: 'a1-day', level: 'A1', title: "Tom's day", text: 'Tom gets up at six o’clock. He eats bread and drinks milk. He goes to work by bus. He works in a supermarket. He has lunch at noon. In the evening, he cooks dinner and watches TV. He goes to bed at ten. On Sunday, he does not work. He plays football with his friends.',
    qs: [Q('Como Tom vai ao trabalho?', 0, 'De ônibus', 'De carro', 'A pé'), Q('Onde ele trabalha?', 2, 'Num hospital', 'Numa escola', 'Num supermercado'), Q('O que ele faz no domingo?', 1, 'Trabalha', 'Joga futebol', 'Cozinha o dia todo')] },
  { id: 'a2-trip', level: 'A2', title: 'A weekend in the mountains', text: 'Last weekend, Carla and her friends went to the mountains. They left early on Saturday morning, but the traffic was terrible and they arrived late. It was raining, so they stayed inside and played cards. On Sunday the weather was better. They walked to a waterfall and took many photos. Carla was tired on Monday, but she said it was worth it. Next time, they are going to take the train.',
    qs: [Q('Por que chegaram tarde?', 1, 'O carro quebrou', 'O trânsito estava ruim', 'Acordaram tarde'), Q('O que fizeram no sábado?', 0, 'Jogaram cartas', 'Foram à cachoeira', 'Pegaram o trem'), Q('O que vão fazer na próxima vez?', 2, 'Ir de carro', 'Ficar em casa', 'Ir de trem')] },
  { id: 'a2-flat', level: 'A2', title: 'Looking for a flat', text: 'Daniel is looking for a new flat. His old one is too small and too far from his office. Yesterday he saw two places. The first flat was bigger and cheaper, but it was very noisy. The second one was more expensive, but it was quiet and close to the station. Daniel thinks the second flat is better because he often works from home.',
    qs: [Q('Por que Daniel quer se mudar?', 0, 'O apartamento é pequeno e longe', 'O aluguel aumentou', 'Os vizinhos reclamam'), Q('Qual era o problema do primeiro?', 2, 'Era caro', 'Era pequeno', 'Era muito barulhento'), Q('Por que ele prefere o segundo?', 1, 'É mais barato', 'É silencioso e ele trabalha em casa', 'É maior')] },
  { id: 'b1-job', level: 'B1', title: 'A change of career', text: 'For eight years, Renata worked in a bank. She used to earn a good salary, but she never felt excited about her job. Two years ago, she started taking a baking course on Saturdays, just for fun. Her colleagues loved the cakes she brought to the office, and some of them began to order them. When the orders became too many, she had to make a decision. Renata left the bank and opened a small bakery. She admits that she works harder now and has earned less money so far, but she says she has never been happier.',
    qs: [Q('O que Renata sentia no banco?', 1, 'Que ganhava mal', 'Falta de entusiasmo', 'Medo de ser demitida'), Q('O que a levou a decidir?', 0, 'Os pedidos ficaram muitos', 'O banco fechou', 'Um curso no exterior'), Q('Como está a situação agora?', 2, 'Trabalha menos e ganha mais', 'Quer voltar ao banco', 'Trabalha mais, ganha menos e está feliz')] },
  { id: 'b1-habits', level: 'B1', title: 'Small habits', text: 'Many people try to change their lives all at once: they decide to exercise every day, read more and sleep earlier, all in the same week. Most of them give up quickly. Researchers who study habits suggest starting with something so small that it feels almost silly, such as reading one page a night. Once the action has become automatic, it can be increased. They also recommend linking a new habit to something you already do. For example, you might review five English words while you are waiting for your coffee.',
    qs: [Q('Por que muitos desistem?', 0, 'Tentam mudar tudo de uma vez', 'Não têm dinheiro', 'Dormem cedo demais'), Q('O que os pesquisadores sugerem?', 2, 'Metas grandes', 'Esperar o ano novo', 'Começar com algo bem pequeno'), Q('Qual é o exemplo de ligar um hábito a outro?', 1, 'Ler antes de correr', 'Revisar palavras enquanto espera o café', 'Estudar só no fim de semana')] },
  { id: 'b2-remote', level: 'B2', title: 'The office, reconsidered', text: 'When companies first allowed staff to work from home, many managers feared that productivity would collapse. In most cases, it did not. What did suffer, however, was something harder to measure: the informal conversations through which newcomers learn how things are actually done. Several firms have since adopted a hybrid model, asking employees to come in two or three days a week. Critics argue that if people are only going to sit on video calls at their desks, the journey is pointless. Supporters reply that the problem is not the office itself but how the days spent there are planned.',
    qs: [Q('O que os gerentes temiam?', 0, 'Queda de produtividade', 'Aumento de custos', 'Falta de espaço'), Q('O que de fato foi prejudicado?', 2, 'Os salários', 'As videochamadas', 'O aprendizado informal dos novatos'), Q('O que dizem os defensores do modelo híbrido?', 1, 'O escritório é o problema', 'É preciso planejar melhor os dias presenciais', 'Todos deveriam ficar em casa')] },
  { id: 'b2-city', level: 'B2', title: 'Cars or people?', text: 'A few years ago, the mayor of a mid-sized city proposed closing the main avenue to cars on weekends. Shop owners were strongly opposed, convinced that their customers would disappear. The trial went ahead despite their objections. Within six months, foot traffic had risen considerably, and cafés that had been struggling were putting tables on the pavement. Not everyone benefited: a garage near the avenue lost much of its business. The city has now made the change permanent, although it has promised to support the businesses that were affected.',
    qs: [Q('Por que os lojistas eram contra?', 1, 'O barulho', 'Temiam perder clientes', 'O custo das obras'), Q('O que aconteceu em seis meses?', 0, 'Mais gente circulando a pé', 'Os cafés fecharam', 'O prefeito desistiu'), Q('Quem saiu prejudicado?', 2, 'Os pedestres', 'Os cafés', 'Uma oficina/estacionamento perto da avenida')] },
  { id: 'c1-attention', level: 'C1', title: 'The economics of attention', text: 'It is often said that if a service is free, the user is the product. The phrase is memorable but slightly misleading. What is actually being sold is not the person but a measurable slice of their attention, together with predictions about what they might do with it. This distinction matters, for it explains why platforms are rewarded less for making users content than for making them return. Rarely do the two coincide as neatly as their designers claim. Were regulators to focus on engagement metrics rather than on data alone, they might come closer to the root of the problem.',
    qs: [Q('Segundo o autor, o que é vendido?', 1, 'A própria pessoa', 'Uma fatia mensurável da atenção', 'O aplicativo'), Q('As plataformas são recompensadas principalmente por…', 0, 'fazer o usuário voltar', 'deixar o usuário satisfeito', 'cobrar assinatura'), Q('O que o autor sugere aos reguladores?', 2, 'Ignorar os dados', 'Proibir serviços gratuitos', 'Olhar as métricas de engajamento, não só os dados')] },
  { id: 'c1-language', level: 'C1', title: 'On sounding fluent', text: 'Learners frequently equate fluency with speed, yet the speakers we find most articulate are seldom the fastest. What distinguishes them is their command of the small devices that buy time and signal intent: “that said”, “if anything”, “I take your point, but”. Such expressions carry little information, but they soften disagreement and let the listener anticipate where a sentence is heading. Far from being mere padding, they are what allows a conversation to stay courteous while remaining honest. Acquiring them takes less a dictionary than an ear.',
    qs: [Q('Qual equívoco o texto aponta?', 0, 'Achar que fluência é velocidade', 'Achar que gramática não importa', 'Achar que sotaque é erro'), Q('Para que servem expressões como “that said”?', 2, 'Para dar muita informação', 'Para encerrar a conversa', 'Para ganhar tempo, suavizar e sinalizar intenção'), Q('Como se adquirem, segundo o autor?', 1, 'Decorando o dicionário', 'Desenvolvendo o ouvido', 'Falando mais rápido')] },
];
const AI_READ_KEY = 'et.readings';

async function aiReading(topic, level) {
  const j = AI.parse(await AI.ask(`You write graded reading texts for Brazilian learners. CEFR level: ${level}. ${cefrGuide(level)} Respond ONLY with JSON: {"title":"English title","text":"80-180 words in English","qs":[{"q":"pergunta em português","options":["a","b","c"],"answer":0} x3]}`, [{ role: 'user', content: `Topic: ${topic}` }], 1400));
  const qs = (j.qs || []).filter((q) => q && q.q && Array.isArray(q.options) && q.answer >= 0 && q.answer < q.options.length);
  if (!j.text || qs.length < 2) throw new Error('O texto veio incompleto. Tente de novo.');
  const t = { id: 'x-' + Date.now(), level, title: '✨ ' + String(j.title || topic).slice(0, 60), text: String(j.text), qs };
  writeLS(AI_READ_KEY, [t, ...readLS(AI_READ_KEY)].slice(0, 30));
  return t;
}

function viewReading(id) {
  const all = [...readLS(AI_READ_KEY), ...COMMUNITY.reading, ...READINGS];
  const t = id && all.find((x) => x.id === id);
  if (t) return readText(t);
  main.innerHTML = `<h1>Leitura 📖</h1><p class="sub">Textos por nível com perguntas. Selecione uma palavra para traduzir e salvar no caderno.</p>
    <div class="card"><div class="row"><input class="txt" id="rd-topic" style="flex:1;min-width:180px" placeholder="Criar texto com IA sobre…"><button class="btn" id="rd-gen">✨ Criar (${S.level})</button></div><div class="hint" id="rd-msg"></div></div>
    <div class="grid">${all.sort((a, b) => Math.abs(levelIdx(a.level) - levelIdx(S.level)) - Math.abs(levelIdx(b.level) - levelIdx(S.level))).map((x) => `<div class="card"><b>${esc(x.title)}</b> <span class="badge ${x.level}">${x.level}</span><div class="hint">${S.read?.[x.id] != null ? `Melhor resultado: ${S.read[x.id]}%` : 'Ainda não lido'}</div><button class="btn sec" data-r="${x.id}">Ler</button></div>`).join('')}</div>`;
  main.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => go('reading', b.dataset.r)));
  $('#rd-gen').onclick = async () => {
    const topic = $('#rd-topic').value.trim(), msg = $('#rd-msg'), btn = $('#rd-gen');
    if (!topic) return (msg.textContent = 'Digite um assunto.');
    if (!AI.ready) return (msg.textContent = '⚠️ Conecte uma IA em Config para criar textos.');
    btn.disabled = true; msg.textContent = '⏳ Escrevendo…';
    try { const x = await aiReading(topic, S.level); if (btn.isConnected) go('reading', x.id); }
    catch (e) { msg.textContent = '⚠️ ' + e.message; btn.disabled = false; }
  };
}

function readText(t) {
  const answers = new Map();
  main.innerHTML = `<div class="row"><button class="btn ghost" id="rd-back">← Textos</button></div><h1 style="margin-top:12px">${esc(t.title)} <span class="badge ${t.level}">${t.level}</span></h1>
    <div class="card"><p class="reading">${esc(t.text)}</p><button class="icon-btn" id="rd-say">🔊 Ouvir</button> <button class="icon-btn" id="rd-slow">🐢 Devagar</button></div>
    <div class="card">${t.qs.map((q, k) => `<div style="margin-bottom:12px"><b>${k + 1}. ${esc(q.q)}</b>${q.options.map((o, i) => `<button class="opt" data-k="${k}" data-i="${i}">${esc(o)}</button>`).join('')}</div>`).join('')}<div id="rd-end"></div></div>`;
  $('#rd-back').onclick = () => go('reading');
  $('#rd-say').onclick = () => speak(t.text); $('#rd-slow').onclick = () => speak(t.text, true);
  main.querySelectorAll('.opt').forEach((b) => (b.onclick = () => {
    const k = +b.dataset.k, q = t.qs[k], ok = +b.dataset.i === +q.answer;
    main.querySelectorAll(`[data-k="${k}"]`).forEach((x) => { x.disabled = true; if (+x.dataset.i === +q.answer) x.classList.add('right'); });
    if (!ok) b.classList.add('wrong');
    answers.set(k, ok);
    { const info = { q: `${t.title}: ${q.q}`, right: q.options[q.answer], options: q.options }; if (ok) fixError('reading', info); else logError('reading', { ...info, given: q.options[b.dataset.i] }); }
    if (answers.size < t.qs.length) return;
    const hits = [...answers.values()].filter(Boolean).length, pct = Math.round((hits / t.qs.length) * 100);
    const first = S.read?.[t.id] == null;
    S.read = S.read || {}; S.read[t.id] = Math.max(pct, S.read[t.id] || 0); save();
    logEvent('reading', t.title, { score: pct });
    if (first) addXP(hits * 5);
    updateChips();
    const next = nextUnit(t.level);
    $('#rd-end').innerHTML = `<div class="feedback ${pct >= 60 ? 'ok' : 'almost'}"><b>${hits} de ${t.qs.length} certas</b>${pct >= 60 ? '' : 'Releia o texto e tente de novo.'}</div><div class="row" style="margin-top:8px"><button class="btn sec" id="rd-again">Tentar de novo</button><div class="spacer"></div>${next ? '<button class="btn" id="rd-next">Próxima unidade →</button>' : ''}</div>`;
    $('#rd-again').onclick = () => readText(t);
    if (next) $('#rd-next').onclick = () => next.open();
  }));
}
