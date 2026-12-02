export interface HabilidadeGrupo {
  nome: string;
  pericias: Array<{ nome: string; descricao: string }>;
}

export interface ArmaItem {
  nome: string;
  calibre: string;
  tipo: string;
  modos: string;
  categoria: string;
  carregador: string;
  dano: string;
  municao: string;
  alcance: string;
  preco: string;
}

export interface OficinaItem {
  nome: string;
  descricao: string;
  preco: string;
}

export interface VeiculoItem {
  modelo: string;
  categoria: string;
  preco: string;
}

export interface ImovelItem {
  local: string;
  tipo: string;
  detalhes: string;
  preco: string;
}

export interface CapituloMeta {
  id: string;
  numero: string;
  titulo: string;
  resumo: string;
  palavrasChave: string;
}

export const CAPITULOS_LIVRO: CapituloMeta[] = [
  {
    id: 'introducao',
    numero: '01',
    titulo: 'Introdução sobre o Sistema',
    resumo: '1970, A Causa (ALN) e a gestão coletiva do grupo e aparelhos.',
    palavrasChave:
      '1970 ditadura militar aln marxista manual carlos marighela aparelho recursos grupo celula',
  },
  {
    id: 'definicao',
    numero: '02',
    titulo: 'Uma Definição do Guerrilheiro Urbano',
    resumo: 'Guerra revolucionária, diferença de delinquentes e leituras recomendadas.',
    palavrasChave:
      'guerra revolucionaria delinquentes contra-revolucionario che guevara memorias terrorista jornal leituras',
  },
  {
    id: 'qualidades-sistema',
    numero: '03',
    titulo: 'Qualidades Pessoais e Sistema d20',
    resumo: 'Iniciativa, PV, proficiência, habilidades (-2 a 4) e perícias.',
    palavrasChave:
      'iniciativa criatividade nivel pv vida proficiencia d20 habilidades pericias fisico combate sobrevivencia medicina inteligencia estrategia sabotagem construcao influencia psicologia falsificacao caligrafia',
  },
  {
    id: 'subsistencia',
    numero: '04',
    titulo: 'Como Deve Viver e Subsistir',
    resumo: 'Clandestinidade, disfarce social, trabalho e proteção de identidade.',
    palavrasChave:
      'viver subsistir roupas trabalho clandestinidade observacao identidade investigacoes',
  },
  {
    id: 'armas',
    numero: '05',
    titulo: 'As Armas do Guerrilheiro Urbano',
    resumo: 'Tabela de armas, calibres, modos de disparo e alcances.',
    palavrasChave:
      'armas ina m953 madsen smith wesson 38 browning m1900 32 fal 7.62 mauser thompson 45 espingarda 12 uzi hi-power 9mm single rajada semi auto full alcance molotov explosivos caseiras',
  },
  {
    id: 'grupo-de-fogo',
    numero: '06',
    titulo: 'O Grupo de Fogo',
    resumo: 'Organização em células autônomas, aparelhos e funções recomendadas.',
    palavrasChave:
      'grupo de fogo autonomia comando estrategico motorista fuga atirador mecanico eletrica medico lideres',
  },
  {
    id: 'logistica',
    numero: '07',
    titulo: 'A Logística (MDAME)',
    resumo: 'Fórmula MDAME, preços de veículos VW 1970, oficina e galpões.',
    palavrasChave:
      'logistica mdame mecanizacao dinheiro armas municoes explosivo volkswagen fusca sedan kombi variant karmann ghia furgao pickup oficina torno solda morsa galpao bonsucesso olaria paracambi washington luiz',
  },
  {
    id: 'escola',
    numero: '08',
    titulo: 'Escola para Selecionar o Guerrilheiro',
    resumo: 'Motivação, preparo técnico e o papel de trabalhadores, camponeses, estudantes, intelectuais, sacerdotes e mulheres.',
    palavrasChave:
      'escola selecionar trabalhadores camponeses estudantes intelectuais sacerdotes mulheres mobilidade velocidade planejamento apoio popular modelos acao',
  },
];

export const LEITURAS_RECOMENDADAS: string[] = [
  'Guerra de Guerrilha — por Che Guevara',
  'Memórias de um Terrorista',
  'Algumas Perguntas dos Guerrilheiros Brasileiros',
  'Sobre Problemas e Princípios Estratégicos',
  'Certos Princípios Táticos para Camaradas Levando em Conta Operações de Guerrilha',
  'Perguntas Organizacionais',
  'O Guerrilheiro — Jornal dos Grupos Revolucionários Brasileiros',
];

