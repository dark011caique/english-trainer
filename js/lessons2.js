/* Lições extras de gramática (A1–C1). Mesmo formato de data.js. */
LESSONS.push(
  /* ================= A1 ================= */
  {
    id: 'a1-there', level: 'A1', title: 'There is / There are',
    theory: `<p>Usamos <b>there is</b> (singular) e <b>there are</b> (plural) para dizer que algo <i>existe / há</i> em algum lugar.</p>
      <p><i>There is a book on the table.</i><br><i>There are two chairs in the room.</i></p>
      <p><b>Negativa:</b> there isn't / there aren't. <b>Pergunta:</b> <i>Is there a bank near here?</i> — <i>Are there any shops?</i></p>`,
    phrases: [{ en: 'There is a park near my house.', pt: 'Há um parque perto da minha casa.' }, { en: 'There are three bedrooms.', pt: 'Há três quartos.' }, { en: 'Is there a bank near here?', pt: 'Tem um banco aqui perto?' }],
    ex: [
      { t: 'mc', q: 'There ___ a cat on the sofa.', options: ['is', 'are', 'be'], answer: 0 },
      { t: 'mc', q: 'There ___ five students in the class.', options: ['is', 'are', 'am'], answer: 1 },
      { t: 'fill', q: '___ there a bank near here?', hint: '(is / are)', answers: ['Is'] },
      { t: 'fill', q: 'There ___ any milk in the fridge. (não há)', hint: "(isn't / aren't)", answers: ["isn't", 'is not'] },
      { t: 'order', pt: 'Há duas camas no quarto.', words: ['There', 'are', 'two', 'beds', 'in', 'the', 'room'], answers: ['There are two beds in the room'] },
      { t: 'write', pt: 'Há um parque perto da minha casa.', answers: ['There is a park near my house', 'There is a park near my home'] },
    ],
  },
  {
    id: 'a1-this', level: 'A1', title: 'This, that, these, those e possessivos',
    theory: `<p><b>this / these</b> = perto (este/estes). <b>that / those</b> = longe (aquele/aqueles).<br>
      <i>This is my pen. Those are his shoes.</i></p>
      <table><tr><th>Pronome</th><th>Possessivo</th></tr><tr><td>I</td><td>my</td></tr><tr><td>you</td><td>your</td></tr><tr><td>he / she / it</td><td>his / her / its</td></tr><tr><td>we / they</td><td>our / their</td></tr></table>`,
    phrases: [{ en: 'This is my brother.', pt: 'Este é meu irmão.' }, { en: 'Those are her shoes.', pt: 'Aqueles são os sapatos dela.' }, { en: 'What is that?', pt: 'O que é aquilo?' }],
    ex: [
      { t: 'mc', q: '___ is my book. (está na minha mão)', options: ['This', 'That', 'Those'], answer: 0 },
      { t: 'mc', q: '___ are my friends over there.', options: ['This', 'These', 'Those'], answer: 2 },
      { t: 'fill', q: 'She loves ___ dog. (o cachorro dela)', hint: '(she)', answers: ['her'] },
      { t: 'fill', q: 'We love ___ house. (nossa casa)', hint: '(we)', answers: ['our'] },
      { t: 'order', pt: 'Estes são os meus óculos.', words: ['These', 'are', 'my', 'glasses'], answers: ['These are my glasses'] },
      { t: 'write', pt: 'Este é meu irmão.', answers: ['This is my brother'] },
    ],
  },
  {
    id: 'a1-can', level: 'A1', title: 'Can / Can\'t (habilidade e permissão)',
    theory: `<p><b>can</b> = poder/saber (habilidade, permissão). Não muda com he/she/it e é seguido do verbo base.</p>
      <p><i>I can swim.</i> · <i>She can't drive.</i> · <i>Can you help me?</i></p>
      <p>Pedidos educados: <i>Can I have some water?</i></p>`,
    phrases: [{ en: 'I can speak English.', pt: 'Eu sei falar inglês.' }, { en: 'She can not drive a car.', pt: 'Ela não sabe dirigir.' }, { en: 'Can you help me, please?', pt: 'Você pode me ajudar, por favor?' }],
    ex: [
      { t: 'mc', q: 'She ___ swim very well.', options: ['can', 'cans', 'can to'], answer: 0 },
      { t: 'mc', q: '___ you play the guitar?', options: ['Do', 'Can', 'Are'], answer: 1 },
      { t: 'fill', q: 'I ___ speak French. (não sei)', hint: "(can't)", answers: ["can't", 'cannot', 'can not'] },
      { t: 'fill', q: 'He can ___ a bike.', hint: '(ride)', answers: ['ride'] },
      { t: 'order', pt: 'Você pode me ajudar?', words: ['Can', 'you', 'help', 'me'], answers: ['Can you help me'] },
      { t: 'write', pt: 'Eu sei falar inglês.', answers: ['I can speak English'] },
    ],
  },
  {
    id: 'a1-prep', level: 'A1', title: 'Preposições: in, on, at',
    theory: `<p><b>Tempo:</b> <b>at</b> + hora (at 7 o'clock) · <b>on</b> + dia (on Monday) · <b>in</b> + mês/ano/período (in June, in 2024, in the morning).</p>
      <p><b>Lugar:</b> <b>at</b> = ponto (at home, at school) · <b>on</b> = sobre/superfície (on the table) · <b>in</b> = dentro (in the box, in Brazil).</p>`,
    phrases: [{ en: 'I wake up at seven.', pt: 'Eu acordo às sete.' }, { en: 'The meeting is on Monday.', pt: 'A reunião é na segunda.' }, { en: 'My keys are in the bag.', pt: 'Minhas chaves estão na bolsa.' }],
    ex: [
      { t: 'mc', q: 'The class starts ___ 8 o\'clock.', options: ['in', 'on', 'at'], answer: 2 },
      { t: 'mc', q: 'My birthday is ___ July.', options: ['in', 'on', 'at'], answer: 0 },
      { t: 'fill', q: 'See you ___ Friday!', hint: '(in/on/at)', answers: ['on'] },
      { t: 'fill', q: 'The book is ___ the table.', hint: '(in/on/at)', answers: ['on'] },
      { t: 'order', pt: 'Eu moro no Brasil.', words: ['I', 'live', 'in', 'Brazil'], answers: ['I live in Brazil'] },
      { t: 'write', pt: 'A reunião é na segunda.', answers: ['The meeting is on Monday'] },
    ],
  },
  {
    id: 'a1-wh', level: 'A1', title: 'Perguntas (What, Where, Who, When, Why, How)',
    theory: `<p><b>What</b> (o quê) · <b>Where</b> (onde) · <b>Who</b> (quem) · <b>When</b> (quando) · <b>Why</b> (por quê) · <b>How</b> (como).</p>
      <p>Estrutura: <b>palavra-pergunta + do/does + sujeito + verbo base</b><br><i>Where do you live?</i> · <i>What does she do?</i><br>Com <i>to be</i>: <i>Where are you from?</i></p>`,
    phrases: [{ en: 'Where do you live?', pt: 'Onde você mora?' }, { en: 'What time is it?', pt: 'Que horas são?' }, { en: 'How are you today?', pt: 'Como você está hoje?' }],
    ex: [
      { t: 'mc', q: '___ do you live?', options: ['Where', 'Who', 'Why'], answer: 0 },
      { t: 'mc', q: '___ is your teacher? Mr. Smith.', options: ['When', 'Who', 'How'], answer: 1 },
      { t: 'fill', q: 'What ___ she do? She is a nurse.', hint: '(do/does)', answers: ['does'] },
      { t: 'fill', q: '___ are you from? I am from Brazil.', hint: '(wh-word)', answers: ['Where'] },
      { t: 'order', pt: 'Quando começa a aula?', words: ['When', 'does', 'the', 'class', 'start'], answers: ['When does the class start'] },
      { t: 'write', pt: 'Onde você mora?', answers: ['Where do you live'] },
    ],
  },

  /* ================= A2 ================= */
  {
    id: 'a2-quant', level: 'A2', title: 'Some, any, much, many, a lot of',
    theory: `<p><b>some</b> (afirmativa) · <b>any</b> (negativa/pergunta): <i>I have some money. I don't have any money. Do you have any?</i></p>
      <p><b>many</b> + contável (many books) · <b>much</b> + incontável (much water) · <b>a lot of</b> serve para os dois.</p>
      <p>Perguntas de quantidade: <i>How many apples?</i> / <i>How much milk?</i></p>`,
    phrases: [{ en: 'I need some water.', pt: 'Preciso de um pouco de água.' }, { en: 'How much money do you have?', pt: 'Quanto dinheiro você tem?' }, { en: 'There are many people here.', pt: 'Há muitas pessoas aqui.' }],
    ex: [
      { t: 'mc', q: 'I don\'t have ___ time.', options: ['some', 'any', 'many'], answer: 1 },
      { t: 'mc', q: 'How ___ students are in the class?', options: ['much', 'many', 'any'], answer: 1 },
      { t: 'fill', q: 'How ___ sugar do you want?', hint: '(much/many)', answers: ['much'] },
      { t: 'fill', q: 'Would you like ___ coffee? (oferta)', hint: '(some/any)', answers: ['some'] },
      { t: 'order', pt: 'Eu não tenho muitos amigos.', words: ['I', 'do', 'not', 'have', 'many', 'friends'], answers: ['I do not have many friends', "I don't have many friends"] },
      { t: 'write', pt: 'Quanto dinheiro você tem?', answers: ['How much money do you have'] },
    ],
  },
  {
    id: 'a2-pastcont', level: 'A2', title: 'Past Continuous (was/were + -ing)',
    theory: `<p>Ação em andamento num momento do passado: <b>was/were + verbo-ing</b>.</p>
      <p><i>I was sleeping at 10 pm.</i> · <i>They were playing football.</i></p>
      <p>Muito usado com <b>when/while</b>: <i>I was cooking when the phone rang.</i> (ação longa + ação curta no Past Simple)</p>`,
    phrases: [{ en: 'I was studying at nine last night.', pt: 'Eu estava estudando às nove ontem à noite.' }, { en: 'They were watching TV.', pt: 'Eles estavam assistindo TV.' }, { en: 'I was cooking when you called.', pt: 'Eu estava cozinhando quando você ligou.' }],
    ex: [
      { t: 'mc', q: 'She ___ reading when I arrived.', options: ['was', 'were', 'is'], answer: 0 },
      { t: 'mc', q: 'We ___ having dinner at 8 pm.', options: ['was', 'were', 'are'], answer: 1 },
      { t: 'fill', q: 'They were ___ football. (jogar)', hint: '(play)', answers: ['playing'] },
      { t: 'fill', q: 'I was cooking ___ the phone rang.', hint: '(when/while)', answers: ['when'] },
      { t: 'order', pt: 'Ele estava dormindo.', words: ['He', 'was', 'sleeping'], answers: ['He was sleeping'] },
      { t: 'write', pt: 'Eles estavam assistindo TV.', answers: ['They were watching TV', 'They were watching television'] },
    ],
  },
  {
    id: 'a2-will', level: 'A2', title: 'Futuro com will (decisões e previsões)',
    theory: `<p><b>will + verbo base</b> para decisões na hora, promessas, ofertas e previsões.</p>
      <p><i>I'll help you.</i> (oferta) · <i>It will rain tomorrow.</i> (previsão) · <i>I promise I won't be late.</i></p>
      <p>Negativa: <b>won't</b> (will not). Pergunta: <i>Will you come?</i></p>
      <p><b>will</b> (decisão agora) × <b>going to</b> (plano já decidido).</p>`,
    phrases: [{ en: 'I will help you with that.', pt: 'Eu ajudo você com isso.' }, { en: 'It will be sunny tomorrow.', pt: 'Amanhã vai fazer sol.' }, { en: 'I promise I will not be late.', pt: 'Prometo que não vou me atrasar.' }],
    ex: [
      { t: 'mc', q: 'The phone is ringing. I ___ answer it.', options: ['will', 'am going', 'would'], answer: 0 },
      { t: 'mc', q: 'I promise I ___ be late.', options: ["won't", "don't", "am not"], answer: 0 },
      { t: 'fill', q: 'It ___ rain tomorrow. (previsão)', hint: '(will)', answers: ['will'] },
      { t: 'fill', q: '___ you help me with my homework?', hint: '(will)', answers: ['Will'] },
      { t: 'order', pt: 'Eu vou te ajudar.', words: ['I', 'will', 'help', 'you'], answers: ['I will help you', "I'll help you"] },
      { t: 'write', pt: 'Amanhã vai fazer sol.', answers: ['It will be sunny tomorrow', "It'll be sunny tomorrow", 'Tomorrow it will be sunny'] },
    ],
  },
  {
    id: 'a2-freq', level: 'A2', title: 'Advérbios de frequência',
    theory: `<p><b>always</b> (100%) · <b>usually</b> · <b>often</b> · <b>sometimes</b> · <b>rarely</b> · <b>never</b> (0%).</p>
      <p>Posição: <b>antes do verbo principal</b>, mas <b>depois do verbo to be</b>.<br>
      <i>She always drinks coffee.</i> · <i>He is never late.</i></p>`,
    phrases: [{ en: 'I always wake up early.', pt: 'Eu sempre acordo cedo.' }, { en: 'She is never late.', pt: 'Ela nunca se atrasa.' }, { en: 'We sometimes eat out.', pt: 'Às vezes nós comemos fora.' }],
    ex: [
      { t: 'mc', q: 'He ___ drinks tea in the morning. (todos os dias)', options: ['always', 'never', 'rarely'], answer: 0 },
      { t: 'mc', q: 'Which is correct?', options: ['She is always happy.', 'She always is happy.', 'Always she is happy.'], answer: 0 },
      { t: 'fill', q: 'I ___ eat meat. I\'m vegetarian. (nunca)', hint: '(never)', answers: ['never'] },
      { t: 'fill', q: 'They ___ go to the cinema. (às vezes)', hint: '(sometimes)', answers: ['sometimes'] },
      { t: 'order', pt: 'Eu nunca chego atrasado.', words: ['I', 'am', 'never', 'late'], answers: ['I am never late', "I'm never late"] },
      { t: 'write', pt: 'Eu sempre acordo cedo.', answers: ['I always wake up early', 'I always get up early'] },
    ],
  },
  {
    id: 'a2-tooenough', level: 'A2', title: 'Too e enough',
    theory: `<p><b>too</b> = demais (problema): <i>It's too cold.</i> · <b>too much/many</b> + substantivo.</p>
      <p><b>adjetivo + enough</b> = suficiente: <i>She is old enough to drive.</i> · <b>enough + substantivo</b>: <i>I have enough money.</i></p>
      <p><b>not + adj + enough</b>: <i>It isn't warm enough.</i></p>`,
    phrases: [{ en: 'This coffee is too hot.', pt: 'Este café está quente demais.' }, { en: 'I do not have enough money.', pt: 'Eu não tenho dinheiro suficiente.' }, { en: 'He is old enough to vote.', pt: 'Ele tem idade suficiente para votar.' }],
    ex: [
      { t: 'mc', q: 'I can\'t sleep. It\'s ___ noisy.', options: ['too', 'enough', 'very much'], answer: 0 },
      { t: 'mc', q: 'We have ___ food for everyone.', options: ['too', 'enough', 'enough of'], answer: 1 },
      { t: 'fill', q: 'She is tall ___ to reach the shelf.', hint: '(enough/too)', answers: ['enough'] },
      { t: 'fill', q: 'There are ___ many cars on the road!', hint: '(too/enough)', answers: ['too'] },
      { t: 'order', pt: 'A sopa está quente demais.', words: ['The', 'soup', 'is', 'too', 'hot'], answers: ['The soup is too hot'] },
      { t: 'write', pt: 'Eu não tenho dinheiro suficiente.', answers: ['I do not have enough money', "I don't have enough money"] },
    ],
  },

  /* ================= B1 ================= */
  {
    id: 'b1-usedto', level: 'B1', title: 'Used to e would (hábitos do passado)',
    theory: `<p><b>used to + verbo base</b> = hábito ou estado que existia no passado e não existe mais.</p>
      <p><i>I used to play football every weekend.</i> · <i>She used to live in Paris.</i></p>
      <p>Negativa/pergunta: <i>didn't use to</i> / <i>Did you use to…?</i> (sem o "d").</p>
      <p><b>be used to + -ing</b> = estar acostumado: <i>I'm used to waking up early.</i></p>`,
    phrases: [{ en: 'I used to play the piano.', pt: 'Eu tocava piano (antes).' }, { en: 'We did not use to have a car.', pt: 'Nós não tínhamos carro.' }, { en: 'I am used to working late.', pt: 'Estou acostumado a trabalhar até tarde.' }],
    ex: [
      { t: 'mc', q: 'When I was a child, I ___ climb trees.', options: ['used to', 'am used to', 'use to'], answer: 0 },
      { t: 'mc', q: 'Did you ___ live here?', options: ['used to', 'use to', 'using to'], answer: 1 },
      { t: 'fill', q: 'I\'m used to ___ up early. (acostumado)', hint: '(get)', answers: ['getting'] },
      { t: 'fill', q: 'She ___ to smoke, but she quit.', hint: '(used)', answers: ['used'] },
      { t: 'order', pt: 'Eu morava em São Paulo.', words: ['I', 'used', 'to', 'live', 'in', 'São', 'Paulo'], answers: ['I used to live in São Paulo', 'I used to live in Sao Paulo'] },
      { t: 'write', pt: 'Eu tocava piano.', answers: ['I used to play the piano', 'I used to play piano'] },
    ],
  },
  {
    id: 'b1-reported', level: 'B1', title: 'Discurso indireto (Reported speech)',
    theory: `<p>Contamos o que alguém disse. O tempo verbal "recua":</p>
      <table><tr><th>Direto</th><th>Indireto</th></tr>
      <tr><td>"I am tired."</td><td>She said (that) she <b>was</b> tired.</td></tr>
      <tr><td>"I work here."</td><td>He said he <b>worked</b> there.</td></tr>
      <tr><td>"I will call."</td><td>He said he <b>would</b> call.</td></tr>
      <tr><td>"I have finished."</td><td>She said she <b>had</b> finished.</td></tr></table>
      <p>Pronomes e tempo mudam: now → then, today → that day, tomorrow → the next day.</p>`,
    phrases: [{ en: 'She said she was tired.', pt: 'Ela disse que estava cansada.' }, { en: 'He told me he would call me later.', pt: 'Ele me disse que ligaria mais tarde.' }, { en: 'They said they had finished.', pt: 'Eles disseram que tinham terminado.' }],
    ex: [
      { t: 'mc', q: '"I am hungry," he said. → He said he ___ hungry.', options: ['is', 'was', 'were'], answer: 1 },
      { t: 'mc', q: '"I will come," she said. → She said she ___ come.', options: ['will', 'would', 'is going'], answer: 1 },
      { t: 'fill', q: '"I live in Rio," he said. → He said he ___ in Rio.', hint: '(live)', answers: ['lived'] },
      { t: 'fill', q: '"I have finished," she said. → She said she ___ finished.', hint: '(have)', answers: ['had'] },
      { t: 'order', pt: 'Ele disse que estava ocupado.', words: ['He', 'said', 'he', 'was', 'busy'], answers: ['He said he was busy', 'He said that he was busy'] },
      { t: 'write', pt: 'Ela disse que estava cansada.', answers: ['She said she was tired', 'She said that she was tired'] },
    ],
  },
  {
    id: 'b1-relative', level: 'B1', title: 'Orações relativas (who, which, that, where)',
    theory: `<p>Dão informação extra sobre um substantivo:</p>
      <ul><li><b>who / that</b> → pessoas: <i>The man who lives next door is a doctor.</i></li>
      <li><b>which / that</b> → coisas: <i>The book which I bought is great.</i></li>
      <li><b>where</b> → lugares: <i>That is the café where we met.</i></li>
      <li><b>whose</b> → posse: <i>The girl whose bag was stolen is crying.</i></li></ul>`,
    phrases: [{ en: 'The woman who works here is my aunt.', pt: 'A mulher que trabalha aqui é minha tia.' }, { en: 'This is the book that I told you about.', pt: 'Este é o livro de que falei para você.' }, { en: 'That is the school where I studied.', pt: 'Aquela é a escola onde estudei.' }],
    ex: [
      { t: 'mc', q: 'The man ___ called you is my boss.', options: ['who', 'which', 'where'], answer: 0 },
      { t: 'mc', q: 'This is the restaurant ___ we had dinner.', options: ['who', 'where', 'whose'], answer: 1 },
      { t: 'fill', q: 'The phone ___ I bought is great.', hint: '(which/that)', answers: ['which', 'that'] },
      { t: 'fill', q: 'She is the girl ___ bag was stolen.', hint: '(whose)', answers: ['whose'] },
      { t: 'order', pt: 'A mulher que mora ao lado é médica.', words: ['The', 'woman', 'who', 'lives', 'next', 'door', 'is', 'a', 'doctor'], answers: ['The woman who lives next door is a doctor'] },
      { t: 'write', pt: 'Aquela é a escola onde estudei.', answers: ['That is the school where I studied', 'This is the school where I studied'] },
    ],
  },
  {
    id: 'b1-gerund', level: 'B1', title: 'Gerúndio ou infinitivo (-ing / to)',
    theory: `<p><b>+ -ing</b>: enjoy, finish, avoid, mind, keep, suggest, and depois de preposição.<br><i>I enjoy reading.</i> · <i>She is good at singing.</i></p>
      <p><b>+ to + verbo</b>: want, need, decide, hope, plan, promise, learn.<br><i>I want to travel.</i> · <i>He decided to leave.</i></p>
      <p>Os dois: <b>like, love, hate, start</b> (<i>I like swimming / to swim</i>). Cuidado: <i>stop doing</i> (parar) × <i>stop to do</i> (parar para fazer).</p>`,
    phrases: [{ en: 'I enjoy learning languages.', pt: 'Eu gosto de aprender idiomas.' }, { en: 'She decided to move to London.', pt: 'Ela decidiu se mudar para Londres.' }, { en: 'He is afraid of flying.', pt: 'Ele tem medo de voar.' }],
    ex: [
      { t: 'mc', q: 'I enjoy ___ to music.', options: ['listen', 'listening', 'to listen'], answer: 1 },
      { t: 'mc', q: 'We decided ___ a new car.', options: ['buying', 'to buy', 'buy'], answer: 1 },
      { t: 'fill', q: 'She is good at ___ . (cozinhar)', hint: '(cook)', answers: ['cooking'] },
      { t: 'fill', q: 'I want ___ English fluently. (falar)', hint: '(speak)', answers: ['to speak'] },
      { t: 'order', pt: 'Eu terminei de fazer a lição.', words: ['I', 'finished', 'doing', 'my', 'homework'], answers: ['I finished doing my homework'] },
      { t: 'write', pt: 'Eu quero viajar pelo mundo.', answers: ['I want to travel around the world', 'I want to travel the world', 'I want to travel around the world'] },
    ],
  },
  {
    id: 'b1-pastperfect', level: 'B1', title: 'Past Perfect (had + particípio)',
    theory: `<p>Ação que aconteceu <b>antes</b> de outra ação no passado: <b>had + particípio</b>.</p>
      <p><i>When I arrived, the film had already started.</i><br><i>She had never seen snow before she moved to Canada.</i></p>
      <p>Palavras comuns: <b>already, just, before, by the time, after</b>.</p>`,
    phrases: [{ en: 'The film had already started.', pt: 'O filme já tinha começado.' }, { en: 'I had never seen the sea before.', pt: 'Eu nunca tinha visto o mar antes.' }, { en: 'By the time we arrived, they had left.', pt: 'Quando chegamos, eles já tinham ido embora.' }],
    ex: [
      { t: 'mc', q: 'When I got to the station, the train ___ left.', options: ['has', 'had', 'was'], answer: 1 },
      { t: 'mc', q: 'She ___ never eaten sushi before that day.', options: ['had', 'has', 'did'], answer: 0 },
      { t: 'fill', q: 'We had ___ finished dinner when he called. (já)', hint: '(already)', answers: ['already'] },
      { t: 'fill', q: 'I had ___ that movie before. (ver)', hint: '(see)', answers: ['seen'] },
      { t: 'order', pt: 'Eles já tinham saído.', words: ['They', 'had', 'already', 'left'], answers: ['They had already left'] },
      { t: 'write', pt: 'O filme já tinha começado.', answers: ['The film had already started', 'The movie had already started'] },
    ],
  },

  /* ================= B2 ================= */
  {
    id: 'b2-wish', level: 'B2', title: 'Wish e If only',
    theory: `<p><b>Presente irreal:</b> wish + <b>Past Simple</b> → <i>I wish I had a car.</i> (mas não tenho) · <i>I wish I were taller.</i></p>
      <p><b>Arrependimento do passado:</b> wish + <b>Past Perfect</b> → <i>I wish I had studied more.</i></p>
      <p><b>Reclamação/mudança:</b> wish + <b>would</b> → <i>I wish you would stop talking.</i></p>
      <p><b>If only</b> tem o mesmo sentido, mais enfático.</p>`,
    phrases: [{ en: 'I wish I had more free time.', pt: 'Queria ter mais tempo livre.' }, { en: 'I wish I had studied harder.', pt: 'Queria ter estudado mais.' }, { en: 'If only it would stop raining!', pt: 'Se ao menos parasse de chover!' }],
    ex: [
      { t: 'mc', q: 'I wish I ___ a bigger house. (não tenho)', options: ['have', 'had', 'would have'], answer: 1 },
      { t: 'mc', q: 'I wish I ___ the exam. (não estudei)', options: ['had studied', 'studied', 'would study'], answer: 0 },
      { t: 'fill', q: 'I wish I ___ taller. (be)', hint: '(be)', answers: ['were', 'was'] },
      { t: 'fill', q: 'I wish you ___ stop making noise.', hint: '(would)', answers: ['would'] },
      { t: 'order', pt: 'Queria ter mais tempo.', words: ['I', 'wish', 'I', 'had', 'more', 'time'], answers: ['I wish I had more time'] },
      { t: 'write', pt: 'Queria ter estudado mais.', answers: ['I wish I had studied more', 'I wish I had studied harder'] },
    ],
  },
  {
    id: 'b2-deduction', level: 'B2', title: 'Modais de dedução (must, might, can\'t)',
    theory: `<p>Para tirar conclusões:</p>
      <ul><li><b>must</b> = certeza positiva: <i>He must be at home. His car is outside.</i></li>
      <li><b>might / may / could</b> = possibilidade: <i>She might be sleeping.</i></li>
      <li><b>can't</b> = certeza negativa: <i>That can't be true!</i></li></ul>
      <p>Passado: <b>must/might/can't + have + particípio</b> → <i>He must have forgotten.</i></p>`,
    phrases: [{ en: 'He must be tired after the trip.', pt: 'Ele deve estar cansado depois da viagem.' }, { en: 'She might have missed the bus.', pt: 'Ela pode ter perdido o ônibus.' }, { en: 'That cannot be true.', pt: 'Isso não pode ser verdade.' }],
    ex: [
      { t: 'mc', q: 'She has been working all day. She ___ be exhausted.', options: ['must', 'can\'t', 'might not'], answer: 0 },
      { t: 'mc', q: 'He ___ be the thief. He was with me all night!', options: ['must', 'can\'t', 'might'], answer: 1 },
      { t: 'fill', q: 'The lights are off. They must ___ gone out. (ido)', hint: '(have)', answers: ['have'] },
      { t: 'fill', q: 'I\'m not sure, but it ___ rain later.', hint: '(might)', answers: ['might', 'may', 'could'] },
      { t: 'order', pt: 'Ele deve ter esquecido.', words: ['He', 'must', 'have', 'forgotten'], answers: ['He must have forgotten'] },
      { t: 'write', pt: 'Ela pode ter perdido o ônibus.', answers: ['She might have missed the bus', 'She may have missed the bus', 'She could have missed the bus'] },
    ],
  },
  {
    id: 'b2-reportedq', level: 'B2', title: 'Perguntas indiretas e reporting verbs',
    theory: `<p><b>Perguntas indiretas</b> (mais educadas): ordem de afirmação, sem do/does.<br>
      <i>Where is the station?</i> → <i>Could you tell me where the station is?</i><br>
      <i>Do you like it?</i> → <i>I wonder if / whether you like it.</i></p>
      <p><b>Reporting verbs:</b> <i>suggest doing</i>, <i>promise to do</i>, <i>admit doing</i>, <i>advise someone to do</i>, <i>deny doing</i>.</p>`,
    phrases: [{ en: 'Could you tell me where the bank is?', pt: 'Pode me dizer onde fica o banco?' }, { en: 'He asked me if I was ready.', pt: 'Ele me perguntou se eu estava pronto.' }, { en: 'She suggested going to the cinema.', pt: 'Ela sugeriu irmos ao cinema.' }],
    ex: [
      { t: 'mc', q: 'Could you tell me ___?', options: ['where is the station', 'where the station is', 'where does the station is'], answer: 1 },
      { t: 'mc', q: 'He asked me ___ I wanted some coffee.', options: ['if', 'that', 'what'], answer: 0 },
      { t: 'fill', q: 'She suggested ___ to the beach. (ir)', hint: '(go)', answers: ['going'] },
      { t: 'fill', q: 'He promised ___ me. (ajudar)', hint: '(help)', answers: ['to help'] },
      { t: 'order', pt: 'Você sabe que horas são?', words: ['Do', 'you', 'know', 'what', 'time', 'it', 'is'], answers: ['Do you know what time it is'] },
      { t: 'write', pt: 'Pode me dizer onde fica o banco?', answers: ['Could you tell me where the bank is', 'Can you tell me where the bank is'] },
    ],
  },
  {
    id: 'b2-linkers', level: 'B2', title: 'Conectores (although, despite, however…)',
    theory: `<ul><li><b>although / even though</b> + oração: <i>Although it was raining, we went out.</i></li>
      <li><b>despite / in spite of</b> + substantivo/-ing: <i>Despite the rain, we went out.</i></li>
      <li><b>however</b> (porém, início de frase) · <b>therefore</b> (portanto) · <b>moreover</b> (além disso)</li>
      <li><b>whereas / while</b> = enquanto (contraste): <i>I like tea, whereas he likes coffee.</i></li></ul>`,
    phrases: [{ en: 'Although it was cold, we went swimming.', pt: 'Embora estivesse frio, fomos nadar.' }, { en: 'Despite the traffic, we arrived on time.', pt: 'Apesar do trânsito, chegamos a tempo.' }, { en: 'He studied hard; therefore, he passed.', pt: 'Ele estudou muito; portanto, passou.' }],
    ex: [
      { t: 'mc', q: '___ she was tired, she kept working.', options: ['Despite', 'Although', 'However'], answer: 1 },
      { t: 'mc', q: '___ the rain, the match went ahead.', options: ['Although', 'Despite', 'Whereas'], answer: 1 },
      { t: 'fill', q: 'It was expensive. ___, I bought it.', hint: '(However)', answers: ['However'] },
      { t: 'fill', q: 'I love summer, ___ my brother prefers winter.', hint: '(whereas/while)', answers: ['whereas', 'while'] },
      { t: 'order', pt: 'Apesar do cansaço, ele continuou.', words: ['Despite', 'being', 'tired', 'he', 'kept', 'going'], answers: ['Despite being tired he kept going'] },
      { t: 'write', pt: 'Embora estivesse frio, fomos nadar.', answers: ['Although it was cold we went swimming', 'Although it was cold we went for a swim', 'Even though it was cold we went swimming'] },
    ],
  },

  /* ================= C1 ================= */
  {
    id: 'c1-inversion', level: 'C1', title: 'Inversão para ênfase',
    theory: `<p>Com advérbios negativos no início da frase, invertemos sujeito e auxiliar (estilo formal/enfático):</p>
      <ul><li><b>Never</b> have I seen such a view.</li>
      <li><b>Not only</b> did he lie, but he also stole.</li>
      <li><b>Rarely / Seldom</b> do we get this chance.</li>
      <li><b>Hardly/No sooner</b> had she arrived <b>when/than</b> it started to rain.</li>
      <li><b>Only when/after</b> … <b>did</b> I realise…</li></ul>
      <p>Condicionais formais: <i>Had I known, I would have called.</i> · <i>Should you need help, call me.</i></p>`,
    phrases: [{ en: 'Never have I seen such a beautiful place.', pt: 'Nunca vi um lugar tão bonito.' }, { en: 'Not only did she win, but she also broke the record.', pt: 'Ela não só ganhou, como também quebrou o recorde.' }, { en: 'Had I known, I would have helped.', pt: 'Se eu soubesse, teria ajudado.' }],
    ex: [
      { t: 'mc', q: 'Never ___ such a delicious meal.', options: ['I have eaten', 'have I eaten', 'I ate'], answer: 1 },
      { t: 'mc', q: 'Not only ___ late, but he also forgot the files.', options: ['he was', 'was he', 'did he be'], answer: 1 },
      { t: 'fill', q: 'Rarely ___ we see snow here.', hint: '(do/does)', answers: ['do'] },
      { t: 'fill', q: 'No sooner had she arrived ___ it started to rain.', hint: '(than/when)', answers: ['than'] },
      { t: 'order', pt: 'Se eu soubesse, teria ligado.', words: ['Had', 'I', 'known', 'I', 'would', 'have', 'called'], answers: ['Had I known I would have called'] },
      { t: 'write', pt: 'Nunca vi um lugar tão bonito.', answers: ['Never have I seen such a beautiful place', 'Never have I seen such a beautiful place'] },
    ],
  },
  {
    id: 'c1-cleft', level: 'C1', title: 'Frases clivadas (It is… that / What…)',
    theory: `<p>Para dar <b>foco</b> a uma parte da frase:</p>
      <ul><li><b>It + be + foco + that/who…</b> → <i>It was John who broke the window.</i> · <i>It is patience that you need.</i></li>
      <li><b>What + sujeito + verbo + be…</b> → <i>What I need is a holiday.</i> · <i>What annoys me is the noise.</i></li>
      <li><b>The reason why… is that…</b> · <b>All I want is…</b></li></ul>`,
    phrases: [{ en: 'It was my sister who called me.', pt: 'Foi minha irmã quem me ligou.' }, { en: 'What I need is a good rest.', pt: 'O que eu preciso é de um bom descanso.' }, { en: 'All I want is some peace and quiet.', pt: 'Tudo o que quero é um pouco de paz e sossego.' }],
    ex: [
      { t: 'mc', q: 'It was Maria ___ solved the problem.', options: ['who', 'what', 'where'], answer: 0 },
      { t: 'mc', q: '___ I need is a long holiday.', options: ['That', 'What', 'Which'], answer: 1 },
      { t: 'fill', q: 'It is time ___ matters most.', hint: '(that)', answers: ['that'] },
      { t: 'fill', q: 'All I want ___ a cup of tea.', hint: '(be)', answers: ['is'] },
      { t: 'order', pt: 'O que me irrita é o barulho.', words: ['What', 'annoys', 'me', 'is', 'the', 'noise'], answers: ['What annoys me is the noise'] },
      { t: 'write', pt: 'Foi minha irmã quem me ligou.', answers: ['It was my sister who called me', 'It was my sister that called me'] },
    ],
  },
  {
    id: 'c1-mixed', level: 'C1', title: 'Condicionais mistas e formais',
    theory: `<p><b>Mista (passado → presente):</b> <i>If I had taken that job, I would be rich now.</i></p>
      <p><b>Mista (presente → passado):</b> <i>If she weren't so shy, she would have spoken up.</i></p>
      <p><b>Formais:</b> <i>Were I you, I'd accept.</i> · <i>Should you have any questions, let me know.</i> · <i>Had they left earlier, they wouldn't have missed it.</i></p>
      <p><b>Unless</b> = if not · <b>provided that / as long as</b> = desde que.</p>`,
    phrases: [{ en: 'If I had taken that job, I would be rich now.', pt: 'Se eu tivesse aceitado aquele emprego, estaria rico agora.' }, { en: 'Were I you, I would accept the offer.', pt: 'Se eu fosse você, aceitaria a proposta.' }, { en: 'Should you need anything, just call me.', pt: 'Caso precise de algo, é só me ligar.' }],
    ex: [
      { t: 'mc', q: 'If I had studied medicine, I ___ a doctor now.', options: ['would be', 'would have been', 'will be'], answer: 0 },
      { t: 'mc', q: '___ you need help, call me.', options: ['Would', 'Should', 'Did'], answer: 1 },
      { t: 'fill', q: '___ I you, I would apologise. (inversão de "if I were")', hint: '(were)', answers: ['Were'] },
      { t: 'fill', q: 'You can borrow it ___ you return it tomorrow.', hint: '(provided that)', answers: ['provided', 'as long as', 'providing'] },
      { t: 'order', pt: 'A menos que chova, iremos à praia.', words: ['Unless', 'it', 'rains', 'we', 'will', 'go', 'to', 'the', 'beach'], answers: ['Unless it rains we will go to the beach'] },
      { t: 'write', pt: 'Se eu fosse você, aceitaria a proposta.', answers: ['Were I you I would accept the offer', 'If I were you I would accept the offer', 'If I were you I would accept the proposal', "If I were you I'd accept the offer"] },
    ],
  },
  {
    id: 'b2-phrasal', level: 'B2', title: 'Phrasal verbs essenciais',
    theory: `<p>Verbo + partícula com sentido próprio. Alguns são separáveis: <i>turn the light off / turn off the light</i>.</p>
      <ul><li><b>come up with</b> = ter uma ideia · <b>put up with</b> = tolerar</li>
      <li><b>carry out</b> = realizar · <b>look into</b> = investigar</li>
      <li><b>run out of</b> = ficar sem · <b>get over</b> = superar</li>
      <li><b>bring up</b> = criar (filho) / mencionar · <b>turn down</b> = recusar</li></ul>`,
    phrases: [{ en: 'We ran out of milk this morning.', pt: 'Ficamos sem leite hoje de manhã.' }, { en: 'I cannot put up with this noise anymore.', pt: 'Não aguento mais esse barulho.' }, { en: 'She came up with a brilliant idea.', pt: 'Ela teve uma ideia brilhante.' }],
    ex: [
      { t: 'mc', q: 'He ___ the job offer because the salary was low.', options: ['turned down', 'turned up', 'turned on'], answer: 0 },
      { t: 'mc', q: 'The police are ___ the robbery.', options: ['looking into', 'looking after', 'looking up'], answer: 0 },
      { t: 'fill', q: 'We have ___ out of sugar. (acabou)', hint: '(run)', answers: ['run'] },
      { t: 'fill', q: 'I can\'t put ___ with his rudeness.', hint: '(up)', answers: ['up'] },
      { t: 'order', pt: 'Ela teve uma ideia incrível.', words: ['She', 'came', 'up', 'with', 'an', 'amazing', 'idea'], answers: ['She came up with an amazing idea'] },
      { t: 'write', pt: 'Ficamos sem leite.', answers: ['We ran out of milk', 'We have run out of milk', 'We have run out of milk'] },
    ],
  },
  {
    id: 'b2-passive2', level: 'B2', title: 'Passiva avançada (modais, perfeita, causativa)',
    theory: `<p><b>Passiva com modais:</b> modal + be + particípio → <i>The report must be submitted by Friday.</i></p>
      <p><b>Passiva perfeita / contínua:</b> <i>The bridge has been repaired.</i> · <i>The road is being resurfaced.</i> · <i>By May, the contract will have been signed.</i></p>
      <p><b>Passiva impessoal (reporting):</b> <i>It is believed that…</i> / <i>He is said to be…</i> / <i>She is known to have left.</i></p>
      <p><b>Causativa:</b> <i>have/get + objeto + particípio</i> → <i>I had my car repaired.</i> (mandei consertar)</p>`,
    phrases: [{ en: 'The report must be submitted by Friday.', pt: 'O relatório deve ser entregue até sexta.' }, { en: 'He is said to be the best surgeon in the country.', pt: 'Dizem que ele é o melhor cirurgião do país.' }, { en: 'I had my laptop repaired last week.', pt: 'Mandei consertar meu notebook semana passada.' }],
    ex: [
      { t: 'mc', q: 'The old building ___ at the moment.', options: ['is being renovated', 'is renovated', 'has renovated'], answer: 0 },
      { t: 'mc', q: 'By next year, the tunnel ___ completed.', options: ['will be', 'will have been', 'is being'], answer: 1 },
      { t: 'fill', q: 'She is believed ___ left the country. (ter deixado)', hint: '(to have + particípio)', answers: ['to have'] },
      { t: 'fill', q: 'I need to ___ my hair cut. (mandar cortar)', hint: '(have/get)', answers: ['have', 'get'] },
      { t: 'order', pt: 'O relatório deve ser entregue amanhã.', words: ['The', 'report', 'must', 'be', 'submitted', 'tomorrow'], answers: ['The report must be submitted tomorrow'] },
      { t: 'write', pt: 'Dizem que ele é o melhor cirurgião do país.', answers: ['He is said to be the best surgeon in the country', 'It is said that he is the best surgeon in the country'] },
    ],
  },
  {
    id: 'c1-phrasal', level: 'C1', title: 'Phrasal verbs avançados',
    theory: `<p>Phrasal verbs de registro profissional e de nuance — comuns em reuniões, notícias e textos acadêmicos:</p>
      <ul><li><b>get away with</b> = escapar impune · <b>bring about</b> = provocar, causar</li>
      <li><b>play down</b> = minimizar · <b>tone down</b> = suavizar</li>
      <li><b>fall through</b> = fracassar (planos) · <b>pan out</b> = dar certo / resultar</li>
      <li><b>back up</b> = respaldar, apoiar com provas · <b>spell out</b> = explicar em detalhes</li>
      <li><b>clamp down on</b> = reprimir/endurecer contra · <b>cut back on</b> = reduzir (gastos)</li>
      <li><b>weigh up</b> = ponderar · <b>stand out</b> = destacar-se</li></ul>`,
    phrases: [{ en: 'The deal fell through at the last minute.', pt: 'O negócio fracassou na última hora.' }, { en: 'The government plans to clamp down on tax evasion.', pt: 'O governo planeja endurecer contra a sonegação.' }, { en: 'You need to spell out the risks to the board.', pt: 'Você precisa detalhar os riscos para o conselho.' }],
    ex: [
      { t: 'mc', q: 'The manager tried to ___ the problem, but everyone knew it was serious.', options: ['play down', 'bring about', 'back up'], answer: 0 },
      { t: 'mc', q: 'Their plan to expand abroad ___ when the funding was withdrawn.', options: ['panned out', 'fell through', 'stood out'], answer: 1 },
      { t: 'fill', q: 'The new policy could ___ about a major change in the industry. (provocar)', hint: '(bring)', answers: ['bring'] },
      { t: 'fill', q: 'We must cut ___ on unnecessary expenses.', hint: '(back)', answers: ['back'] },
      { t: 'order', pt: 'Ele não vai escapar impune dessa vez.', words: ['He', 'will', 'not', 'get', 'away', 'with', 'it', 'this', 'time'], answers: ['He will not get away with it this time', "He won't get away with it this time"] },
      { t: 'write', pt: 'Você precisa detalhar os riscos para o conselho.', answers: ['You need to spell out the risks to the board', 'You must spell out the risks to the board', 'You have to spell out the risks to the board'] },
    ],
  },
);
