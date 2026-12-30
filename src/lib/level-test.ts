/** Placement test over the three levels of the portal. */
import { levelIds, levels, type LevelId } from './levels.ts';

export const PER_LEVEL = 6;
export const PASS_MARK = 4;

export interface Question {
  level: LevelId;
  text: string;
  /** The first option is the right one; the page shuffles them. */
  options: [string, string, string];
  explanation: string;
  /** Lesson that covers the point. */
  lesson: string;
}

const q = (level: LevelId, text: string, options: Question['options'], explanation: string, lesson: string): Question => ({ level, text, options, explanation, lesson });

export const questions: Question[] = [
  q(1, 'Em “A menina correu depressa”, qual palavra é o verbo?', ['correu', 'menina', 'depressa'], '“Correu” indica a ação; “menina” é substantivo e “depressa” é advérbio.', 'classes-gramaticais'),
  q(1, 'Em qual opção todas as palavras são proparoxítonas?', ['lâmpada, médico, sábado', 'café, sofá, cipó', 'mesa, livro, porta'], 'A proparoxítona tem a sílaba tônica na antepenúltima posição e sempre leva acento.', 'silabas-e-tonicidade'),
  q(1, 'Complete: ___ você não foi à aula ontem?', ['Por que', 'Porque', 'Porquê'], 'Em pergunta, quando equivale a “por qual motivo”, escreve-se “por que”.', 'porques'),
  q(1, 'Qual é o sujeito de “Chegaram os convidados”?', ['os convidados', 'chegaram', 'não há sujeito'], 'Quem chegou? Os convidados. O sujeito pode vir depois do verbo.', 'sujeito-e-predicado'),
  q(1, 'Em “O vento sussurrava no quintal”, há qual figura de linguagem?', ['personificação', 'hipérbole', 'comparação'], '“Sussurrar” é ação de gente, atribuída ao vento.', 'figuras-de-linguagem'),
  q(1, '“O filme dura duas horas. É o melhor do ano.” Qual trecho é uma opinião?', ['“É o melhor do ano.”', '“O filme dura duas horas.”', 'Os dois trechos.'], 'A duração pode ser medida; dizer que é o melhor é um julgamento.', 'fato-e-opiniao'),

  q(2, 'Qual frase usa a crase de acordo com a norma-padrão?', ['Fomos à praia cedo.', 'Começou à chover.', 'Andamos à cavalo.'], 'Em “Fomos à praia”, juntam-se a preposição “a” (ir a) e o artigo “a” (a praia). Em regra, não há crase antes de palavra masculina (a cavalo), e antes de verbo (a chover) ela não ocorre.', 'crase'),
  q(2, 'Complete na norma-padrão: Ontem ___ muitas pessoas na fila.', ['havia', 'haviam', 'houveram'], 'Haver no sentido de existir não tem sujeito e fica no singular.', 'concordancia-verbal'),
  q(2, 'Em “Entreguei o livro ao colega”, o termo “ao colega” é:', ['objeto indireto', 'objeto direto', 'sujeito'], 'Quem entrega, entrega algo a alguém: “o livro” é o objeto direto e “ao colega”, o objeto indireto.', 'objeto-direto-e-indireto'),
  q(2, 'Em “Estudei, mas não fui bem”, a conjunção “mas” indica:', ['oposição', 'causa', 'conclusão'], '“Mas” liga duas ideias que se opõem: é uma conjunção adversativa.', 'oracoes-coordenadas'),
  q(2, 'Qual frase está na voz passiva?', ['O bolo foi feito pela vizinha.', 'A vizinha fez o bolo.', 'A vizinha chegou cedo.'], 'Na voz passiva, o sujeito recebe a ação: o bolo foi feito.', 'vozes-verbais'),
  q(2, 'Em qual frase a vírgula está correta?', ['Ontem à noite, choveu muito.', 'Os alunos, fizeram a prova.', 'Comprei um caderno e, uma caneta.'], 'A vírgula pode isolar a expressão de tempo colocada no começo da frase; não se separa o sujeito do verbo com uma vírgula sozinha.', 'virgula'),

  q(3, 'Em “Quero que você venha”, a oração “que você venha” é:', ['subordinada substantiva objetiva direta', 'subordinada adjetiva restritiva', 'coordenada explicativa'], 'Ela completa o verbo querer sem preposição: quero isso.', 'oracoes-subordinadas-substantivas'),
  q(3, 'Em “Os atletas que treinaram venceram”, sem vírgulas, entende-se que:', ['só venceram os atletas que treinaram, e não o grupo todo', 'todos os atletas treinaram bastante e todos eles venceram', 'os atletas primeiro venceram e só depois é que foram treinar'], 'Sem vírgulas, a oração adjetiva restringe: fala só de uma parte do grupo.', 'oracoes-subordinadas-adjetivas'),
  q(3, '“Memórias póstumas de Brás Cubas”, de Machado de Assis, costuma ser apontado como o início de qual movimento no Brasil?', ['Realismo', 'Arcadismo', 'Simbolismo'], 'O romance, publicado em livro em 1881, é o marco tradicional do Realismo brasileiro.', 'realismo'),
  q(3, 'Qual frase segue a norma-padrão na colocação do pronome?', ['Não me disseram nada.', 'Não disseram-me nada.', 'Nunca disseram-me nada.'], 'Palavras negativas, como “não” e “nunca”, atraem o pronome para antes do verbo.', 'colocacao-pronominal'),
  q(3, 'Qual frase segue a norma-padrão na regência do adjetivo?', ['Ela é favorável à mudança.', 'Ela é favorável na mudança.', 'Ela é favorável com a mudança.'], '“Favorável” pede a preposição “a”: quem é favorável, é favorável a algo.', 'regencia-nominal'),
  q(3, 'Na redação do Enem, a proposta de intervenção deve:', ['propor uma ação contra o problema, respeitando os direitos humanos', 'repetir a introdução com outras palavras, sem acrescentar nada', 'abrir um tema novo para o debate e deixar a questão sem resposta'], 'A proposta, em geral na conclusão, diz o que fazer diante do problema discutido, sem ferir os direitos humanos.', 'redacao-do-enem'),
];