export const TABELA_PROFICIENCIA: Array<{ nivel: string; bonus: string }> = [
  { nivel: 'Nível 1 – 2', bonus: '+2' },
  { nivel: 'Nível 3 – 6', bonus: '+3' },
  { nivel: 'Nível 7 – 10', bonus: '+4' },
  { nivel: 'Nível 11 – 14', bonus: '+5' },
  { nivel: 'Nível 15+', bonus: '+6 (máx.)' },
];

export const HABILIDADES_E_PERICIAS: HabilidadeGrupo[] = [
  {
    nome: 'Físico e Combate',
    pericias: [
      { nome: 'Luta Corporal', descricao: 'Briga de faca, porrete, técnicas improvisadas.' },
      { nome: 'Armas de Fogo', descricao: 'Pistolas, rifles, espingardas.' },
      { nome: 'Armamento Pesado', descricao: 'Metralhadoras, rifles de precisão.' },
      { nome: 'Arremesso', descricao: 'Pedras, coquetéis molotov, granadas.' },
      { nome: 'Dirigir Evasivo', descricao: 'Carros, motos, fugas em alta velocidade.' },
      { nome: 'Furtividade em Movimento', descricao: 'Escalar muros, correr silenciosamente.' },
      { nome: 'Resistência Física', descricao: 'Correr longas distâncias, carregar peso.' },
    ],
  },
  {
    nome: 'Sobrevivência e Medicina',
    pericias: [
      { nome: 'Primeiros Socorros', descricao: 'Estancar sangramento, imobilizar fraturas.' },
      { nome: 'Medicina', descricao: 'Chás, remédios, tratar infecções.' },
      { nome: 'Caça e Coleta', descricao: 'Encontrar comida em ambientes urbanos/rurais.' },
      { nome: 'Ocultação', descricao: 'Esconderijos, abrigos improvisados.' },
      { nome: 'Geografia Urbana', descricao: 'Navegar por becos, favelas, rotas alternativas.' },
      { nome: 'Climatologia', descricao: 'Prever tempestades, usar o tempo a favor.' },
    ],
  },
  {
    nome: 'Inteligência e Estratégia',
    pericias: [
      { nome: 'Reconhecimento', descricao: 'Identificar alvos, pontos fracos, rotas de patrulha.' },
      { nome: 'Contra-inteligência', descricao: 'Detectar infiltrados, armadilhas.' },
      { nome: 'Criptografia', descricao: 'Códigos, mensagens secretas.' },
      { nome: 'Vigilância', descricao: 'Observar sem ser visto, usar binóculos.' },
      { nome: 'Topografia', descricao: 'Ler mapas, bússola, orientação.' },
      { nome: 'Memória Visual', descricao: 'Lembrar detalhes de locais e rostos.' },
      { nome: 'Logística', descricao: 'Planejar estoque de recursos, transporte.' },
    ],
  },
  {
    nome: 'Sabotagem e Construção',
    pericias: [
      { nome: 'Demolição', descricao: 'Explosivos caseiros, detonação controlada.' },
      { nome: 'Armamento Caseiro', descricao: 'Fabrico de armas improvisadas.' },
      { nome: 'Mecânica Básica', descricao: 'Sabotar veículos, consertar motores.' },
      { nome: 'Elétrica', descricao: 'Cortar energia, armadilhas elétricas.' },
      { nome: 'Alvenaria Improvisada', descricao: 'Túneis, barricadas, esconderijos.' },
      { nome: 'Química Prática', descricao: 'Misturar combustíveis, ácidos, venenos.' },
      { nome: 'Falsificação', descricao: 'Documentos, dinheiro, selos.' },
    ],
  },
  {
    nome: 'Influência e Psicologia',
    pericias: [
      { nome: 'Persuasão', descricao: 'Convencer civis, recrutar aliados.' },
      { nome: 'Intimidação', descricao: 'Ameaçar guardas, interrogar.' },
      { nome: 'Discurso Revolucionário', descricao: 'Mobilizar massas, discursos públicos.' },
      { nome: 'Disfarce', descricao: 'Interpretar papéis, infiltrar-se.' },
      { nome: 'Caligrafia e Redação', descricao: 'Panfletos, documentos falsos.' },
      { nome: 'Rede de Contatos', descricao: 'Lobistas, informantes, apoios.' },
      { nome: 'Resistência à Tortura', descricao: 'Suportar interrogatórios, não delatar.' },
    ],
  },
];

