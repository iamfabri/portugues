/** Ignores case, accents and punctuation, so "orações" and "Oracoes" are the same. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

// Words that would only get in the way, as in "o que é crase".
const fillerWords = new Set(['o', 'a', 'os', 'as', 'que', 'e', 'de', 'da', 'do', 'das', 'dos', 'em']);

// A plural in the query also finds the singular written in the lesson.
const forms = (word: string) =>
  word.length < 4
    ? [word]
    : [
        word,
        word.replace(/oes$/, 'ao'),
        word.length > 4 ? word.replace(/ais$/, 'al') : word,
        word.replace(/ns$/, 'm'),
        word.replace(/([rz])es$/, '$1'),
        word.replace(/s$/, ''),
      ];

/**
 * 0 means no match. Every word of the query has to appear in the title or in the rest of the text;
 * a title equal to the query comes first, then lessons with the words in the title.
 * Words of one or two letters only match the start of a word.
 */
export function searchScore(query: string, title: string, text: string): number {
  const typed = normalizeText(query).split(' ').filter(Boolean);
  if (typed.length === 0) return 1;
  const meaningful = typed.filter((word) => !fillerWords.has(word));
  const words = meaningful.length > 0 ? meaningful : typed;
  const inTitle = ` ${normalizeText(title)}`;
  const inAll = `${inTitle} ${normalizeText(text)}`;
  // A singular of one to three letters counts only as a whole word: "pares" is not "para".
  const has = (where: string, word: string) =>
    forms(word).some((form) =>
      form !== word && form.length < 4
        ? `${where} `.includes(` ${form} `)
        : where.includes(form.length < 3 ? ` ${form}` : form),
    );
  if (!words.every((word) => has(inAll, word))) return 0;
  const exact = normalizeText(title) === normalizeText(query) ? words.length + 1 : 0;
  // The words as typed, filler included, inside a title: "por que" finds the lesson on the porquês.
  const phrase = typed.length > 1 && `${inTitle} `.includes(` ${typed.join(' ')} `) ? 2 : 0;
  // A title that says the word twice is about it: "Por que, porque, por quê e porquê".
  const repeated = words.filter((word) => inTitle.split(' ').filter((t) => forms(word).includes(t)).length > 1).length;
  return 1 + exact + phrase + repeated + words.filter((word) => has(inTitle, word)).length;
}