export interface LevelTest {
  /** Position in `questions`. */
  index: number;
  rightInLevel: number;
  /** Highest level passed so far. */
  passed: LevelId | null;
  missed: Question[];
  done: boolean;
}

export const newTest = (): LevelTest => ({ index: 0, rightInLevel: 0, passed: null, missed: [], done: false });

export const current = (state: LevelTest): Question | undefined => (state.done ? undefined : questions[state.index]);

/** Records an answer; `null` is "I don't know". */
export function respond(state: LevelTest, answer: string | null): LevelTest {
  const question = current(state);
  if (!question) return state;

  const right = answer === question.options[0];
  const rightInLevel = state.rightInLevel + (right ? 1 : 0);
  const missed = right ? state.missed : [...state.missed, question];
  const index = state.index + 1;
  if (index % PER_LEVEL !== 0) return { ...state, index, rightInLevel, missed };

  const passedThis = rightInLevel >= PASS_MARK;
  const passed = passedThis ? question.level : state.passed;
  return { index, rightInLevel: 0, passed, missed, done: !passedThis || index === questions.length };
}

/** The level to study next, or nothing when every level was passed. */
export const nextLevel = (passed: LevelId | null): LevelId | undefined => levelIds[passed ? levelIds.indexOf(passed) + 1 : 0];

/** What the result tells the learner to do next. */
export function advice(passed: LevelId | null, missed: number): string {
  const next = nextLevel(passed);
  if (next) return `Próximo passo: estudar o ${levels[next].name} (${levels[next].stage.toLowerCase()}).`;
  return missed
    ? 'Você passou nos três níveis. Siga pelos assuntos que errou e pela literatura.'
    : 'Você acertou tudo. Siga pela literatura.';
}
