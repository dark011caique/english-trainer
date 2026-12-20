/* Temas extras de vocabulário: [inglês, português, nível] */
Object.assign(VOCAB, {
  family: { name: 'Família e pessoas', emoji: '👨‍👩‍👧', words: [
    ['mother', 'mãe', 'A1'], ['father', 'pai', 'A1'], ['sister', 'irmã', 'A1'], ['brother', 'irmão', 'A1'], ['grandmother', 'avó', 'A1'],
    ['uncle', 'tio', 'A1'], ['cousin', 'primo(a)', 'A1'], ['husband', 'marido', 'A2'], ['relative', 'parente', 'A2'], ['niece', 'sobrinha', 'A2'],
    ['stepfather', 'padrasto', 'B1'], ['sibling', 'irmão/irmã', 'B1'], ['ancestor', 'antepassado', 'B2'], ['orphan', 'órfão', 'B2']] },
  clothes: { name: 'Roupas', emoji: '👕', words: [
    ['shirt', 'camisa', 'A1'], ['shoes', 'sapatos', 'A1'], ['dress', 'vestido', 'A1'], ['jacket', 'jaqueta', 'A1'], ['socks', 'meias', 'A1'],
    ['trousers', 'calças', 'A2'], ['sweater', 'suéter', 'A2'], ['scarf', 'cachecol', 'A2'], ['glove', 'luva', 'A2'], ['belt', 'cinto', 'A2'],
    ['sleeve', 'manga', 'B1'], ['fabric', 'tecido', 'B1'], ['tailor', 'alfaiate', 'B2'], ['wardrobe', 'guarda-roupa', 'B1']] },
  animals: { name: 'Animais', emoji: '🐶', words: [
    ['dog', 'cachorro', 'A1'], ['cat', 'gato', 'A1'], ['bird', 'pássaro', 'A1'], ['fish', 'peixe', 'A1'], ['horse', 'cavalo', 'A1'],
    ['rabbit', 'coelho', 'A2'], ['monkey', 'macaco', 'A2'], ['snake', 'cobra', 'A2'], ['turtle', 'tartaruga', 'A2'], ['dolphin', 'golfinho', 'A2'],
    ['squirrel', 'esquilo', 'B1'], ['butterfly', 'borboleta', 'B1'], ['eagle', 'águia', 'B1'], ['hedgehog', 'ouriço', 'B2']] },
  sports: { name: 'Esportes', emoji: '⚽', words: [
    ['football', 'futebol', 'A1'], ['tennis', 'tênis', 'A1'], ['swimming', 'natação', 'A1'], ['team', 'time', 'A1'], ['player', 'jogador', 'A1'],
    ['match', 'partida', 'A2'], ['coach', 'treinador', 'A2'], ['score', 'placar', 'A2'], ['champion', 'campeão', 'B1'], ['stadium', 'estádio', 'A2'],
    ['referee', 'árbitro', 'B1'], ['tournament', 'torneio', 'B1'], ['athlete', 'atleta', 'B1'], ['penalty', 'pênalti', 'B2']] },
  transport: { name: 'Transporte', emoji: '🚌', words: [
    ['car', 'carro', 'A1'], ['bus', 'ônibus', 'A1'], ['train', 'trem', 'A1'], ['bike', 'bicicleta', 'A1'], ['taxi', 'táxi', 'A1'],
    ['subway', 'metrô', 'A2'], ['ship', 'navio', 'A2'], ['truck', 'caminhão', 'A2'], ['motorbike', 'moto', 'A2'], ['platform', 'plataforma', 'B1'],
    ['commuter', 'quem faz trajeto diário', 'B2'], ['highway', 'rodovia', 'B1'], ['ferry', 'balsa', 'B1'], ['roundabout', 'rotatória', 'B2']] },
  school: { name: 'Escola e estudos', emoji: '🎓', words: [
    ['teacher', 'professor', 'A1'], ['student', 'aluno', 'A1'], ['book', 'livro', 'A1'], ['lesson', 'lição', 'A1'], ['homework', 'lição de casa', 'A1'],
    ['exam', 'prova', 'A2'], ['grade', 'nota', 'A2'], ['subject', 'matéria', 'A2'], ['university', 'universidade', 'A2'], ['degree', 'diploma', 'B1'],
    ['scholarship', 'bolsa de estudos', 'B1'], ['lecture', 'palestra', 'B1'], ['assignment', 'trabalho', 'B2'], ['curriculum', 'currículo escolar', 'B2']] },
  shopping: { name: 'Compras', emoji: '🛍️', words: [
    ['shop', 'loja', 'A1'], ['price', 'preço', 'A1'], ['money', 'dinheiro', 'A1'], ['cheap', 'barato', 'A1'], ['expensive', 'caro', 'A1'],
    ['discount', 'desconto', 'A2'], ['receipt', 'recibo', 'A2'], ['basket', 'cesta', 'A2'], ['cashier', 'caixa', 'A2'], ['refund', 'reembolso', 'B1'],
    ['bargain', 'pechincha', 'B1'], ['warranty', 'garantia', 'B2'], ['customer', 'cliente', 'A2'], ['wholesale', 'atacado', 'B2']] },
  weather: { name: 'Clima e tempo', emoji: '⛅', words: [
    ['sunny', 'ensolarado', 'A1'], ['cloudy', 'nublado', 'A1'], ['windy', 'ventoso', 'A1'], ['snow', 'neve', 'A1'], ['hot', 'quente', 'A1'],
    ['cold', 'frio', 'A1'], ['thunder', 'trovão', 'A2'], ['lightning', 'relâmpago', 'A2'], ['fog', 'neblina', 'A2'], ['umbrella', 'guarda-chuva', 'A2'],
    ['humid', 'úmido', 'B1'], ['forecast', 'previsão', 'B1'], ['hurricane', 'furacão', 'B2'], ['heatwave', 'onda de calor', 'B2']] },
  idioms: { name: 'Verbos úteis', emoji: '🔧', words: [
    ['borrow', 'pegar emprestado', 'A2'], ['lend', 'emprestar', 'A2'], ['cancel', 'cancelar', 'A2'], ['arrive', 'chegar', 'A1'], ['forget', 'esquecer', 'A1'],
    ['improve', 'melhorar', 'A2'], ['explain', 'explicar', 'A2'], ['decide', 'decidir', 'A2'], ['suggest', 'sugerir', 'B1'], ['achieve', 'alcançar', 'B1'],
    ['postpone', 'adiar', 'B2'], ['whisper', 'sussurrar', 'B1'], ['reduce', 'reduzir', 'B1'], ['guess', 'adivinhar', 'B1']] },
});
