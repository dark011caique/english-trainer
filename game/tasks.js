'use strict';
/* NPCs, tarefas (todos os tipos) e perguntas de batalha. */
const LV = ['A1', 'A2', 'B1', 'B2', 'C1'];
const NEED = { A1: 4, A2: 2, B1: 2, B2: 2, C1: 1 }; // tarefas concluídas para liberar o próximo nível
const LV_INFO = { A1: 'Iniciante', A2: 'Básico', B1: 'Intermediário', B2: 'Intermediário avançado', C1: 'Avançado' };

const NPCS = {
  rita: { w: 'office', x: 3, y: 2, name: 'Rita', em: '💁‍♀️' }, tom: { w: 'office', x: 6, y: 9, name: 'Tom', em: '🧑‍💻' },
  sam: { w: 'office', x: 19, y: 10, name: 'Sam', em: '🧑‍🔧' }, carter: { w: 'office', x: 20, y: 4, name: 'Ms. Carter', em: '👩‍💼' },
  lee: { w: 'office', x: 12, y: 9, name: 'Mr. Lee', em: '🧑‍💼' }, hayes: { w: 'office', x: 7, y: 10, name: 'Dir. Hayes', em: '🕴️' },
  baker: { w: 'rpg', x: 4, y: 3, name: 'Tom (padeiro)', em: '🧑‍🍳' }, inn: { w: 'rpg', x: 18, y: 11, name: 'Marta', em: '👩‍🌾' },
  guild: { w: 'rpg', x: 15, y: 7, name: 'Brenna', em: '🧙‍♀️' }, guard: { w: 'rpg', x: 18, y: 4, name: 'Gareth', em: '💂' },
  king: { w: 'rpg', x: 21, y: 4, name: 'Rei Alaric', em: '🤴' },
};

const fetchT = (id, world, lv, title, en, pt, want, items, xp) => ({ id, world, lv, type: 'fetch', title, en, pt, want, items, xp });
const it = (en, em, x, y) => ({ en, em, x, y });
const sp = (en, em, x, y) => ({ en, em, x, y });

