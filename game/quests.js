/* ===== Missões do jogo =====
   Cada missão tem:
   - lv: nível CEFR (define quando desbloqueia: personagem nível 1→A1, 2→A2, 3→B1, 4→B2, 5→C1)
   - goals: objetivos que o jogador cumpre conversando (a IA avalia quais já foram atingidos)
   - script: versão OFFLINE (sem IA): passos de múltipla escolha com explicação do erro  */
const QUESTS = {
  /* ================= ESCRITÓRIO ================= */
  o1: {
    world: 'office', lv: 'A1', npc: 'rita', title: 'Primeiro dia: recepção',
    role: 'Rita, a friendly receptionist at the software company TechNova',
    scene: 'It is the learner\'s first day at TechNova. The learner is at the reception desk. The manager is Ms. Carter.',
    goals: ['Say hello and tell your name', 'Say who you are here to see (Ms. Carter)', 'Ask where her office is'],
    goalsPt: ['Cumprimentar e dizer seu nome', 'Dizer quem você veio ver (Ms. Carter)', 'Perguntar onde fica a sala dela'],
    hints: ['Hello, my name is …', 'I am here to see …', 'Where is …, please?'],
    script: [
      { npc: 'Good morning! Welcome to TechNova. What is your name?', options: [
        { t: 'My name is Ana.', ok: 1 },
        { t: 'I am name Ana.', why: 'Em inglês dizemos "My name is Ana" ou "I am Ana". Não misturamos as duas formas.' },
        { t: 'Me call Ana.', why: '"Me call" não existe. Use "My name is…" ou "I\'m…".' }] },
      { npc: 'Nice to meet you! Who are you here to see?', options: [
        { t: 'I am here to see Ms. Carter.', ok: 1 },
        { t: 'I am here for see Ms. Carter.', why: 'Depois de "to" usamos o verbo base: "to see". "For see" está errado.' },
        { t: 'I here to see Ms. Carter.', why: 'Falta o verbo to be: "I am here…".' }] },
      { npc: 'Great! She is waiting for you.', options: [
        { t: 'Where is her office, please?', ok: 1 },
        { t: 'Where her office is?', why: 'Em perguntas o verbo vem antes do sujeito: "Where is her office?".' },
        { t: 'Where are her office?', why: '"Office" é singular, então usamos "is", não "are".' }] },
    ],
  },
  o2: {
    world: 'office', lv: 'A2', npc: 'sam', title: 'Notebook com problema',
    role: 'Sam, a patient IT support technician',
    scene: 'The learner\'s laptop will not turn on. The learner visits the IT desk. Fixing it takes two days, but a temporary laptop may be available.',
    goals: ['Explain the problem (the laptop does not turn on)', 'Say when it started (use the past tense)', 'Politely ask for a temporary laptop'],
    goalsPt: ['Explicar o problema (o notebook não liga)', 'Dizer quando começou (passado)', 'Pedir educadamente um notebook temporário'],
    hints: ['My laptop doesn\'t …', 'It stopped working …', 'Could I have …, please?'],
    script: [
      { npc: 'IT Support, Sam speaking. What is the problem?', options: [
        { t: 'My laptop doesn\'t turn on.', ok: 1 },
        { t: 'My laptop not turn on.', why: 'O presente simples negativo precisa de auxiliar: "doesn\'t turn on".' },
        { t: 'My laptop don\'t turn on.', why: 'Com "laptop" (it) usamos "doesn\'t", não "don\'t".' }] },
      { npc: 'I see. When did it start?', options: [
        { t: 'It stopped working this morning.', ok: 1 },
        { t: 'It stops working yesterday.', why: '"Yesterday"/"this morning" pedem passado simples: "stopped".' },
        { t: 'It was stop working this morning.', why: 'Não misture "was" com verbo base. Passado simples: "stopped working".' }] },
      { npc: 'I can fix it, but it takes two days.', options: [
        { t: 'Could I have a temporary laptop, please?', ok: 1 },
        { t: 'I can to have a temporary laptop?', why: 'Depois de "can" não usamos "to". Para pedir, "Could I…?" é mais educado.' },
        { t: 'Give me a laptop now.', why: 'Gramaticalmente ok, mas é rude. No trabalho use "Could I…, please?".' }] },
    ],
  },
  o3: {
    world: 'office', lv: 'B1', npc: 'carter', title: 'Servidor fora do ar',
    role: 'Ms. Carter, a busy but fair engineering manager',
    scene: 'The company\'s main server has been down since 9 a.m. and customers cannot log in. The learner (an engineer) must report the incident to the manager.',
    goals: ['Report the problem and its impact (use "since" / present perfect)', 'Say what you have already done (present perfect)', 'Give an estimated time and promise updates'],
    goalsPt: ['Relatar o problema e o impacto (since / present perfect)', 'Dizer o que já fez (present perfect)', 'Dar uma estimativa de tempo e prometer atualizações'],
    hints: ['The server has been down since …', 'I have already …', 'It should be back in …, and I\'ll keep you updated.'],
    script: [
      { npc: 'You look worried. What is going on?', options: [
        { t: 'The main server has been down since 9 a.m., so customers can\'t log in.', ok: 1 },
        { t: 'The main server is down since 9 a.m.', why: 'Com "since" usamos present perfect: "has been down since…".' },
        { t: 'The main server was down since 9 a.m.', why: '"Since" + ponto no tempo pede present perfect, não passado simples.' }] },
      { npc: 'Have you done anything about it?', options: [
        { t: 'Yes, I have restarted it twice and I have contacted the cloud provider.', ok: 1 },
        { t: 'Yes, I have restart it twice.', why: 'Present perfect usa o particípio: "have restarted".' },
        { t: 'Yes, I restarted it two times and contact the provider.', why: 'Ação recente com resultado agora → present perfect. E "contact" precisa de "have contacted".' }] },
      { npc: 'When will it be fixed?', options: [
        { t: 'They say it should be back within two hours, and I\'ll keep you updated.', ok: 1 },
        { t: 'They say it will be back in two hours ago.', why: '"Ago" é só para passado. Para futuro use "in two hours" ou "within two hours".' },
        { t: 'I keep you updated.', why: 'Promessa feita na hora → "I\'ll keep you updated" (will).' }] },
    ],
  },
  o4: {
    world: 'office', lv: 'B2', npc: 'lee', title: 'Cliente furioso (call de incidente)',
    role: 'Mr. Lee, an angry but reasonable client whose business lost money during an outage',
    scene: 'Incident call. The client lost thousands because of a system outage caused by a routine update filling the disk. The learner is the engineer who must handle the call.',
    goals: ['Apologise and take responsibility diplomatically (use a third conditional)', 'Explain the root cause and the fix (use passive voice)', 'Propose compensation and a timeline, and ask for confirmation'],
    goalsPt: ['Pedir desculpas e assumir responsabilidade (3ª condicional)', 'Explicar a causa e a correção (voz passiva)', 'Propor compensação e prazo, pedindo confirmação'],
    hints: ['Had we …, we would have …', 'It has been fixed / is being set up', 'We would like to offer …, if that works for you.'],
    script: [
      { npc: 'This outage cost us thousands. How could this happen?', options: [
        { t: 'I sincerely apologise. Had we monitored the disk more closely, we would have prevented it.', ok: 1 },
        { t: 'Sorry. If we monitored the disk, we would prevent it.', why: 'Situação passada irreal → 3ª condicional: "Had we monitored… we would have prevented".' },
        { t: 'I apologise, but it is not only our fault.', why: 'Soa defensivo. Em uma crise, assuma a responsabilidade com clareza primeiro.' }] },
      { npc: 'What exactly went wrong?', options: [
        { t: 'A routine update filled the disk, which caused the database to crash. It has since been fixed, and extra alerts are being set up.', ok: 1 },
        { t: 'A routine update was filled the disk and the database crash. The problem fix.', why: 'Faltam estruturas: "filled the disk" (ativa) e "has been fixed" (passiva perfeita).' },
        { t: 'The problem fixing and alerts setting up.', why: 'Voz passiva exige be + particípio: "has been fixed", "are being set up".' }] },
      { npc: 'And what will you do to compensate us?', options: [
        { t: 'We would like to offer a service credit, and we will send a full report by Friday, if that works for you.', ok: 1 },
        { t: 'We want offer you credit and we send report Friday.', why: '"Want" pede "to": "want to offer"; e em negociação prefira "We would like to…".' },
        { t: 'We offer credit, unless you don\'t accept.', why: '"Unless" já é negativo: "unless you accept". Além disso, soa agressivo.' }] },
    ],
  },
  o5: {
    world: 'office', lv: 'C1', npc: 'hayes', title: 'Prazo impossível (com diplomacia)',
    role: 'Director Hayes, a demanding executive who respects well-argued pushback',
    scene: 'The director demands that a risky data migration be completed by Monday. The learner must push back diplomatically using formal, hedged language and propose an alternative.',
    goals: ['Acknowledge the urgency and soften your pushback (hedging)', 'Justify the risk using formal structures (inversion or formal conditional)', 'Propose a phased alternative with a condition (provided that / as long as)'],
    goalsPt: ['Reconhecer a urgência e suavizar a discordância (hedging)', 'Justificar o risco com estruturas formais (inversão/condicional formal)', 'Propor alternativa em fases com condição (provided that)'],
    hints: ['I appreciate the urgency; that said, I\'m concerned…', 'Were we to rush it… / Not only would…', 'I\'d suggest…, provided that…'],
    script: [
      { npc: 'I need this migration done by Monday. No excuses.', options: [
        { t: 'I appreciate the urgency, and I\'d like to deliver on it. That said, I\'m concerned a Monday deadline would compromise the quality.', ok: 1 },
        { t: 'I can\'t do it by Monday, it\'s impossible.', why: 'Gramática ok, mas no C1 o registro importa: suavize (hedging) e justifique em vez de negar seco.' },
        { t: 'I appreciate the urgency, but would be impossible do it.', why: 'Falta sujeito e "to": "it would be impossible to do it".' }] },
      { npc: 'Why? Be specific.', options: [
        { t: 'Were we to rush it, we would risk data loss; not only would customers be affected, but the audit would also fail.', ok: 1 },
        { t: 'If we rush, we will risk lose data, and also customers are affected.', why: '"Risk" + gerúndio: "risk losing". Para formal/hipotético use "Were we to rush…" e inversão após "not only".' },
        { t: 'Had we rush it, data would lost.', why: '"Had" exige particípio e é para o passado. Para o futuro formal: "Were we to rush…".' }] },
      { npc: 'So what do you propose?', options: [
        { t: 'I\'d suggest a phased rollout, starting with non-critical systems on Monday and a full cutover by Thursday, provided that testing goes smoothly.', ok: 1 },
        { t: 'I suggest to do a phased rollout, supposing the testing is okay.', why: '"Suggest" + gerúndio/that-clause ("suggest doing"). E "provided that" soa mais profissional que "supposing".' },
        { t: 'We do a phased rollout. If testing will go well.', why: 'Após "if" não usamos "will". Prefira "provided that testing goes smoothly".' }] },
    ],
  },

  /* ================= RPG ================= */
  r1: {
    world: 'rpg', lv: 'A1', npc: 'baker', title: 'Comprar pão no mercado',
    role: 'Tom, a cheerful baker at the village market',
    scene: 'The learner is a traveler buying bread at a medieval village market. Bread costs three silver coins.',
    goals: ['Greet and ask for some bread', 'Ask the price', 'Pay politely and say thank you'],
    goalsPt: ['Cumprimentar e pedir pão', 'Perguntar o preço', 'Pagar com educação e agradecer'],
    hints: ['Hello! I want some bread, please.', 'How much is it?', 'Here you are. Thank you!'],
    script: [
      { npc: 'Hello, traveler! What do you want?', options: [
        { t: 'I want some bread, please.', ok: 1 },
        { t: 'I want a bread, please.', why: '"Bread" é incontável: use "some bread" ou "a loaf of bread".' },
        { t: 'I want bread please you.', why: 'Ordem estranha. "Please" fica no início ou no fim da frase, sem "you".' }] },
      { npc: 'Of course! Here you are.', options: [
        { t: 'How much is it?', ok: 1 },
        { t: 'How much it is?', why: 'Em perguntas o verbo vem antes do sujeito: "How much is it?".' },
        { t: 'How many is it?', why: '"How many" é para contáveis. Para preço usamos "How much".' }] },
      { npc: 'Three silver coins.', options: [
        { t: 'Here you are. Thank you!', ok: 1 },
        { t: 'Here you is. Thank you!', why: 'Com "you" usamos "are": "Here you are".' },
        { t: 'Take it. Thanks.', why: 'Se entende, mas é seco. "Here you are. Thank you!" é mais educado.' }] },
    ],
  },
  r2: {
    world: 'rpg', lv: 'A2', npc: 'inn', title: 'Um quarto na estalagem',
    role: 'Marta, the friendly innkeeper of the Golden Dragon Inn',
    scene: 'The learner arrives tired at an inn. A room costs 20 gold coins per night, breakfast is included.',
    goals: ['Ask if there is a room for tonight', 'Ask if breakfast is included', 'Say how many nights you will stay (use will / going to)'],
    goalsPt: ['Perguntar se há quarto para hoje', 'Perguntar se o café da manhã está incluso', 'Dizer quantas noites ficará (will / going to)'],
    hints: ['Do you have a room for …?', 'Is breakfast …?', 'I\'ll stay for … nights.'],
    script: [
      { npc: 'Welcome to the Golden Dragon Inn! How can I help?', options: [
        { t: 'Do you have a room for tonight?', ok: 1 },
        { t: 'Have you a room for tonight?', why: 'No inglês atual usamos "Do you have…?".' },
        { t: 'Are there a room for tonight?', why: '"Room" é singular. A forma natural é "Do you have a room…?" (ou "Is there a room…?").' }] },
      { npc: 'Yes! It is 20 gold coins per night.', options: [
        { t: 'Is breakfast included?', ok: 1 },
        { t: 'Is breakfast include?', why: 'Voz passiva: "is included" (particípio).' },
        { t: 'Does breakfast included?', why: 'Não misture "does" com particípio. Passiva: "Is breakfast included?".' }] },
      { npc: 'Yes, breakfast is included. How long will you stay?', options: [
        { t: 'I\'ll stay for three nights.', ok: 1 },
        { t: 'I stay three nights.', why: 'Decisão/plano → "I\'ll stay" ou "I\'m going to stay".' },
        { t: 'I will staying three nights.', why: '"Will" + verbo base: "will stay".' }] },
    ],
  },
  r3: {
    world: 'rpg', lv: 'B1', npc: 'guild', title: 'Missão da guilda: negociar a recompensa',
    role: 'Guildmaster Brenna, a practical and tough negotiator',
    scene: 'A dragon is attacking nearby villages. The guild offers 500 gold to slay it and bring back its tooth before the full moon. The learner is an adventurer who wants more money.',
    goals: ['Ask politely for more details about the job (indirect question)', 'Negotiate a higher reward (should / if-clause)', 'Confirm what you have to do and the deadline (have to / must)'],
    goalsPt: ['Pedir detalhes com educação (pergunta indireta)', 'Negociar recompensa maior (should / if)', 'Confirmar o que precisa fazer e o prazo (have to / must)'],
    hints: ['Could you tell me more about what I would have to do?', 'I think we should agree on … gold.', 'So I have to … before …, right?'],
    script: [
      { npc: 'A dragon has been attacking nearby villages. Are you interested in the job?', options: [
        { t: 'That sounds dangerous. Could you tell me more about what I would have to do?', ok: 1 },
        { t: 'That sounds danger. Can you say me more?', why: 'Adjetivo: "dangerous". E é "tell me", não "say me".' },
        { t: 'Could you tell me more about what do I have to do?', why: 'Pergunta indireta mantém a ordem afirmativa: "what I would have to do".' }] },
      { npc: 'You will slay the beast and bring back its tooth. We pay 500 gold.', options: [
        { t: 'Considering the risk, I think we should agree on 800 gold.', ok: 1 },
        { t: 'I think you should to pay me 800 gold.', why: '"Should" + verbo base, sem "to".' },
        { t: 'If you will pay 800, I accept.', why: 'Após "if" no condicional real usamos presente: "If you pay 800, I\'ll accept".' }] },
      { npc: 'Fine, 700. But you must be back before the full moon.', options: [
        { t: 'Deal. So I have to bring the tooth back before the full moon, right?', ok: 1 },
        { t: 'Deal. So I must to bring the tooth back before the full moon.', why: '"Must" + verbo base, sem "to".' },
        { t: 'Deal. So I have bring the tooth back.', why: 'Obrigação: "have to bring" — falta o "to".' }] },
    ],
  },
  r4: {
    world: 'rpg', lv: 'B2', npc: 'guard2', title: 'Convencer o guarda do portão',
    role: 'Gareth, a stubborn but fair gate guard',
    scene: 'The castle gate closes at sunset. The learner carries an urgent message for the king and must persuade the guard to let them in at night.',
    goals: ['Explain the urgency using a passive modal (must be delivered)', 'Acknowledge his position and use a second conditional (if I were in your position)', 'Politely ask him to ask his captain for an exception (Would you mind…?)'],
    goalsPt: ['Explicar a urgência (passiva com modal)', 'Reconhecer a posição dele com 2ª condicional', 'Pedir educadamente que consulte o capitão (Would you mind…?)'],
    hints: ['…a message that must be delivered tonight', 'If I were in your position, I\'d …', 'Would you mind asking…?'],
    script: [
      { npc: 'The gate is closed after sunset. Come back tomorrow.', options: [
        { t: 'I\'m afraid it can\'t wait. I\'m carrying an urgent message that must be delivered to the king tonight.', ok: 1 },
        { t: 'I afraid it can\'t wait. I carry a message that must deliver to the king.', why: '"I\'m afraid" (to be) e passiva com modal: "must be delivered".' },
        { t: 'It can\'t wait. The message must be deliver tonight.', why: 'Passiva com modal usa particípio: "must be delivered".' }] },
      { npc: 'Orders are orders. If I open it, I could lose my job.', options: [
        { t: 'I understand, and if I were in your position I\'d be cautious too. However, the kingdom might be in danger if the message arrives late.', ok: 1 },
        { t: 'If I was you position, I\'d be careful too.', why: 'É "in your position" e, em registro formal, "if I were".' },
        { t: 'I understand, but the kingdom will be danger if message arrives late.', why: 'É "in danger" e "the message"; incerteza → "might be in danger".' }] },
      { npc: 'What do you want from me, then?', options: [
        { t: 'Would you mind asking your captain to make an exception? I\'d be extremely grateful.', ok: 1 },
        { t: 'Do you mind to ask your captain make an exception?', why: '"Would you mind asking…" (gerúndio) e "to make".' },
        { t: 'Ask your captain make an exception, I will be grateful.', why: 'Imperativo seco e sem "to". Em negociação use pedido indireto e educado.' }] },
    ],
  },
  r5: {
    world: 'rpg', lv: 'C1', npc: 'king2', title: 'Diplomacia com o rei',
    role: 'King Alaric, a wary monarch who values eloquence and sincerity',
    scene: 'After a long war, the learner is an ambassador proposing a peace treaty and open trade routes to a suspicious king.',
    goals: ['Open diplomatically and acknowledge his reservations (nuanced register)', 'Propose terms with a formal conditional (Should you agree…, we would…)', 'Close by securing a commitment without pressuring (Might I suggest…)'],
    goalsPt: ['Abrir com diplomacia reconhecendo as reservas dele', 'Propor termos com condicional formal (Should you agree…)', 'Encerrar garantindo compromisso sem pressionar'],
    hints: ['I fully understand your reservations. Nevertheless…', 'Should you agree to…, we would in turn…', 'Might I suggest we reconvene…?'],
    script: [
      { npc: 'Why should I trust the people of your realm after the last war?', options: [
        { t: 'Your Majesty, I fully understand your reservations. Nevertheless, it is precisely because of that history that peace is worth pursuing.', ok: 1 },
        { t: 'Your Majesty, I understand you reservations. But the peace is worth to pursue.', why: '"Your" (posse), "peace" sem artigo e "worth pursuing" (gerúndio).' },
        { t: 'Because we are good people and we want peace now.', why: 'Gramática ok, mas falta o registro diplomático esperado no C1 (reconhecer, contrapor, argumentar).' }] },
      { npc: 'And what exactly are you offering?', options: [
        { t: 'Should you agree to open the trade routes, we would in turn guarantee the safety of your borders, so long as both sides honour the terms.', ok: 1 },
        { t: 'If you will agree to open trade routes, we guaranteed your borders.', why: 'Evite "if + will" e use "would guarantee". Formal: "Should you agree…".' },
        { t: 'Had you agree to open trade routes, we guarantee your borders.', why: '"Had" exige particípio e se refere ao passado. Para futuro formal: "Should you agree".' }] },
      { npc: 'I will think about it.', options: [
        { t: 'That is all I ask, Your Majesty. Might I suggest we reconvene at your earliest convenience?', ok: 1 },
        { t: 'That is all I ask. I want that we meet again soon.', why: '"Want that" não existe. Prefira "I\'d like us to meet…" ou, no C1, "Might I suggest…?".' },
        { t: 'That is all I ask. We meet again when you like.', why: 'Soa vago e quase como ordem. Prefira uma sugestão diplomática.' }] },
    ],
  },
};

