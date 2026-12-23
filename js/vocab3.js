/* Vocabulário avançado (B2 / C1) por tema. Garante que os jogos nos níveis altos
   tenham palavras realmente desse nível, e não só palavras básicas. */
const VOCAB_ADV = {
  food: [['cuisine', 'culinária', 'B2'], ['ferment', 'fermentar', 'C1'], ['marinate', 'marinar', 'C1'], ['nourishing', 'nutritivo', 'C1'], ['gourmet', 'gourmet', 'C1']],
  travel: [['layover', 'escala', 'B2'], ['excursion', 'excursão', 'C1'], ['embark', 'embarcar', 'C1'], ['hospitality', 'hospitalidade', 'C1'], ['wanderlust', 'vontade de viajar', 'C1']],
  home: [['tenant', 'inquilino', 'B2'], ['spacious', 'espaçoso', 'B2'], ['renovate', 'reformar', 'C1'], ['cluttered', 'bagunçado', 'C1'], ['mortgage', 'financiamento', 'C1']],
  work: [['negotiation', 'negociação', 'B2'], ['stakeholder', 'parte interessada', 'C1'], ['delegate', 'delegar', 'C1'], ['outsource', 'terceirizar', 'C1'], ['redundant', 'dispensável', 'C1']],
  health: [['immune', 'imune', 'B2'], ['diagnosis', 'diagnóstico', 'B2'], ['relapse', 'recaída', 'C1'], ['chronic', 'crônico', 'C1'], ['rehabilitation', 'reabilitação', 'C1']],
  nature: [['habitat', 'habitat', 'B2'], ['sustainable', 'sustentável', 'B2'], ['biodiversity', 'biodiversidade', 'C1'], ['erosion', 'erosão', 'C1'], ['extinction', 'extinção', 'C1']],
  tech: [['algorithm', 'algoritmo', 'B2'], ['bandwidth', 'largura de banda', 'C1'], ['glitch', 'falha', 'C1'], ['breach', 'violação', 'C1'], ['obsolete', 'obsoleto', 'C1']],
  feelings: [['indifferent', 'indiferente', 'B2'], ['resentful', 'ressentido', 'C1'], ['apprehensive', 'apreensivo', 'C1'], ['elated', 'radiante', 'C1'], ['nostalgic', 'nostálgico', 'C1']],
  city: [['infrastructure', 'infraestrutura', 'B2'], ['congestion', 'congestionamento', 'C1'], ['metropolis', 'metrópole', 'C1'], ['bustling', 'movimentado', 'C1'], ['gentrification', 'gentrificação', 'C1']],
  family: [['inherit', 'herdar', 'B2'], ['widow', 'viúva', 'B2'], ['upbringing', 'criação', 'C1'], ['offspring', 'prole', 'C1'], ['kinship', 'parentesco', 'C1']],
  clothes: [['fashionable', 'na moda', 'B2'], ['attire', 'traje', 'C1'], ['garment', 'peça de roupa', 'C1'], ['tailored', 'sob medida', 'C1'], ['threadbare', 'surrado', 'C1']],
  animals: [['predator', 'predador', 'B2'], ['migrate', 'migrar', 'B2'], ['endangered', 'ameaçado', 'C1'], ['nocturnal', 'noturno', 'C1'], ['herbivore', 'herbívoro', 'C1']],
  sports: [['rival', 'rival', 'B2'], ['endurance', 'resistência', 'C1'], ['sprint', 'corrida curta', 'C1'], ['underdog', 'azarão', 'C1'], ['relegation', 'rebaixamento', 'C1']],
  transport: [['commute', 'trajeto diário', 'B2'], ['toll', 'pedágio', 'B2'], ['detour', 'desvio', 'C1'], ['gridlock', 'trânsito parado', 'C1'], ['jaywalk', 'atravessar errado', 'C1']],
  school: [['enrol', 'matricular-se', 'B2'], ['plagiarism', 'plágio', 'C1'], ['tuition', 'mensalidade', 'C1'], ['syllabus', 'ementa', 'C1'], ['dissertation', 'dissertação', 'C1']],
  shopping: [['inventory', 'estoque', 'B2'], ['consumer', 'consumidor', 'B2'], ['haggle', 'pechinchar', 'C1'], ['merchandise', 'mercadoria', 'C1'], ['counterfeit', 'falsificado', 'C1']],
  weather: [['drizzle', 'garoa', 'B2'], ['blizzard', 'nevasca', 'C1'], ['overcast', 'encoberto', 'C1'], ['scorching', 'escaldante', 'C1'], ['downpour', 'temporal', 'C1']],
  idioms: [['elaborate', 'detalhar', 'B2'], ['undermine', 'minar', 'C1'], ['mitigate', 'mitigar', 'C1'], ['advocate', 'defender', 'C1'], ['hinder', 'dificultar', 'C1']],
};
for (const [theme, words] of Object.entries(VOCAB_ADV)) if (VOCAB[theme]) VOCAB[theme].words.push(...words);
