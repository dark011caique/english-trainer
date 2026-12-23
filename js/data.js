/* ===== Conteúdo do curso =====
   Para adicionar lições: copie um objeto de LESSONS e edite.
   Tipos de exercício:
   mc    -> { t:'mc', q, options:[], answer:<índice> }
   fill  -> { t:'fill', q:'I ___ a student.', hint:'(be)', answers:['am'] }
   order -> { t:'order', pt:'tradução', words:[...], answers:['frase correta', ...] }
   write -> { t:'write', pt:'Eu sou estudante.', answers:['I am a student'] }
   (listen e speak são gerados automaticamente a partir de "phrases")
*/

const LEVELS = [
  { id: 'A1', name: 'Iniciante', desc: 'Frases simples do dia a dia' },
  { id: 'A2', name: 'Básico', desc: 'Passado, futuro e comparações' },
  { id: 'B1', name: 'Intermediário', desc: 'Experiências, conselhos e hipóteses' },
  { id: 'B2', name: 'Intermediário avançado', desc: 'Condicionais e voz passiva' },
  { id: 'C1', name: 'Avançado', desc: 'Nuances, inversões e expressões idiomáticas (lições geradas por IA)' },
];

const PLACEMENT = [
  { lv: 'A1', t: 'mc', q: 'My name ___ Ana.', options: ['am', 'is', 'are'], answer: 1 },
  { lv: 'A1', t: 'mc', q: 'She ___ two brothers.', options: ['have', 'haves', 'has'], answer: 2 },
  { lv: 'A1', t: 'mc', q: 'There ___ a book on the table.', options: ['is', 'are', 'be'], answer: 0 },
  { lv: 'A2', t: 'mc', q: 'Yesterday I ___ to the cinema.', options: ['go', 'went', 'goed'], answer: 1 },
  { lv: 'A2', t: 'mc', q: 'She is ___ than her sister.', options: ['more tall', 'tallest', 'taller'], answer: 2 },
  { lv: 'A2', t: 'mc', q: 'I am ___ a book right now.', options: ['reading', 'read', 'reads'], answer: 0 },
  { lv: 'B1', t: 'mc', q: 'I have lived here ___ 2015.', options: ['for', 'since', 'from'], answer: 1 },
  { lv: 'B1', t: 'mc', q: 'You look sick. You ___ see a doctor.', options: ['should', 'can to', 'must to'], answer: 0 },
  { lv: 'B1', t: 'mc', q: 'If it ___ tomorrow, we will stay home.', options: ['will rain', 'rains', 'rained'], answer: 1 },
  { lv: 'B2', t: 'mc', q: 'If I ___ rich, I would travel the world.', options: ['am', 'will be', 'were'], answer: 2 },
  { lv: 'B2', t: 'mc', q: 'The contract ___ by the board before the end of the month.', options: ['will have been approved', 'will approve', 'has been approving'], answer: 0 },
  { lv: 'B2', t: 'mc', q: 'I wish I ___ more free time.', options: ['had', 'have', 'would have'], answer: 0 },
  { lv: 'C1', t: 'mc', q: 'Had I known about the delay, I ___ earlier.', options: ['would leave', 'would have left', 'had left'], answer: 1 },
  { lv: 'C1', t: 'mc', q: 'Not only ___ late, but he also forgot the documents.', options: ['he arrived', 'arrived he', 'did he arrive'], answer: 2 },
  { lv: 'C1', t: 'mc', q: "I'd rather you ___ smoke in here, if you don't mind.", options: ["don't", "didn't", "wouldn't"], answer: 1 },
];

