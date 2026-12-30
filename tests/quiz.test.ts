import assert from 'node:assert/strict';
import { test } from 'node:test';
import { grade, normalizeAnswer } from '../src/lib/quiz.ts';

test('ignores case, extra spaces and final punctuation', () => {
  assert.equal(normalizeAnswer('  Às   Vezes. '), 'às vezes');
  assert.equal(grade('  AO ', ['ao']), 'correct');
});

test('keeps accents, which change the answer', () => {
  assert.equal(grade('a', ['à']), 'incorrect');
  assert.equal(grade('à', ['a']), 'incorrect');
  assert.equal(grade('cidadaos', ['cidadãos']), 'incorrect');
});

test('accepts an accent typed as a separate character', () => {
  assert.equal(grade('a\u0300', ['à']), 'correct');
});

test('accepts any of the listed answers', () => {
  assert.equal(grade('poético', ['lírico', 'poético']), 'correct');
});

test('separates wrong answers from empty ones', () => {
  assert.equal(grade('   ', ['a']), 'empty');
  assert.equal(grade('.', ['a']), 'empty');
  assert.equal(grade('as', ['a']), 'incorrect');
});

test('compares multiple choice exactly, so options may differ only in case or punctuation', () => {
  assert.equal(grade('.', ['.'], true), 'correct');
  assert.equal(grade('marina', ['Marina'], true), 'incorrect');
  assert.equal(grade('', ['.'], true), 'empty');
});