const EXTRA = [
  /* ================= ESCRITÓRIO ================= */
  // A1
  fetchT('of1', 'office', 'A1', 'Pegue o café', 'Get a cup of coffee.', 'Pegue uma xícara de café.', { coffee: 1 },
    [it('coffee', '☕', 10, 2), it('milk', '🥛', 11, 2), it('juice', '🧃', 12, 2), it('tea', '🍵', 13, 2), it('apple', '🍎', 14, 2)]),
  fetchT('of2', 'office', 'A1', 'Material de escritório', 'Bring me a pen and a notebook.', 'Traga-me uma caneta e um caderno.', { pen: 1, notebook: 1 },
    [it('pen', '🖊️', 3, 10), it('notebook', '📓', 6, 10), it('scissors', '✂️', 9, 10), it('ruler', '📏', 12, 10), it('paper clip', '📎', 14, 9)]),
  fetchT('of3', 'office', 'A1', 'O livro azul', 'Take the blue book.', 'Pegue o livro azul.', { 'blue book': 1 },
    [it('red book', '📕', 2, 9), it('green book', '📗', 4, 9), it('blue book', '📘', 9, 9), it('orange book', '📙', 13, 9)]),
  { id: 'og1', world: 'office', lv: 'A1', type: 'goto', title: 'Passeio pelo escritório', en: 'Go to the kitchen. Then go to the meeting room.', pt: 'Vá até a cozinha. Depois vá até a sala de reunião.', steps: [{ zone: 'kitchen', say: 'the kitchen' }, { zone: 'meeting', say: 'the meeting room' }] },
  { id: 'os1', world: 'office', lv: 'A1', type: 'search', title: 'Procure suas coisas', en: 'Find your name tag, your keys and your phone.', pt: 'Encontre seu crachá, suas chaves e seu celular.', showSpots: true, want: ['name tag', 'keys', 'phone'],
    spots: [sp('name tag', '🏷️', 6, 3), sp('keys', '🔑', 10, 3), sp('phone', '📱', 5, 9), sp('headphones', '🎧', 3, 5), sp('battery', '🔋', 14, 4), sp('glasses', '👓', 8, 12)] },
  // A2
  fetchT('of4', 'office', 'A2', 'Lanche da reunião', 'Get two coffees and a sandwich for the meeting.', 'Pegue dois cafés e um sanduíche para a reunião.', { coffee: 2, sandwich: 1 },
    [it('coffee', '☕', 10, 2), it('sandwich', '🥪', 11, 2), it('donut', '🍩', 12, 2), it('coffee', '☕', 13, 2), it('milk', '🥛', 14, 2)]),
  { id: 'os2', world: 'office', lv: 'A2', type: 'search', title: 'Mesas bagunçadas', en: 'Look at the desks. Find the charger, the USB drive and the folder.', pt: 'Olhe as mesas. Encontre o carregador, o pen drive e a pasta.', showSpots: false, want: ['charger', 'USB drive', 'folder'],
    spots: [sp('charger', '🔌', 3, 9), sp('USB drive', '💾', 10, 10), sp('folder', '📁', 6, 12), sp('mouse', '🖱️', 2, 10), sp('keyboard', '⌨️', 8, 12), sp('headphones', '🎧', 13, 12)] },
  // B1
  { id: 'os3', world: 'office', lv: 'B1', type: 'search', title: 'Pistas com preposições', en: 'The USB drive is next to the printer. The report is on the meeting table. The keys are behind the plant in the reception.', pt: 'O pen drive está ao lado da impressora. O relatório está na mesa de reunião. As chaves estão atrás da planta na recepção.', showSpots: false, want: ['USB drive', 'report', 'keys'],
    spots: [sp('USB drive', '💾', 13, 10), sp('report', '📄', 19, 2), sp('keys', '🔑', 7, 1), sp('paper clip', '📎', 1, 1), sp('pen', '🖊️', 3, 1), sp('mug', '☕', 12, 1), sp('battery', '🔋', 17, 5), sp('headphones', '🎧', 2, 11)] },
  // B2
  { id: 'os4', world: 'office', lv: 'B2', type: 'search', title: 'Pistas na voz passiva', en: 'The contract was left in the room where the servers are kept. The badge was dropped next to the coffee machine. The laptop was lent to the colleague whose desk is closest to the printer.', pt: 'O contrato foi deixado na sala dos servidores. O crachá caiu ao lado da máquina de café. O notebook foi emprestado ao colega cuja mesa fica mais perto da impressora.', showSpots: false, want: ['contract', 'badge', 'laptop'],
    spots: [sp('contract', '📑', 18, 9), sp('badge', '🪪', 12, 2), sp('laptop', '💻', 12, 10), sp('charger', '🔌', 5, 10), sp('notes', '🗒️', 21, 10), sp('tablet', '📱', 3, 3)] },
  // C1
  { id: 'os5', world: 'office', lv: 'C1', type: 'search', title: 'Pistas com inferência', en: 'Unless I am mistaken, the investor deck was last seen wherever presentations are usually given; the keycard, should it still exist, ought to be where visitors are meant to wait; and the NDA, I gather, is lying in the one room no outsider is supposed to enter.', pt: 'Se não me engano, a apresentação para investidores foi vista pela última vez onde se fazem apresentações; o cartão de acesso, se ainda existir, deve estar onde os visitantes esperam; e o NDA, pelo que entendi, está na única sala em que estranhos não podem entrar.', showSpots: false, want: ['investor deck', 'keycard', 'NDA'],
    spots: [sp('investor deck', '📊', 22, 1), sp('keycard', '💳', 3, 4), sp('NDA', '📜', 21, 10), sp('cup', '🥤', 9, 3), sp('lotion', '🧴', 5, 12), sp('bell', '🔔', 1, 5)] },

  /* ================= RPG ================= */
  // A1
  fetchT('rf1', 'rpg', 'A1', 'Compras no mercado', 'Get an apple and some bread.', 'Pegue uma maçã e um pouco de pão.', { apple: 1, bread: 1 },
    [it('apple', '🍎', 2, 3), it('bread', '🍞', 3, 3), it('cheese', '🧀', 5, 3), it('fish', '🐟', 6, 3), it('carrot', '🥕', 7, 3)]),
  fetchT('rf2', 'rpg', 'A1', 'Equipamento do herói', 'Take the sword and the shield.', 'Pegue a espada e o escudo.', { sword: 1, shield: 1 },
    [it('sword', '🗡️', 10, 12), it('shield', '🛡️', 11, 12), it('bow', '🏹', 12, 12), it('axe', '🪓', 13, 12)]),
  { id: 'rg1', world: 'rpg', lv: 'A1', type: 'goto', title: 'Conheça a vila', en: 'Go to the fountain. Then go to the inn.', pt: 'Vá até a fonte. Depois vá até a estalagem.', steps: [{ zone: 'fountain', say: 'the fountain' }, { zone: 'inn', say: 'the inn' }] },
  { id: 'rs1', world: 'rpg', lv: 'A1', type: 'search', title: 'Tesouros na floresta', en: 'Find the key, the coin and the red mushroom in the forest.', pt: 'Encontre a chave, a moeda e o cogumelo vermelho na floresta.', showSpots: true, want: ['key', 'coin', 'red mushroom'],
    spots: [sp('key', '🔑', 4, 10), sp('coin', '🪙', 6, 10), sp('red mushroom', '🍄', 3, 12), sp('stick', '🪵', 5, 12), sp('acorn', '🌰', 5, 11)] },
  { id: 'rb1', world: 'rpg', lv: 'A1', type: 'battle', title: 'Slime na estrada', en: 'A slime is on the road. Defeat it!', pt: 'Um slime está na estrada. Derrote-o!', enemy: { em: '🟢', name: 'Slime', x: 6, y: 7, hp: 3 } },
  // A2
  fetchT('rf3', 'rpg', 'A2', 'Poções e mapa', 'Buy two potions and a map.', 'Compre duas poções e um mapa.', { potion: 2, map: 1 },
    [it('potion', '🧪', 2, 4), it('scroll', '📜', 3, 4), it('potion', '🧪', 5, 4), it('map', '🗺️', 6, 4), it('gem', '💎', 7, 4)]),
  { id: 'rb2', world: 'rpg', lv: 'A2', type: 'battle', title: 'O goblin ladrão', en: 'A goblin is stealing from travelers. Stop him!', pt: 'Um goblin está roubando viajantes. Pare-o!', enemy: { em: '👺', name: 'Goblin', x: 20, y: 7, hp: 3 } },
  // B1
  { id: 'rs3', world: 'rpg', lv: 'B1', type: 'search', title: 'Pistas com preposições', en: 'The ring is next to the fountain. The letter is between the market stalls. The key is in front of the inn.', pt: 'O anel está ao lado da fonte. A carta está entre as barracas do mercado. A chave está na frente da estalagem.', showSpots: false, want: ['ring', 'letter', 'key'],
    spots: [sp('ring', '💍', 11, 6), sp('letter', '✉️', 4, 2), sp('key', '🔑', 19, 11), sp('boot', '🥾', 7, 6), sp('coin', '🪙', 21, 7), sp('hammer', '🔨', 9, 12), sp('mushroom', '🍄', 5, 11)] },
  { id: 'rb3', world: 'rpg', lv: 'B1', type: 'battle', title: 'O troll da floresta', en: 'A troll blocks the forest path. Defeat it!', pt: 'Um troll bloqueia a trilha da floresta. Derrote-o!', enemy: { em: '🧌', name: 'Troll', x: 8, y: 12, hp: 4 } },
  // B2
  { id: 'rb4', world: 'rpg', lv: 'B2', type: 'battle', title: 'O capitão dos bandidos', en: 'The bandit captain is waiting near the inn.', pt: 'O capitão dos bandidos espera perto da estalagem.', enemy: { em: '🥷', name: 'Capitão bandido', x: 15, y: 12, hp: 4 } },
  // C1
  { id: 'rb5', world: 'rpg', lv: 'C1', type: 'battle', title: 'O grande dragão', en: 'The dragon guards the south. Face it, if you dare.', pt: 'O dragão guarda o sul. Enfrente-o, se tiver coragem.', enemy: { em: '🐉', name: 'Dragão', x: 21, y: 12, hp: 5 } },
];

