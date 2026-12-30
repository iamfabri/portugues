export const areaIds = ['gramatica', 'texto', 'redacao', 'literatura'] as const;
export type AreaId = (typeof areaIds)[number];

export const groupIds = [
  'sons', 'palavras', 'verbos', 'sintaxe', 'concordancia', 'escrita',
  'leitura', 'sentido', 'generos',
  'producao', 'argumentacao', 'praticos',
  'entrada', 'origens', 'colonia', 'oitocentos', 'modernidade',
] as const;
export type GroupId = (typeof groupIds)[number];

interface Area {
  id: AreaId;
  title: string;
  summary: string;
  seoTitle: string;
  /** Sections of the area page, in reading order. */
  groups: { id: GroupId; name: string }[];
}

export const areas: Area[] = [
  {
    id: 'gramatica',
    title: 'Gramática',
    summary: 'Da sílaba à oração subordinada: uma dúvida por vez.',
    seoTitle: 'Gramática da língua portuguesa',
    groups: [
      { id: 'sons', name: 'Sons, ortografia e acentuação' },
      { id: 'palavras', name: 'Formação e classes de palavras' },
      { id: 'verbos', name: 'Verbos' },
      { id: 'sintaxe', name: 'Frase, oração e período' },
      { id: 'concordancia', name: 'Concordância, regência e crase' },
      { id: 'escrita', name: 'Pontuação e dúvidas de escrita' },
    ],
  },
  {
    id: 'texto',
    title: 'Texto',
    summary: 'Interpretação, sentido e gêneros, para ler o que está dito e o que está por trás.',
    seoTitle: 'Interpretação de texto e gêneros textuais',
    groups: [
      { id: 'leitura', name: 'Leitura e interpretação' },
      { id: 'sentido', name: 'Sentido e estilo' },
      { id: 'generos', name: 'Gêneros textuais' },
    ],
  },
  {
    id: 'redacao',
    title: 'Redação',
    summary: 'Do parágrafo à dissertação: como planejar, escrever e revisar.',
    seoTitle: 'Redação: como escrever bem',
    groups: [
      { id: 'producao', name: 'Parágrafo e tipos de texto' },
      { id: 'argumentacao', name: 'Texto dissertativo-argumentativo' },
      { id: 'praticos', name: 'Outros textos' },
    ],
  },
  {
    id: 'literatura',
    title: 'Literatura',
    summary: 'As escolas literárias em linha do tempo, com autores e trechos comentados.',
    seoTitle: 'Literatura: escolas literárias em ordem',
    groups: [
      { id: 'entrada', name: 'Para começar' },
      { id: 'origens', name: 'Idade Média e Renascimento em Portugal' },
      { id: 'colonia', name: 'Brasil colônia' },
      { id: 'oitocentos', name: 'Século XIX' },
      { id: 'modernidade', name: 'Século XX e hoje' },
    ],
  },
];

/** An area gets a page, a menu entry and a home card once it has a lesson. */
export function hasContent(area: AreaId, lessons: readonly { data: { area: AreaId } }[]): boolean {
  return lessons.some((lesson) => lesson.data.area === area);
}
