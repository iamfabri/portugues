export const levelIds = [1, 2, 3] as const;
/** 0 is the early years: it has lessons but no placement questions, so it is not in `levelIds`. */
export const allLevelIds = [0, ...levelIds] as const;
export type LevelId = (typeof allLevelIds)[number];

// Levels are the portal's order of difficulty.
export const levels: Record<LevelId, { name: string; stage: string; summary: string }> = {
  0: { name: 'Começo', stage: 'Anos iniciais', summary: 'Letras, sílabas, primeiras palavras e primeiros textos, para fazer com um adulto por perto.' },
  1: { name: 'Nível 1', stage: 'Base', summary: 'Sons, ortografia, classes de palavras, frase e primeiras leituras.' },
  2: { name: 'Nível 2', stage: 'Intermediário', summary: 'Sintaxe, concordância, regência, pontuação e argumentação.' },
  3: { name: 'Nível 3', stage: 'Avançado', summary: 'Análise mais fina, literatura em linha do tempo e redação de vestibular.' },
};

export const levelLabel = (id: LevelId): string => `${levels[id].name} · ${levels[id].stage}`;
