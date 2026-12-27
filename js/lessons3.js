/* Lições extras (A1–C1), segunda leva. Mesmo formato de data.js. */
(() => {
  const L = (id, level, title, theory, phrases, ex) => ({ id, level, title, theory, phrases: phrases.map(([en, pt]) => ({ en, pt })), ex });
  const mc = (q, answer, ...options) => ({ t: 'mc', q, options, answer });
  const fill = (q, hint, ...answers) => ({ t: 'fill', q, hint, answers });
  const order = (pt, sentence, ...alt) => ({ t: 'order', pt, words: sentence.split(' '), answers: [sentence, ...alt] });
  const write = (pt, ...answers) => ({ t: 'write', pt, answers });

  LESSONS.push(
    L('a1-alphabet', 'A1', 'Alfabeto, soletrar e cumprimentos',
      `<p>Saber <b>soletrar</b> é essencial para dizer seu nome e e-mail.</p>
      <p><b>Atenção a estas letras:</b> A = “ei” · E = “i” · I = “ai” · G = “dji” · J = “djei” · R = “ar” · Y = “uai” · H = “eitch” · W = “dâbliu”.</p>
      <p><b>Cumprimentos:</b> <i>Good morning</i> (bom dia) · <i>Good afternoon</i> (boa tarde) · <i>Good evening</i> (boa noite, ao chegar) · <i>Good night</i> (boa noite, ao sair ou dormir).</p>
      <p>Para pedir a grafia: <i>How do you spell your name?</i></p>`,
      [['How do you spell your name?', 'Como se soletra seu nome?'], ['Good morning! How are you?', 'Bom dia! Como você está?'], ['Nice to meet you.', 'Prazer em conhecer você.'], ['See you tomorrow.', 'Até amanhã.']],
      [mc('Você chega a um jantar às 20h. O que diz?', 1, 'Good night', 'Good evening', 'Good afternoon'), mc('Como perguntar a grafia do nome?', 0, 'How do you spell your name?', 'How are you spell your name?', 'What letter is your name?'),
        fill('Nice to ___ you.', '(conhecer)', 'meet'), fill('How ___ you?', '(to be)', 'are'), order('Prazer em conhecer você.', 'Nice to meet you'), write('Até amanhã.', 'See you tomorrow', 'See you tomorrow!')]),

    L('a1-pronouns', 'A1', 'Pronomes: I, you, he… me, him, her',
      `<p><b>Antes do verbo</b> (quem faz): I, you, he, she, it, we, they.</p>
      <p><b>Depois do verbo ou preposição</b> (quem recebe): me, you, him, her, it, us, them.</p>
      <p><i>She loves <b>him</b>.</i> · <i>Call <b>me</b> later.</i> · <i>This gift is for <b>them</b>.</i></p>
      <p>Em inglês o sujeito é obrigatório: <i>It is raining</i> (não “Is raining”).</p>`,
      [['Can you help me?', 'Você pode me ajudar?'], ['I know her very well.', 'Eu a conheço muito bem.'], ['This gift is for them.', 'Este presente é para eles.'], ['It is very cold today.', 'Está muito frio hoje.']],
      [mc('Call ___ tonight.', 1, 'I', 'me', 'my'), mc('___ is raining.', 0, 'It', 'He', 'There'), fill('I like Ana. I see ___ every day.', '(ela)', 'her'), fill('We are here. Please wait for ___.', '(nós)', 'us'),
        order('Você pode me ajudar?', 'Can you help me'), write('Este presente é para eles.', 'This gift is for them', 'This present is for them')]),

    L('a2-place', 'A2', 'Preposições de lugar e movimento',
      `<p><b>Lugar:</b> next to (ao lado) · between (entre) · behind (atrás) · in front of (na frente) · under (embaixo) · above (acima) · opposite (em frente, do outro lado).</p>
      <p><b>Movimento:</b> into (para dentro) · out of (para fora) · across (atravessando) · through (por dentro de) · along (ao longo de) · past (passando por).</p>
      <p><i>Go <b>past</b> the bank and walk <b>across</b> the square.</i></p>`,
      [['The bank is next to the pharmacy.', 'O banco é ao lado da farmácia.'], ['Walk across the square.', 'Atravesse a praça.'], ['The cat is under the table.', 'O gato está embaixo da mesa.'], ['She walked into the room.', 'Ela entrou na sala.']],
      [mc('The café is ___ the bank and the school.', 2, 'next', 'along', 'between'), mc('We drove ___ the tunnel.', 0, 'through', 'above', 'between'), fill('The dog ran ___ of the house. (para fora)', '(out / off)', 'out'), fill('The car is in ___ of the building. (na frente)', '(front)', 'front'),
        order('O banco é ao lado da farmácia.', 'The bank is next to the pharmacy'), write('O gato está embaixo da mesa.', 'The cat is under the table')]),

    L('a2-haveto', 'A2', 'Have to, don’t have to e mustn’t',
      `<p><b>have to</b> = ter que (obrigação). Com he/she/it: <b>has to</b>.</p>
      <p><b>don’t / doesn’t have to</b> = não precisa (é opcional).</p>
      <p><b>mustn’t</b> = é proibido.</p>
      <p><i>I <b>have to</b> work tomorrow.</i> · <i>You <b>don’t have to</b> pay.</i> · <i>You <b>mustn’t</b> smoke here.</i></p>`,
      [['I have to get up early.', 'Tenho que acordar cedo.'], ['You do not have to pay.', 'Você não precisa pagar.'], ['She has to study tonight.', 'Ela tem que estudar hoje à noite.'], ['You must not park here.', 'É proibido estacionar aqui.']],
      [mc('It is free. You ___ pay.', 1, 'mustn’t', 'don’t have to', 'have to'), mc('This is a hospital. You ___ smoke.', 0, 'mustn’t', 'don’t have to', 'has to'), fill('My brother ___ to wear a uniform.', '(have)', 'has'), fill('___ you have to work on Sunday?', '(auxiliar)', 'Do'),
        order('Tenho que acordar cedo.', 'I have to get up early'), write('Você não precisa pagar.', 'You do not have to pay', "You don't have to pay")]),

    L('b1-perfcont', 'B1', 'Present Perfect Continuous',
      `<p><b>have/has been + verbo-ing</b>: ação que começou no passado e <b>continua</b> (ou acabou de parar), com foco na duração.</p>
      <p><i>I <b>have been studying</b> English <b>for</b> two years.</i><br><i>She <b>has been working</b> here <b>since</b> March.</i></p>
      <p><b>for</b> + período (two hours) · <b>since</b> + ponto de partida (Monday).</p>
      <p>Verbos de estado (know, like, be) usam o Present Perfect simples: <i>I have known him for years.</i></p>`,
      [['I have been waiting for an hour.', 'Estou esperando há uma hora.'], ['She has been working here since March.', 'Ela trabalha aqui desde março.'], ['How long have you been learning English?', 'Há quanto tempo você aprende inglês?'], ['It has been raining all day.', 'Está chovendo o dia todo.']],
      [mc('I ___ him since 2015.', 1, 'have been knowing', 'have known', 'know'), mc('They have been playing ___ two hours.', 0, 'for', 'since', 'during'), fill('She has been ___ all morning.', '(cook)', 'cooking'), fill('We have lived here ___ 2020.', '(for / since)', 'since'),
        order('Há quanto tempo você está esperando?', 'How long have you been waiting'), write('Estou estudando inglês há dois anos.', 'I have been studying English for two years', "I've been studying English for two years")]),

    L('b1-phrasal', 'B1', 'Phrasal verbs do dia a dia',
      `<p>Um phrasal verb é <b>verbo + partícula</b> com sentido próprio.</p>
      <ul><li><b>turn on / off</b> = ligar / desligar · <b>pick up</b> = buscar, pegar</li>
      <li><b>look for</b> = procurar · <b>look after</b> = cuidar de</li>
      <li><b>give up</b> = desistir · <b>find out</b> = descobrir</li>
      <li><b>get along with</b> = dar-se bem com · <b>put off</b> = adiar</li></ul>
      <p>Alguns separam: <i>turn <b>it</b> off</i> (o pronome fica no meio).</p>`,
      [['Can you turn off the lights?', 'Pode apagar as luzes?'], ['I am looking for my keys.', 'Estou procurando minhas chaves.'], ['Do not give up.', 'Não desista.'], ['We had to put off the meeting.', 'Tivemos que adiar a reunião.']],
      [mc('Who will ___ the children while you travel?', 0, 'look after', 'look for', 'find out'), mc('The TV is loud. Please ___.', 2, 'turn off it', 'give it up', 'turn it off'), fill('I need to find ___ what time it starts.', '(descobrir)', 'out'), fill('She gets ___ well with her boss.', '(dar-se bem)', 'along', 'on'),
        order('Tivemos que adiar a reunião.', 'We had to put off the meeting'), write('Não desista.', 'Do not give up', "Don't give up")]),

    L('b2-future', 'B2', 'Futuro contínuo e futuro perfeito',
      `<p><b>Futuro contínuo</b> (will be + -ing): ação em andamento num momento futuro. <i>This time tomorrow I <b>will be flying</b> to London.</i></p>
      <p><b>Futuro perfeito</b> (will have + particípio): algo <b>concluído antes</b> de um prazo. <i>By Friday I <b>will have finished</b> the report.</i></p>
      <p><b>by</b> = até (um prazo) · <b>this time tomorrow / next week</b> = nesse momento.</p>`,
      [['This time tomorrow I will be flying.', 'Amanhã a esta hora estarei voando.'], ['By Friday we will have finished.', 'Até sexta teremos terminado.'], ['Will you be using the car tonight?', 'Você vai usar o carro hoje à noite?'], ['By 2030, she will have retired.', 'Até 2030 ela terá se aposentado.']],
      [mc('By the end of the year, I ___ 40 books.', 1, 'will be reading', 'will have read', 'read'), mc('Don’t call at eight; we ___ dinner.', 0, 'will be having', 'will have had', 'have'), fill('By noon she will have ___ the office.', '(leave)', 'left'), fill('This time next week we will be ___ on the beach.', '(lie)', 'lying'),
        order('Até sexta terei terminado o relatório.', 'By Friday I will have finished the report'), write('Amanhã a esta hora estarei trabalhando.', 'This time tomorrow I will be working', "This time tomorrow I'll be working")]),

    L('b2-business', 'B2', 'Inglês profissional: e-mails e reuniões',
      `<p><b>Abrir:</b> <i>Dear Ms. Silva</i> (formal) · <i>Hi Ana</i> (colegas).</p>
      <p><b>Pedir:</b> <i>Could you please send me…?</i> · <i>I would appreciate it if you could…</i></p>
      <p><b>Anexos e próximos passos:</b> <i>Please find attached…</i> · <i>I look forward to hearing from you.</i></p>
      <p><b>Reuniões:</b> <i>Let’s move on to the next item.</i> · <i>Could I just add something?</i> · <i>Let’s wrap up.</i></p>`,
      [['Please find attached the updated report.', 'Segue anexo o relatório atualizado.'], ['I look forward to hearing from you.', 'Aguardo seu retorno.'], ['Could I just add something?', 'Posso só acrescentar uma coisa?'], ['I would appreciate it if you could reply today.', 'Eu agradeceria se pudesse responder hoje.']],
      [mc('Qual é o pedido mais educado?', 2, 'Send me the file.', 'I want the file now.', 'Could you please send me the file?'), mc('I look forward to ___ from you.', 1, 'hear', 'hearing', 'heard'), fill('Please find ___ the invoice.', '(anexo)', 'attached'), fill('Let’s ___ on to the next item.', '(passar)', 'move'),
        order('Aguardo seu retorno.', 'I look forward to hearing from you'), write('Posso só acrescentar uma coisa?', 'Could I just add something', 'Could I just add something?', 'Can I just add something')]),

    L('b2-opinion', 'B2', 'Dar opinião, concordar e discordar',
      `<p><b>Opinar:</b> <i>In my view…</i> · <i>As far as I’m concerned…</i> · <i>It seems to me that…</i></p>
      <p><b>Concordar:</b> <i>I couldn’t agree more.</i> · <i>That’s a good point.</i></p>
      <p><b>Discordar com tato:</b> <i>I see your point, but…</i> · <i>I’m not so sure about that.</i></p>
      <p>Cuidado: “eu concordo” é <b>I agree</b> (nunca “I am agree”).</p>`,
      [['I see your point, but I disagree.', 'Entendo seu ponto, mas discordo.'], ['I could not agree more.', 'Concordo plenamente.'], ['It seems to me that we need more time.', 'Parece-me que precisamos de mais tempo.'], ['That is a very good point.', 'É um ótimo argumento.']],
      [mc('Qual frase está correta?', 1, 'I am agree with you.', 'I agree with you.', 'I agreeing you.'), mc('“I couldn’t agree more” significa…', 0, 'concordo totalmente', 'não concordo', 'não posso opinar'), fill('As far as I’m ___, it is a mistake.', '(concern)', 'concerned'), fill('It ___ to me that he is right.', '(seem)', 'seems'),
        order('Entendo seu ponto, mas discordo.', 'I see your point but I disagree'), write('Na minha opinião, precisamos de mais tempo.', 'In my view, we need more time', 'In my opinion, we need more time', 'I think we need more time')]),

    L('c1-hedging', 'C1', 'Hedging: afirmar com cautela',
      `<p>Em contextos acadêmicos e profissionais, evita-se soar categórico.</p>
      <ul><li><b>Verbos:</b> tend to, appear to, seem to, suggest</li>
      <li><b>Modais:</b> may, might, could</li>
      <li><b>Expressões:</b> to some extent · it could be argued that · there is some evidence that · arguably</li></ul>
      <p><i>The data <b>appears to suggest</b> that the policy <b>may</b> have contributed to the decline.</i></p>`,
      [['It could be argued that the plan was too ambitious.', 'Pode-se argumentar que o plano era ambicioso demais.'], ['Sales tend to fall in January.', 'As vendas costumam cair em janeiro.'], ['This is, to some extent, true.', 'Isso é, até certo ponto, verdade.'], ['The results appear to support the theory.', 'Os resultados parecem apoiar a teoria.']],
      [mc('Qual é a afirmação mais cautelosa?', 2, 'This proves the drug works.', 'The drug works.', 'The findings suggest the drug may work.'), mc('Young people ___ to sleep later.', 0, 'tend', 'are', 'make'), fill('It could be ___ that the law is outdated.', '(argue)', 'argued'), fill('I agree, to some ___.', '(até certo ponto)', 'extent', 'degree'),
        order('Os resultados parecem apoiar a teoria.', 'The results appear to support the theory'), write('As vendas costumam cair em janeiro.', 'Sales tend to fall in January', 'Sales tend to drop in January')]),

    L('c1-register', 'C1', 'Registro formal e informal',
      `<table><tr><th>Informal</th><th>Formal</th></tr><tr><td>get</td><td>obtain / receive</td></tr><tr><td>ask for</td><td>request</td></tr><tr><td>help</td><td>assist</td></tr><tr><td>find out</td><td>ascertain</td></tr><tr><td>but</td><td>however</td></tr><tr><td>so</td><td>therefore</td></tr></table>
      <p>Textos formais evitam contrações (<i>do not</i>, não <i>don’t</i>) e muitos phrasal verbs.</p>`,
      [['We would like to request further information.', 'Gostaríamos de solicitar mais informações.'], ['Please do not hesitate to contact us.', 'Não hesite em nos contatar.'], ['Thanks a lot, talk soon.', 'Valeu, a gente se fala.'], ['We regret to inform you of a delay.', 'Lamentamos informar um atraso.']],
      [mc('Versão formal de “We need to find out the cause”:', 1, 'We gotta figure out why.', 'We need to ascertain the cause.', 'We wanna know the reason.'), mc('Qual começa um e-mail formal?', 0, 'Dear Mr. Costa,', 'Hey Costa,', 'Yo!'), fill('We would like to ___ a refund. (formal de ask for)', '(r…)', 'request'), fill('The offer is attractive; ___, the risks are high.', '(formal de but)', 'however', 'nevertheless'),
        order('Não hesite em nos contatar.', 'Please do not hesitate to contact us'), write('Lamentamos informar que o voo foi cancelado.', 'We regret to inform you that the flight has been cancelled', 'We regret to inform you that the flight was cancelled', 'We regret to inform you that the flight has been canceled', 'We regret to inform you that the flight was canceled')]),

    L('c1-idioms', 'C1', 'Expressões idiomáticas úteis',
      `<ul><li><b>a blessing in disguise</b> = um mal que veio para o bem</li>
      <li><b>to cut corners</b> = fazer economia porca, pular etapas</li>
      <li><b>to be on the same page</b> = estar alinhado</li>
      <li><b>to bite the bullet</b> = encarar o que é desagradável</li>
      <li><b>to call it a day</b> = encerrar por hoje</li>
      <li><b>the ball is in your court</b> = a decisão é sua</li></ul>`,
      [['Let us call it a day.', 'Vamos encerrar por hoje.'], ['Are we on the same page?', 'Estamos alinhados?'], ['Losing that job was a blessing in disguise.', 'Perder aquele emprego foi um mal que veio para o bem.'], ['The ball is in your court now.', 'Agora a decisão é sua.']],
      [mc('“Don’t cut corners” significa…', 2, 'não se atrase', 'não discuta', 'não pule etapas'), mc('We have been working for hours. Let’s ___.', 0, 'call it a day', 'bite the bullet', 'cut corners'), fill('I hate the dentist, but I will have to bite the ___.', '(bala)', 'bullet'), fill('I sent the offer; the ball is in your ___ now.', '(quadra)', 'court'),
        order('Estamos alinhados?', 'Are we on the same page'), write('Vamos encerrar por hoje.', "Let's call it a day", 'Let us call it a day')]),

    L('c1-ellipsis', 'C1', 'Elipse e substituição (so, neither, do)',
      `<p>Falantes fluentes evitam repetir palavras.</p>
      <p><b>So / Neither + auxiliar + sujeito:</b> <i>I love jazz. — <b>So do I.</b></i> · <i>I can’t go. — <b>Neither can I.</b></i></p>
      <p><b>so / not</b> substituem frases: <i>Will it rain? — <b>I hope not.</b></i> · <i>I think <b>so</b>.</i></p>
      <p><b>Infinitivo reduzido:</b> <i>Come with us. — I’d love <b>to</b>.</i></p>`,
      [['So do I.', 'Eu também.'], ['Neither can I.', 'Nem eu (consigo).'], ['I hope not.', 'Espero que não.'], ['I would love to.', 'Eu adoraria.']],
      [mc('“I have never been to Japan.” — “___”', 1, 'So have I.', 'Neither have I.', 'Neither do I.'), mc('“She can swim.” — “___ can her brother.”', 0, 'So', 'Neither', 'Too'), fill('“I love coffee.” — “So ___ I.”', '(auxiliar)', 'do'), fill('“Is he coming?” — “I think ___.”', '(sim)', 'so'),
        order('Espero que não.', 'I hope not'), write('“Eu não gosto de acordar cedo.” — Responda “Nem eu.”', 'Neither do I', 'Nor do I', 'Me neither')]),

    L('c1-argument', 'C1', 'Argumentar e contra-argumentar',
      `<p><b>Introduzir:</b> <i>There is a strong case for…</i></p>
      <p><b>Acrescentar:</b> <i>Moreover</i> · <i>What is more</i></p>
      <p><b>Conceder e rebater:</b> <i>Admittedly, …; nonetheless, …</i> · <i>While it is true that…, this overlooks…</i></p>
      <p><b>Concluir:</b> <i>On balance</i> · <i>All things considered</i></p>`,
      [['There is a strong case for remote work.', 'Há bons argumentos a favor do trabalho remoto.'], ['Admittedly, it is expensive; nonetheless, it is worth it.', 'É verdade que é caro; ainda assim, vale a pena.'], ['On balance, the benefits outweigh the costs.', 'No geral, os benefícios superam os custos.'], ['This argument overlooks an important fact.', 'Esse argumento ignora um fato importante.']],
      [mc('___, the plan has flaws; nonetheless, it is our best option.', 0, 'Admittedly', 'Moreover', 'Therefore'), mc('Qual expressão conclui ponderando os dois lados?', 2, 'What is more', 'For instance', 'On balance'), fill('The benefits ___ the costs. (superam)', '(out…)', 'outweigh'), fill('There is a strong ___ for changing the law.', '(argumento)', 'case'),
        order('Esse argumento ignora um fato importante.', 'This argument overlooks an important fact'), write('Além disso, é mais barato.', 'Moreover, it is cheaper', 'What is more, it is cheaper', 'Furthermore, it is cheaper', 'Besides, it is cheaper', "Moreover, it's cheaper")]),
  );
})();