export const TABELA_ARMAS: ArmaItem[] = [
  {
    nome: 'INA M953 (Madsen M-50)',
    calibre: '9mm',
    tipo: 'SMG',
    modos: 'single, rajada, auto',
    categoria: 'Simples',
    carregador: 'pente 32 balas',
    dano: '1d8',
    municao: '9x19mm Parabellum',
    alcance: '50 / 150 / 300 m',
    preco: '800',
  },
  {
    nome: 'Smith & Wesson Model 10',
    calibre: '.38',
    tipo: 'revólver',
    modos: 'single',
    categoria: 'Simples',
    carregador: 'tambor 6 balas',
    dano: '1d8',
    municao: '.38 Special',
    alcance: '25 / 50 / 100 m',
    preco: '350',
  },
  {
    nome: 'Browning M1900',
    calibre: '.32',
    tipo: 'pistola semiautomática',
    modos: 'semi auto (single)',
    categoria: 'Simples',
    carregador: 'pente 7 balas',
    dano: '1d6',
    municao: '.32 ACP (7.65mm Browning)',
    alcance: '25 / 50 / 100 m',
    preco: '280',
  },
  {
    nome: 'FN FAL / IMBEL FAL',
    calibre: '7.62',
    tipo: 'rifle',
    modos: 'semi auto / auto',
    categoria: 'Pesada',
    carregador: 'pente 20 balas',
    dano: '1d12',
    municao: '7.62x51mm NATO',
    alcance: '300 / 600 / 1500 m',
    preco: '2400',
  },
  {
    nome: 'Mauser M954',
    calibre: '7.57',
    tipo: 'rifle de ferrolho',
    modos: 'single',
    categoria: 'Pesada',
    carregador: 'pente 5 balas',
    dano: '2d8',
    municao: '7x57mm Mauser',
    alcance: '300 / 800 / 1500 m',
    preco: '1100',
  },
  {
    nome: 'Thompson M1A1',
    calibre: '.45',
    tipo: 'SMG',
    modos: 'single, rajada, auto',
    categoria: 'Pesada',
    carregador: 'pente 30 balas',
    dano: '1d10',
    municao: '.45 ACP',
    alcance: '75 / 200 / 400 m',
    preco: '1600',
  },
  {
    nome: 'Espingarda 12 Gauge',
    calibre: '12',
    tipo: 'espingarda',
    modos: 'single',
    categoria: 'Pesada',
    carregador: '4 a 8 cartuchos',
    dano: '2d8',
    municao: 'Cartucho de 12 Gauge',
    alcance: '10 / 25 / 50 m',
    preco: '500',
  },
  {
    nome: 'Uzi',
    calibre: '9mm',
    tipo: 'SMG',
    modos: 'single, rajada, auto',
    categoria: 'Simples',
    carregador: 'pente 32 balas',
    dano: '1d8',
    municao: '9x19mm Parabellum',
    alcance: '50 / 150 / 300 m',
    preco: '1100',
  },
  {
    nome: 'Browning Hi-Power',
    calibre: '9mm',
    tipo: 'pistola semiautomática',
    modos: 'single',
    categoria: 'Simples',
    carregador: 'pente 13 balas',
    dano: '1d8',
    municao: '9x19mm Parabellum',
    alcance: '30 / 100 / 300 m',
    preco: '650',
  },
];

export const MODOS_DISPARO: Array<{ modo: string; regra: string }> = [
  { modo: 'Single', regra: 'Rolagem padrão.' },
  { modo: 'Rajada', regra: '-3 de penalidade na rolagem de ataque, 3 tiros.' },
  {
    modo: 'Semi Auto',
    regra: '-2 para cada tiro, até 5 tiros, uma rolagem para cada alvo.',
  },
  {
    modo: 'Full Auto',
    regra: '-2 para cada tiro, até 15 tiros, uma rolagem para cada alvo.',
  },
];

export const REGRAS_ALCANCE: Array<{ faixa: string; efeito: string }> = [
  { faixa: 'Até alcance padrão', efeito: 'Rolagem padrão.' },
  { faixa: 'Até alcance médio', efeito: 'Desvantagem.' },
  { faixa: 'Até alcance limite', efeito: 'Desvantagem e -5 na rolagem.' },
];

export const TABELA_OFICINA: OficinaItem[] = [
  { nome: 'Torno mecânico', descricao: 'Usinagem e peças metálicas', preco: '2.800' },
  { nome: 'Solda elétrica', descricao: '300 amperes', preco: '150' },
  { nome: 'Morsa de bancada', descricao: 'Fixação de peças', preco: '80' },
  { nome: 'Serra circular, plaina e lixadeira', descricao: 'Corte e acabamento', preco: '800' },
  { nome: 'Conjunto de chaves', descricao: 'Chaves fixas/ajustáveis', preco: '70' },
  { nome: 'Ferramentas manuais básicas', descricao: 'Martelo, alicates, limas', preco: '60' },
  { nome: 'Iluminação e elétrica', descricao: 'Lâmpadas, cabos, tomadas', preco: '60' },
];

