/* Vocabulário por tema: [inglês, português, nível]. Usado nos jogos. */
const VOCAB = {
  food: { name: 'Comida', emoji: '🍎', words: [
    ['apple', 'maçã', 'A1'], ['bread', 'pão', 'A1'], ['cheese', 'queijo', 'A1'], ['chicken', 'frango', 'A1'], ['rice', 'arroz', 'A1'],
    ['water', 'água', 'A1'], ['milk', 'leite', 'A1'], ['dinner', 'jantar', 'A1'], ['vegetable', 'legume', 'A2'], ['delicious', 'delicioso', 'A2'],
    ['recipe', 'receita', 'A2'], ['ingredient', 'ingrediente', 'B1'], ['spicy', 'picante', 'B1'], ['leftovers', 'sobras', 'B2']] },
  travel: { name: 'Viagem', emoji: '✈️', words: [
    ['ticket', 'passagem', 'A1'], ['airport', 'aeroporto', 'A1'], ['hotel', 'hotel', 'A1'], ['passport', 'passaporte', 'A1'], ['luggage', 'bagagem', 'A2'],
    ['flight', 'voo', 'A2'], ['tourist', 'turista', 'A2'], ['journey', 'jornada', 'B1'], ['destination', 'destino', 'B1'], ['reservation', 'reserva', 'B1'],
    ['departure', 'partida', 'B1'], ['customs', 'alfândega', 'B2'], ['itinerary', 'roteiro', 'B2'], ['sightseeing', 'passeio turístico', 'B2']] },
  home: { name: 'Casa', emoji: '🏠', words: [
    ['kitchen', 'cozinha', 'A1'], ['bedroom', 'quarto', 'A1'], ['bathroom', 'banheiro', 'A1'], ['window', 'janela', 'A1'], ['door', 'porta', 'A1'],
    ['table', 'mesa', 'A1'], ['chair', 'cadeira', 'A1'], ['garden', 'jardim', 'A2'], ['furniture', 'móveis', 'A2'], ['neighbor', 'vizinho', 'A2'],
    ['apartment', 'apartamento', 'A2'], ['rent', 'aluguel', 'B1'], ['ceiling', 'teto', 'B1'], ['landlord', 'proprietário', 'B2']] },
  work: { name: 'Trabalho', emoji: '💼', words: [
    ['job', 'emprego', 'A1'], ['boss', 'chefe', 'A1'], ['office', 'escritório', 'A1'], ['meeting', 'reunião', 'A2'], ['salary', 'salário', 'A2'],
    ['colleague', 'colega de trabalho', 'A2'], ['deadline', 'prazo', 'B1'], ['employee', 'funcionário', 'B1'], ['career', 'carreira', 'B1'], ['resume', 'currículo', 'B1'],
    ['schedule', 'cronograma', 'B1'], ['promotion', 'promoção', 'B2'], ['negotiate', 'negociar', 'B2'], ['resign', 'pedir demissão', 'B2']] },
  health: { name: 'Corpo e saúde', emoji: '🩺', words: [
    ['head', 'cabeça', 'A1'], ['hand', 'mão', 'A1'], ['eye', 'olho', 'A1'], ['heart', 'coração', 'A1'], ['doctor', 'médico', 'A1'],
    ['stomach', 'estômago', 'A2'], ['headache', 'dor de cabeça', 'A2'], ['fever', 'febre', 'A2'], ['medicine', 'remédio', 'A2'], ['pain', 'dor', 'A2'],
    ['injury', 'lesão', 'B1'], ['symptom', 'sintoma', 'B1'], ['prescription', 'receita médica', 'B2'], ['recover', 'recuperar-se', 'B2']] },
  nature: { name: 'Natureza', emoji: '🌳', words: [
    ['tree', 'árvore', 'A1'], ['river', 'rio', 'A1'], ['mountain', 'montanha', 'A1'], ['flower', 'flor', 'A1'], ['rain', 'chuva', 'A1'],
    ['forest', 'floresta', 'A2'], ['ocean', 'oceano', 'A2'], ['weather', 'clima', 'A2'], ['island', 'ilha', 'A2'], ['storm', 'tempestade', 'B1'],
    ['environment', 'meio ambiente', 'B1'], ['drought', 'seca', 'B2'], ['wildlife', 'vida selvagem', 'B2'], ['landscape', 'paisagem', 'B1']] },
  tech: { name: 'Tecnologia', emoji: '💻', words: [
    ['computer', 'computador', 'A1'], ['phone', 'telefone', 'A1'], ['internet', 'internet', 'A1'], ['password', 'senha', 'A2'], ['screen', 'tela', 'A2'],
    ['keyboard', 'teclado', 'A2'], ['download', 'baixar', 'A2'], ['website', 'site', 'A2'], ['battery', 'bateria', 'A2'], ['software', 'programa', 'B1'],
    ['network', 'rede', 'B1'], ['update', 'atualizar', 'B1'], ['wireless', 'sem fio', 'B2'], ['encryption', 'criptografia', 'B2']] },
  feelings: { name: 'Sentimentos', emoji: '😊', words: [
    ['happy', 'feliz', 'A1'], ['sad', 'triste', 'A1'], ['angry', 'bravo', 'A1'], ['tired', 'cansado', 'A1'], ['afraid', 'com medo', 'A2'],
    ['proud', 'orgulhoso', 'A2'], ['lonely', 'solitário', 'A2'], ['excited', 'animado', 'A2'], ['nervous', 'nervoso', 'A2'], ['jealous', 'com ciúmes', 'B1'],
    ['anxious', 'ansioso', 'B1'], ['grateful', 'grato', 'B1'], ['disappointed', 'decepcionado', 'B2'], ['overwhelmed', 'sobrecarregado', 'B2']] },
  city: { name: 'Cidade', emoji: '🏙️', words: [
    ['street', 'rua', 'A1'], ['school', 'escola', 'A1'], ['hospital', 'hospital', 'A1'], ['market', 'mercado', 'A1'], ['bridge', 'ponte', 'A2'],
    ['library', 'biblioteca', 'A2'], ['traffic', 'trânsito', 'A2'], ['corner', 'esquina', 'A2'], ['crossroads', 'cruzamento', 'B1'], ['pavement', 'calçada', 'B1'],
    ['suburb', 'subúrbio', 'B2'], ['skyscraper', 'arranha-céu', 'B1'], ['downtown', 'centro da cidade', 'A2'], ['pedestrian', 'pedestre', 'B2']] },
};