/** Todas as tarefas: conversas (derivadas de QUESTS) + EXTRA. */
const ALL_TASKS = (() => {
  const talk = Object.entries(QUESTS).map(([id, q]) => {
    const n = NPCS[q.npc];
    return { id, world: q.world, lv: q.lv, type: 'talk', title: q.title, npc: q.npc, en: `Talk to ${n.name.replace(' (padeiro)', '')}.`, pt: `Converse com ${n.name}. Objetivos: ${q.goalsPt.join(' · ')}.` };
  });
  const list = talk.concat(EXTRA);
  const order = { talk: 0, fetch: 1, goto: 2, search: 3, battle: 4 };
  return list.sort((a, b) => LV.indexOf(a.lv) - LV.indexOf(b.lv) || order[a.type] - order[b.type]);
})();
const TYPE_INFO = { talk: ['💬', 'Conversa'], fetch: ['🧺', 'Pegar'], goto: ['🧭', 'Ir até'], search: ['🔍', 'Procurar'], battle: ['⚔️', 'Batalha'] };

/* ---------- Batalha: [pergunta, certa, errada1, errada2, explicação] ---------- */
const BATTLE = {
  A1: {
    atk: [
      ['Complete: I ___ a strong knight.', 'am', 'is', 'are', 'Com "I" usamos "am".'],
      ['Translate: espada', 'sword', 'shield', 'horse', '"Espada" = sword.'],
      ['Complete: She ___ a magic book.', 'has', 'have', 'are', 'Com he/she/it usamos "has".'],
      ['Choose: "Eu tenho três moedas."', 'I have three coins.', 'I has three coins.', 'I am three coins.', 'Com "I" usamos "have".'],
      ['Complete: There ___ a monster here.', 'is', 'are', 'am', '"A monster" é singular → "is".'],
      ['Translate: fogo', 'fire', 'water', 'wind', '"Fogo" = fire.'],
    ],
    def: [
      ['The slime says: "Hello! What is your name?"', 'My name is Alex.', 'I am name Alex.', 'You name Alex.', 'Use "My name is…" ou "I am…".'],
      ['The slime says: "Where are you from?"', 'I am from Brazil.', 'I from Brazil.', 'I am of Brazil.', 'Origem: "I am from…".'],
      ['The slime says: "Do you like gold?"', 'Yes, I do.', 'Yes, I like.', 'Yes, I am.', 'Resposta curta com "do": "Yes, I do."'],
      ['The slime says: "Give me your sword!"', 'No, it is my sword!', 'No, it is me sword!', 'No, is my sword!', 'Posse: "my". E é preciso o sujeito "it".'],
    ],
  },
  A2: {
    atk: [
      ['Complete: Yesterday I ___ the goblin.', 'fought', 'fight', 'fighting', 'Passado irregular de fight = fought.'],
      ['Complete: This sword is ___ than that one.', 'sharper', 'more sharp', 'sharpest', 'Adjetivo curto + -er para comparar.'],
      ['Complete: I ___ going to attack tomorrow.', 'am', 'will', 'do', '"Be going to": I am going to…'],
      ['Complete: How ___ potions do you have?', 'many', 'much', 'few', 'Contável (potions) → how many.'],
      ['Complete: He can ___ very fast.', 'run', 'runs', 'to run', 'Depois de "can" usa-se o verbo base.'],
    ],
    def: [
      ['The goblin says: "Give me your gold!"', 'I am sorry, but I can\'t. I need it.', 'I no can give.', 'I can not to give you.', 'Negativa de can: "can\'t" + verbo base, sem "to".'],
      ['The goblin says: "Why are you here?"', 'I got lost, so I came in.', 'I am lost, so I come here yesterday.', 'Because I losing.', 'Passado simples para ação terminada: got lost / came.'],
      ['The goblin says: "What are you going to do?"', 'I am going to leave quietly.', 'I go to leave quietly tomorrow.', 'I will leaving.', 'Plano: "am going to" + verbo base.'],
    ],
  },
  B1: {
    atk: [
      ['Complete: I ___ never lost a battle.', 'have', 'am', 'did', 'Experiência de vida → present perfect (have + particípio).'],
      ['Complete: If I ___ the shield, the arrow won\'t hurt me.', 'use', 'will use', 'used', '1ª condicional: if + presente.'],
      ['Complete: The wolf ___ by the hunters last week.', 'was chased', 'chased', 'has chase', 'Passiva no passado: was + particípio.'],
      ['Complete: He asked me ___ the cave.', 'to leave', 'leave', 'leaving', '"Ask someone to + verbo".'],
      ['Complete: You ___ wear armor; it is too dangerous without it.', 'must', 'can', 'might to', 'Obrigação forte: must.'],
    ],
    def: [
      ['The troll says: "Have you ever fought a troll?"', 'No, I haven\'t, but I\'m not afraid.', 'No, I didn\'t ever.', 'No, I never have fought.', 'Present perfect curto: "No, I haven\'t."'],
      ['The troll says: "If you surrender, I will let you go."', 'I won\'t surrender, even if you attack me.', 'I not surrender.', 'I don\'t surrender even you attack.', '"Won\'t" = will not; "even if" + presente.'],
      ['The troll says: "Why should I spare you?"', 'Because I have never hurt anyone.', 'Because I never hurted anyone.', 'Because I am never hurt.', '"Hurt" é irregular e aqui pede present perfect.'],
    ],
  },
  B2: {
    atk: [
      ['Complete: Had I known about the trap, I ___ the other path.', 'would have taken', 'would take', 'had taken', '3ª condicional: would have + particípio.'],
      ['Complete: The bridge ___ by the enemy before we arrived.', 'had been destroyed', 'was destroying', 'has destroyed', 'Passiva no past perfect.'],
      ['Complete: I wish I ___ a stronger sword.', 'had', 'have', 'would have', '"Wish" + passado simples para desejo no presente.'],
      ['Complete: He suggested ___ at dawn.', 'attacking', 'to attack', 'attack', '"Suggest" + gerúndio.'],
      ['Complete: By the time we arrive, they ___ gone.', 'will have', 'would have', 'have', 'Future perfect: will have + particípio.'],
    ],
    def: [
      ['The bandit says: "Surrender, or you will regret it."', 'If I were you, I would think twice before threatening me.', 'If I was you, I will think twice.', 'I think twice, if I am you.', '2ª condicional: if + were, would + verbo.'],
      ['The bandit says: "Who sent you?"', 'I\'m not at liberty to say, but it wasn\'t the king.', 'I am not liberty to say.', 'I can\'t to say who.', '"Not at liberty to say" é a expressão formal.'],
      ['The bandit says: "Your friends are surrounded."', 'Even if they were, we would still fight on.', 'Even they are, we will still fight.', 'Even if they are, we still would to fight.', '"Even if" + passado → would + verbo.'],
    ],
  },
  C1: {
    atk: [
      ['Complete: Not only ___ the dragon breathe fire, but it also flies.', 'does', 'is', 'has', 'Inversão após "Not only": does + sujeito + verbo.'],
      ['Complete: Seldom ___ such a beast.', 'have I seen', 'I have seen', 'did I saw', 'Inversão após advérbio negativo.'],
      ['Complete: The dragon, ___ scales are impenetrable, guards the hoard.', 'whose', 'which', 'who', '"Whose" indica posse.'],
      ['Complete: Should the shield ___, retreat at once.', 'fail', 'fails', 'failed', 'Condicional invertida: Should + sujeito + verbo base.'],
      ['Complete: I\'d rather you ___ behind.', 'stayed', 'stay', 'would stay', '"Would rather" + sujeito + passado simples.'],
    ],
    def: [
      ['The dragon says: "Mortals rarely survive my flames."', 'So I have heard, though I intend to be the exception.', 'I hear so, but I intending be exception.', 'So I heard but I will be exception.', 'Present perfect + "intend to" mantêm o registro formal.'],
      ['The dragon says: "What brings you to my lair?"', 'I came in the hope that we might reach an understanding.', 'I came for hope we reach understanding.', 'I come with hope that we might to understand.', '"In the hope that" + oração.'],
      ['The dragon says: "Why should I spare you?"', 'Because slaying me would gain you nothing, whereas sparing me could prove worthwhile.', 'Because to slay me gain nothing, spare me worth.', 'Because slaying me gains you nothing, while spare me could be worthy.', 'Gerúndio como sujeito e "whereas" para contraste.'],
    ],
  },
};