export const TABELA_VEICULOS_VW_1970: VeiculoItem[] = [
  { modelo: 'Sedan 1.300 - Pé de Boi', categoria: 'Passeio', preco: 'NCr$ 10.904,00' },
  { modelo: 'Sedan 1.300 - Rádio Patrulha', categoria: 'Serviço', preco: 'NCr$ 11.510,00' },
  { modelo: 'Sedan 1.300 - Táxi', categoria: 'Serviço', preco: 'NCr$ 11.552,00' },
  { modelo: 'Sedan 1.300', categoria: 'Passeio', preco: 'NCr$ 11.846,00' },
  { modelo: 'Sedan 1.600', categoria: 'Passeio', preco: 'NCr$ 15.653,00' },
  { modelo: 'Variant 1.600', categoria: 'Passeio', preco: 'NCr$ 15.653,00' },
  { modelo: 'Karmann Ghia 1.600', categoria: 'Esportivo', preco: 'NCr$ 17.091,00' },
  { modelo: 'Sedan 1.600 L - Luxo', categoria: 'Passeio', preco: 'NCr$ 17.452,00' },
  { modelo: 'Karmann Ghia 1.600 - Conversível', categoria: 'Esportivo', preco: 'NCr$ 18.716,00' },
  { modelo: 'Furgão 1.500 - Primer', categoria: 'Carga', preco: 'NCr$ 12.359,00' },
  { modelo: 'Furgão 1.500 Standard', categoria: 'Carga', preco: 'NCr$ 12.544,00' },
  { modelo: 'Pick-up 1.500', categoria: 'Carga', preco: 'NCr$ 13.030,00' },
  { modelo: 'Kombi 1.500 Standard Primer', categoria: 'Utilitário', preco: 'NCr$ 13.392,00' },
  { modelo: 'Kombi 1.500 Standard', categoria: 'Utilitário', preco: 'NCr$ 13.557,00' },
  { modelo: 'Kombi 1.500 - Rádio Patrulha', categoria: 'Serviço', preco: 'NCr$ 13.806,00' },
  { modelo: 'Furgão 1.500 - Carro de Presos', categoria: 'Serviço', preco: 'NCr$ 14.271,00' },
  { modelo: 'Kombi 1.500 Standard - 6 portas', categoria: 'Utilitário', preco: 'NCr$ 14.588,00' },
  { modelo: 'Kombi 1.500 Luxo', categoria: 'Utilitário', preco: 'NCr$ 15.255,00' },
  { modelo: 'Kombi 1.500 - Ambulância', categoria: 'Serviço', preco: 'NCr$ 15.361,00' },
  { modelo: 'Kombi 1.500 Standard - Carro de Presos Misto', categoria: 'Serviço', preco: 'NCr$ 15.707,00' },
  { modelo: 'Kombi 1.500 Luxo - 6 portas', categoria: 'Utilitário', preco: 'NCr$ 15.991,00' },
  { modelo: 'Kombi 1.500 Standard - Polícia Técnica', categoria: 'Serviço', preco: 'NCr$ 17.183,00' },
];

export const TABELA_IMOVEIS_EPOCA: ImovelItem[] = [
  {
    local: 'Olaria (R. Uranos, 1381 — junto à Estação)',
    tipo: 'Galpão vazio',
    detalhes: '800 m²',
    preco: 'Cr$ 35 mil (chaves)',
  },
  {
    local: 'Rodovia Washington Luiz, Km 19',
    tipo: 'Galpão c/ escritório',
    detalhes: 'Indústria média, luz e força instaladas',
    preco: 'Cr$ 80 mil',
  },
  {
    local: 'Paracambi',
    tipo: 'Área industrial',
    detalhes: '20.000 m², via de asfalto, rede de força',
    preco: 'Cr$ 200 mil (a combinar)',
  },
  {
    local: 'Bonsucesso (R. Barreiros nº 6 — junto Av. Brasil)',
    tipo: 'Galpão novo vazio',
    detalhes: '480 m² (terreno ao lado de 1.200 m²)',
    preco: 'Cr$ 360 mil à vista / Cr$ 450 mil financ.',
  },
];

export const TODOS_PLANEJADOS: string[] = [
  'Mobilidade e Velocidade',
  'Planejamento e Armadilhas',
  'Apoio Popular',
  'Sobre os Tipos e Natureza de Modelos de Ação para os Guerrilheiros Urbanos',
];
