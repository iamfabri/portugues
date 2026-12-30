export type Result = 'correct' | 'incorrect' | 'empty';

/** Ignores case, extra spaces, final punctuation and curly apostrophes. */
export function normalizeAnswer(value: string): string {
  return value
    .normalize('NFC')
    .replace(/[\u2018\u2019\u00b4`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?]+$/, '')
    .trim()
    .toLowerCase();
}

/** `exact` is for multiple choice, where options may differ only in case or punctuation. */
export function grade(given: string, accepted: readonly string[], exact = false): Result {
  if (exact) {
    if (given === '') return 'empty';
    return accepted.includes(given) ? 'correct' : 'incorrect';
  }
  const answer = normalizeAnswer(given);
  if (answer === '') return 'empty';
  return accepted.some((option) => normalizeAnswer(option) === answer) ? 'correct' : 'incorrect';
}
