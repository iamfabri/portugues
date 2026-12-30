import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { advice, current, newTest, nextLevel, PASS_MARK, PER_LEVEL, questions, respond, type LevelTest } from '../src/lib/level-test.ts';
import { levelIds } from '../src/lib/levels.ts';
import { shuffle } from '../src/lib/shuffle.ts';

const answerAll = (right: (index: number) => boolean): LevelTest => {
  let state = newTest();
  while (current(state)) state = respond(state, right(state.index) ? current(state)!.options[0] : null);
  return state;
};

test('has the same number of questions per level, in order, with distinct options and a real lesson', () => {
  assert.equal(questions.length, levelIds.length * PER_LEVEL);
  questions.forEach((question, index) => {
    assert.equal(question.level, levelIds[Math.floor(index / PER_LEVEL)]);
    assert.equal(new Set(question.options).size, 3, question.text);
    assert.ok(question.explanation.endsWith('.'), question.text);
    assert.doesNotThrow(() => readFileSync(new URL(`../src/content/lessons/${question.lesson}.md`, import.meta.url)), question.lesson);
  });
  assert.equal(new Set(questions.map((question) => question.text)).size, questions.length);
});

test('enough right answers move up; the test stops at the first level not passed', () => {
  const none = answerAll(() => false);
  assert.equal(none.index, PER_LEVEL);
  assert.equal(none.passed, null);
  assert.equal(nextLevel(none.passed), 1);

  const second = answerAll((index) => index < PER_LEVEL && index < PASS_MARK);
  assert.equal(second.passed, 1);
  assert.equal(second.index, PER_LEVEL * 2);

  const all = answerAll(() => true);
  assert.equal(all.passed, 3);
  assert.equal(nextLevel(all.passed), undefined);
  assert.equal(all.missed.length, 0);
  assert.ok(advice(1, 2).includes('Nível 2'));
  assert.ok(advice(3, 2).includes('errou'));
  assert.ok(advice(3, 0).includes('acertou tudo'));
});

test('shuffling keeps every item', () => {
  assert.deepEqual(shuffle(['a', 'b', 'c'], () => 0).sort(), ['a', 'b', 'c']);
});