const LESSONS = [
  /* ---------------- A1 ---------------- */
  {
    id: 'a1-be', level: 'A1', title: 'Verb to be (am / is / are)',
    theory: `
      <p>O verbo <b>to be</b> significa <i>ser/estar</i>.</p>
      <table><tr><th>Pronome</th><th>Verbo</th><th>Exemplo</th></tr>
      <tr><td>I</td><td>am</td><td>I am a student.</td></tr>
      <tr><td>He / She / It</td><td>is</td><td>She is happy.</td></tr>
      <tr><td>You / We / They</td><td>are</td><td>They are friends.</td></tr></table>
      <p><b>Negativa:</b> am not, isn't, aren't. <b>Pergunta:</b> inverta → <i>Are you ready?</i></p>`,
    phrases: [
      { en: 'I am a student.', pt: 'Eu sou estudante.' },
      { en: 'She is my sister.', pt: 'Ela é minha irmã.' },
      { en: 'We are from Brazil.', pt: 'Nós somos do Brasil.' },
      { en: 'Are you happy today?', pt: 'Você está feliz hoje?' },
    ],
    ex: [
      { t: 'mc', q: 'She ___ a teacher.', options: ['am', 'is', 'are'], answer: 1 },
      { t: 'fill', q: 'I ___ from Brazil.', hint: '(be)', answers: ['am'] },
      { t: 'fill', q: 'They ___ my friends.', hint: '(be)', answers: ['are'] },
      { t: 'mc', q: '___ you happy?', options: ['Is', 'Am', 'Are'], answer: 2 },
      { t: 'order', pt: 'Ele não está em casa.', words: ['He', 'is', 'not', 'at', 'home'], answers: ['He is not at home', "He isn't at home"] },
      { t: 'write', pt: 'Eu sou estudante.', answers: ['I am a student'] },
    ],
  },
  {
    id: 'a1-present', level: 'A1', title: 'Present Simple (rotinas)',
    theory: `
      <p>Usamos o <b>Present Simple</b> para rotinas e fatos.</p>
      <p>I / you / we / they → verbo base: <i>I work</i>.<br>
      He / she / it → verbo + <b>s</b>: <i>She works</i> (go → goes, study → studies).</p>
      <p><b>Negativa:</b> don't / doesn't + verbo base: <i>He doesn't like tea.</i><br>
      <b>Pergunta:</b> Do / Does + sujeito + verbo base: <i>Does she work here?</i></p>`,
    phrases: [
      { en: 'I work every day.', pt: 'Eu trabalho todos os dias.' },
      { en: 'He drinks coffee in the morning.', pt: 'Ele toma café de manhã.' },
      { en: 'Do you speak English?', pt: 'Você fala inglês?' },
      { en: 'She does not like pizza.', pt: 'Ela não gosta de pizza.' },
    ],
    ex: [
      { t: 'mc', q: 'He ___ coffee every morning.', options: ['drink', 'drinks', 'drinking'], answer: 1 },
      { t: 'fill', q: 'She ___ to school by bus.', hint: '(go)', answers: ['goes'] },
      { t: 'mc', q: '___ you speak English?', options: ['Do', 'Does', 'Are'], answer: 0 },
      { t: 'fill', q: 'He ___ like fish.', hint: '(negativa: não gosta)', answers: ["doesn't", 'does not'] },
      { t: 'order', pt: 'Ela não gosta de café.', words: ['She', 'does', 'not', 'like', 'coffee'], answers: ['She does not like coffee', "She doesn't like coffee"] },
      { t: 'write', pt: 'Eu trabalho todos os dias.', answers: ['I work every day', 'I work everyday'] },
    ],
  },
  {
    id: 'a1-articles', level: 'A1', title: 'Artigos e plural (a / an / the)',
    theory: `
      <p><b>a</b> antes de som de consoante: <i>a book</i>. <b>an</b> antes de som de vogal: <i>an apple</i>.<br>
      <b>the</b> para algo específico ou já conhecido: <i>The sun is hot.</i></p>
      <p><b>Plural:</b> +s (cats), +es depois de s/x/ch/sh (boxes), consoante+y → ies (city → cities).
      Irregulares: child → children, man → men, woman → women, person → people.</p>`,
    phrases: [
      { en: 'I have a cat.', pt: 'Eu tenho um gato.' },
      { en: 'She eats an apple every day.', pt: 'Ela come uma maçã todo dia.' },
      { en: 'The children are in the garden.', pt: 'As crianças estão no jardim.' },
    ],
    ex: [
      { t: 'mc', q: 'I have ___ apple.', options: ['a', 'an', 'the'], answer: 1 },
      { t: 'fill', q: 'There are two ___ on the table.', hint: '(box)', answers: ['boxes'] },
      { t: 'fill', q: 'I have three ___ .', hint: '(child)', answers: ['children'] },
      { t: 'mc', q: '___ sun is very hot today.', options: ['A', 'An', 'The'], answer: 2 },
      { t: 'order', pt: 'Eu tenho uma casa grande.', words: ['I', 'have', 'a', 'big', 'house'], answers: ['I have a big house'] },
      { t: 'write', pt: 'Eu tenho um gato.', answers: ['I have a cat'] },
    ],
  },

  /* ---------------- A2 ---------------- */
  {
    id: 'a2-past', level: 'A2', title: 'Past Simple',
    theory: `
      <p>Usamos o <b>Past Simple</b> para ações terminadas no passado.</p>
      <p>Regulares: verbo + <b>ed</b> (work → worked, study → studied).<br>
      Irregulares: go → <b>went</b>, have → <b>had</b>, see → <b>saw</b>, buy → <b>bought</b>, eat → <b>ate</b>.</p>
      <p><b>Negativa:</b> didn't + verbo base: <i>I didn't go.</i><br>
      <b>Pergunta:</b> Did + sujeito + verbo base: <i>Did you see him?</i></p>`,
    phrases: [
      { en: 'I went to the beach yesterday.', pt: 'Eu fui à praia ontem.' },
      { en: 'She bought a new phone.', pt: 'Ela comprou um celular novo.' },
      { en: 'Did you watch the game last night?', pt: 'Você assistiu ao jogo ontem à noite?' },
      { en: 'We did not have time.', pt: 'Nós não tivemos tempo.' },
    ],
    ex: [
      { t: 'mc', q: 'Yesterday I ___ to the cinema.', options: ['go', 'went', 'goed'], answer: 1 },
      { t: 'fill', q: 'She ___ a new car last week.', hint: '(buy)', answers: ['bought'] },
      { t: 'mc', q: '___ you see that movie?', options: ['Do', 'Did', 'Were'], answer: 1 },
      { t: 'fill', q: 'They ___ not come to the party.', hint: '(negativa)', answers: ['did'] },
      { t: 'order', pt: 'Nós comemos pizza ontem.', words: ['We', 'ate', 'pizza', 'yesterday'], answers: ['We ate pizza yesterday', 'Yesterday we ate pizza'] },
      { t: 'write', pt: 'Eu fui à praia ontem.', answers: ['I went to the beach yesterday', 'Yesterday I went to the beach'] },
    ],
  },
  {
    id: 'a2-continuous', level: 'A2', title: 'Present Continuous e going to',
    theory: `
      <p><b>Present Continuous</b> = ação acontecendo agora: <i>am/is/are + verbo-ing</i><br>
      <i>I am reading a book.</i></p>
      <p><b>Going to</b> = planos futuros: <i>am/is/are going to + verbo base</i><br>
      <i>We are going to travel next month.</i></p>`,
    phrases: [
      { en: 'I am studying English now.', pt: 'Estou estudando inglês agora.' },
      { en: 'They are going to travel next month.', pt: 'Eles vão viajar no mês que vem.' },
      { en: 'What are you doing?', pt: 'O que você está fazendo?' },
    ],
    ex: [
      { t: 'mc', q: 'I am ___ a book right now.', options: ['read', 'reading', 'reads'], answer: 1 },
      { t: 'fill', q: 'She is ___ TV at the moment.', hint: '(watch)', answers: ['watching'] },
      { t: 'mc', q: 'We ___ going to visit my aunt tomorrow.', options: ['is', 'am', 'are'], answer: 2 },
      { t: 'fill', q: 'He is going to ___ a letter.', hint: '(write)', answers: ['write'] },
      { t: 'order', pt: 'Eles vão jogar futebol amanhã.', words: ['They', 'are', 'going', 'to', 'play', 'football', 'tomorrow'], answers: ['They are going to play football tomorrow', 'Tomorrow they are going to play football', 'They are going to play soccer tomorrow'] },
      { t: 'write', pt: 'Estou estudando inglês agora.', answers: ['I am studying English now', 'I am studying English right now'] },
    ],
  },
  {
    id: 'a2-comparatives', level: 'A2', title: 'Comparativos e superlativos',
    theory: `
      <p><b>Comparativo</b> (mais ... que): adjetivo curto + <b>er</b> + than → <i>taller than</i>.<br>
      Adjetivo longo: <b>more</b> + adjetivo + than → <i>more expensive than</i>.</p>
      <p><b>Superlativo</b> (o mais ...): <b>the</b> + adj + <b>est</b> → <i>the tallest</i>; <b>the most</b> + adj → <i>the most beautiful</i>.</p>
      <p>Irregulares: good → better → the best; bad → worse → the worst.</p>`,
    phrases: [
      { en: 'My brother is taller than me.', pt: 'Meu irmão é mais alto que eu.' },
      { en: 'This is the best restaurant in town.', pt: 'Este é o melhor restaurante da cidade.' },
      { en: 'English is more interesting than I thought.', pt: 'Inglês é mais interessante do que eu pensava.' },
    ],
    ex: [
      { t: 'mc', q: 'She is ___ than her sister.', options: ['more tall', 'tallest', 'taller'], answer: 2 },
      { t: 'fill', q: 'This book is ___ than that one.', hint: '(interesting)', answers: ['more interesting'] },
      { t: 'fill', q: 'He is the ___ student in the class.', hint: '(good)', answers: ['best'] },
      { t: 'mc', q: 'Today is ___ day of my life!', options: ['the happiest', 'happier', 'most happy'], answer: 0 },
      { t: 'order', pt: 'Meu carro é mais rápido que o seu.', words: ['My', 'car', 'is', 'faster', 'than', 'yours'], answers: ['My car is faster than yours'] },
      { t: 'write', pt: 'Este é o melhor filme.', answers: ['This is the best movie', 'This is the best film'] },
    ],
  },

  /* ---------------- B1 ---------------- */
  {
    id: 'b1-perfect', level: 'B1', title: 'Present Perfect',
    theory: `
      <p><b>have / has + particípio</b>. Usamos para experiências, ações recentes ou que continuam até agora.</p>
      <p><i>I have visited Paris.</i> (experiência)<br>
      <i>She has lived here for 5 years.</i> (<b>for</b> + período)<br>
      <i>I have lived here since 2015.</i> (<b>since</b> + ponto no tempo)</p>
      <p>Particípios irregulares: be → been, go → gone, see → seen, do → done, write → written.</p>`,
    phrases: [
      { en: 'I have never been to London.', pt: 'Eu nunca fui a Londres.' },
      { en: 'She has lived here for five years.', pt: 'Ela mora aqui há cinco anos.' },
      { en: 'Have you finished your homework yet?', pt: 'Você já terminou a lição de casa?' },
    ],
    ex: [
      { t: 'mc', q: 'I have lived here ___ 2015.', options: ['for', 'since', 'from'], answer: 1 },
      { t: 'mc', q: 'She has worked here ___ three years.', options: ['for', 'since', 'during'], answer: 0 },
      { t: 'fill', q: 'I have never ___ sushi.', hint: '(eat)', answers: ['eaten'] },
      { t: 'fill', q: 'He has already ___ the report.', hint: '(write)', answers: ['written'] },
      { t: 'order', pt: 'Você já viu esse filme?', words: ['Have', 'you', 'seen', 'this', 'movie', 'yet'], answers: ['Have you seen this movie yet', 'Have you seen this film yet', 'Have you ever seen this movie'] },
      { t: 'write', pt: 'Eu nunca fui a Londres.', answers: ['I have never been to London', "I've never been to London"] },
    ],
  },
  {
    id: 'b1-modals', level: 'B1', title: 'Modais (should, must, might)',
    theory: `
      <p>Verbos modais são seguidos do verbo <b>base</b> (sem to):</p>
      <ul><li><b>should</b> = conselho: <i>You should rest.</i></li>
      <li><b>must</b> = obrigação forte/certeza: <i>You must wear a seatbelt.</i></li>
      <li><b>have to</b> = obrigação: <i>I have to work tomorrow.</i></li>
      <li><b>might</b> = possibilidade: <i>It might rain.</i></li>
      <li><b>mustn't</b> = proibido; <b>don't have to</b> = não é necessário.</li></ul>`,
    phrases: [
      { en: 'You should see a doctor.', pt: 'Você deveria ir ao médico.' },
      { en: 'I have to wake up early tomorrow.', pt: 'Tenho que acordar cedo amanhã.' },
      { en: 'It might rain this afternoon.', pt: 'Pode ser que chova esta tarde.' },
    ],
    ex: [
      { t: 'mc', q: 'You look tired. You ___ rest.', options: ['should', 'can to', 'must to'], answer: 0 },
      { t: 'mc', q: 'You ___ park here. It is forbidden.', options: ["don't have to", "mustn't", "might"], answer: 1 },
      { t: 'fill', q: 'I ___ to work on Saturday. (é obrigatório)', hint: '(have)', answers: ['have'] },
      { t: 'mc', q: 'We ___ go out tonight, but I am not sure.', options: ['might', 'should to', 'have'], answer: 0 },
      { t: 'order', pt: 'Você deveria estudar mais.', words: ['You', 'should', 'study', 'more'], answers: ['You should study more'] },
      { t: 'write', pt: 'Você deveria ir ao médico.', answers: ['You should see a doctor', 'You should go to the doctor', 'You should go see a doctor'] },
    ],
  },
  {
    id: 'b1-conditional', level: 'B1', title: 'Primeira condicional (if + will)',
    theory: `
      <p>Para situações <b>reais ou prováveis</b> no futuro:</p>
      <p><b>If + Present Simple, will + verbo base</b><br>
      <i>If it rains, we will stay home.</i><br>
      <i>I will call you if I have time.</i></p>
      <p>Atenção: <b>nunca</b> use <i>will</i> logo depois de <i>if</i>.</p>`,
    phrases: [
      { en: 'If it rains, we will stay home.', pt: 'Se chover, ficaremos em casa.' },
      { en: 'If you study, you will pass the exam.', pt: 'Se você estudar, vai passar na prova.' },
      { en: 'I will help you if you ask me.', pt: 'Eu ajudo você se você pedir.' },
    ],
    ex: [
      { t: 'mc', q: 'If it ___ tomorrow, we will stay home.', options: ['will rain', 'rains', 'rained'], answer: 1 },
      { t: 'fill', q: 'If she studies, she ___ pass the test.', hint: '(will)', answers: ['will'] },
      { t: 'fill', q: 'If we ___ late, we will miss the bus.', hint: '(be)', answers: ['are'] },
      { t: 'mc', q: 'I ___ you if you need help.', options: ['help', 'will help', 'helped'], answer: 1 },
      { t: 'order', pt: 'Se você me ligar, eu vou atender.', words: ['If', 'you', 'call', 'me', 'I', 'will', 'answer'], answers: ['If you call me I will answer', "If you call me I'll answer", 'I will answer if you call me'] },
      { t: 'write', pt: 'Se chover, ficaremos em casa.', answers: ['If it rains we will stay home', 'If it rains we will stay at home'] },
    ],
  },

  /* ---------------- B2 ---------------- */
  {
    id: 'b2-conditionals', level: 'B2', title: 'Segunda e terceira condicionais',
    theory: `
      <p><b>2ª condicional</b> (situação irreal no presente/futuro):<br>
      <b>If + Past Simple, would + verbo base</b><br>
      <i>If I were rich, I would travel the world.</i> (com <i>be</i>, usa-se <b>were</b> para todos)</p>
      <p><b>3ª condicional</b> (passado que não aconteceu):<br>
      <b>If + Past Perfect, would have + particípio</b><br>
      <i>If I had studied, I would have passed.</i></p>`,
    phrases: [
      { en: 'If I were rich, I would travel the world.', pt: 'Se eu fosse rico, viajaria o mundo.' },
      { en: 'If I had known, I would have helped you.', pt: 'Se eu soubesse, teria ajudado você.' },
      { en: 'What would you do if you won the lottery?', pt: 'O que você faria se ganhasse na loteria?' },
    ],
    ex: [
      { t: 'mc', q: 'If I ___ rich, I would travel the world.', options: ['am', 'will be', 'were'], answer: 2 },
      { t: 'fill', q: 'If she had studied, she ___ have passed.', hint: '(would)', answers: ['would'] },
      { t: 'mc', q: 'If we ___ earlier, we would have caught the train.', options: ['left', 'had left', 'would leave'], answer: 1 },
      { t: 'fill', q: 'If I ___ you, I would accept the job.', hint: '(be)', answers: ['were'] },
      { t: 'order', pt: 'Se eu tivesse tempo, eu viajaria mais.', words: ['If', 'I', 'had', 'time', 'I', 'would', 'travel', 'more'], answers: ['If I had time I would travel more'] },
      { t: 'write', pt: 'Se eu fosse rico, viajaria o mundo.', answers: ['If I were rich I would travel the world', 'If I were rich I would travel around the world'] },
    ],
  },
  {
    id: 'b2-passive', level: 'B1', title: 'Voz passiva (básico)',
    theory: `
      <p>Foco na ação, não em quem a faz: <b>be + particípio</b>.</p>
      <p>Present: <i>English is spoken here.</i><br>
      Past: <i>The window was broken yesterday.</i><br>
      Present Perfect: <i>The work has been finished.</i><br>
      Future: <i>The results will be announced tomorrow.</i></p>
      <p>Quem faz a ação (opcional): <b>by</b> → <i>The book was written by Orwell.</i></p>`,
    phrases: [
      { en: 'English is spoken all over the world.', pt: 'O inglês é falado no mundo todo.' },
      { en: 'The book was written by George Orwell.', pt: 'O livro foi escrito por George Orwell.' },
      { en: 'The results will be announced tomorrow.', pt: 'Os resultados serão anunciados amanhã.' },
    ],
    ex: [
      { t: 'mc', q: 'The window ___ by the children yesterday.', options: ['broke', 'was broken', 'has broke'], answer: 1 },
      { t: 'fill', q: 'Spanish ___ spoken in many countries.', hint: '(be)', answers: ['is'] },
      { t: 'fill', q: 'The letter was ___ last week.', hint: '(send)', answers: ['sent'] },
      { t: 'mc', q: 'The new bridge ___ next year.', options: ['will build', 'will be built', 'is building'], answer: 1 },
      { t: 'order', pt: 'O carro foi lavado ontem.', words: ['The', 'car', 'was', 'washed', 'yesterday'], answers: ['The car was washed yesterday', 'Yesterday the car was washed'] },
      { t: 'write', pt: 'O livro foi escrito por George Orwell.', answers: ['The book was written by George Orwell'] },
    ],
  },
];