/* ===== Conversas curtas de apresentação (A1) ===== */
QUESTS.om1 = {
  world: 'office', lv: 'A1', npc: 'tom', title: 'Conhecer o Tom (estagiário)',
  role: 'Tom, a shy new intern at TechNova',
  scene: 'Tom is new at the company and wants to meet the learner. He offers the learner a coffee.',
  goals: ['Say hello and say your name', 'Answer politely about the coffee'],
  goalsPt: ['Cumprimentar e dizer seu nome', 'Responder educadamente sobre o café'],
  hints: ['Nice to meet you. I\'m …', 'Yes, please. / No, thank you.'],
  script: [
    { npc: 'Hi! I\'m Tom. I\'m the new intern. What\'s your name?', options: [
      { t: 'Nice to meet you, Tom. I\'m Ana.', ok: 1 },
      { t: 'Nice to meet you, Tom. Me Ana.', why: 'Falta o verbo: "I\'m Ana" (I am Ana).' },
      { t: 'Nice meet you. I\'m Ana.', why: 'É "Nice to meet you" — falta o "to".' }] },
    { npc: 'Do you want a coffee?', options: [
      { t: 'Yes, please.', ok: 1 },
      { t: 'Yes, I want.', why: 'Respostas curtas: "Yes, please." ou "Yes, I do." Falta o "do".' },
      { t: 'Yes, thank.', why: 'É "thank you" ou "thanks".' }] },
  ],
};
QUESTS.rm1 = {
  world: 'rpg', lv: 'A1', npc: 'guard', title: 'Falar com o guarda Gareth',
  role: 'Gareth, a friendly gate guard (speak very simply)',
  scene: 'The guard greets the traveler and asks where the traveler is going. The castle is straight ahead.',
  goals: ['Greet the guard', 'Say where you are going (to the castle)'],
  goalsPt: ['Cumprimentar o guarda', 'Dizer aonde você vai (ao castelo)'],
  hints: ['Hello! / Good morning!', 'I am going to the castle.'],
  script: [
    { npc: 'Hello, traveler!', options: [
      { t: 'Hello! Good morning.', ok: 1 },
      { t: 'Hello! Good night.', why: '"Good night" é despedida (ou para dormir). Ao chegar de dia: "Good morning/afternoon".' },
      { t: 'Hi, you are guard?', why: 'Faltou o artigo e a ordem: "Are you the guard?" Mas aqui basta cumprimentar.' }] },
    { npc: 'Where are you going?', options: [
      { t: 'I am going to the castle.', ok: 1 },
      { t: 'I go at the castle.', why: 'Para destino usamos "to": "going to the castle".' },
      { t: 'I am going to castle.', why: 'Falta o artigo: "to the castle".' }] },
  ],
};
