import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import { skillCodes } from '../src/lib/curriculum.ts';
import { lessonSchema } from '../src/lib/lesson-schema.ts';

const valid = { title: 'T', description: 'D', area: 'gramatica', group: 'sintaxe', level: 3, order: 1, minutes: 10 };
const choice = { type: 'choice', question: 'Q', options: ['a', 'à'], answer: 'à', explanation: 'E' };
const accepts = (data: unknown) => lessonSchema.safeParse(data).success;

test('accepts a minimal lesson and fills the defaults', () => {
  const lesson = lessonSchema.parse(valid);
  assert.deepEqual([lesson.draft, lesson.featured, lesson.exercises], [false, false, []]);
});

test('rejects missing or invalid metadata', () => {
  assert.equal(accepts({ ...valid, title: '  ' }), false);
  assert.equal(accepts({ ...valid, level: 4 }), false);
  assert.equal(accepts({ ...valid, group: 'leitura' }), false);
  assert.equal(accepts({ ...valid, area: 'games' }), false);
  assert.equal(accepts({ ...valid, order: 0 }), false);
  assert.equal(accepts({ ...valid, description: 'x'.repeat(161) }), false);
});

test('rejects misspelled fields instead of ignoring them', () => {
  assert.equal(accepts({ ...valid, exercices: [choice] }), false);
});

test('rejects broken exercises and passages', () => {
  assert.equal(accepts({ ...valid, exercises: [choice] }), true);
  assert.equal(accepts({ ...valid, exercises: [{ ...choice, answer: 'há' }] }), false);
  assert.equal(accepts({ ...valid, exercises: [{ ...choice, options: ['à', 'à'] }] }), false);
  assert.equal(accepts({ ...valid, exercises: [{ type: 'gap', question: 'Q', answers: [], explanation: 'E' }] }), false);
  assert.equal(accepts({ ...valid, passage: { title: 'T', paragraphs: [] } }), false);
});

test('lists only known curriculum skills in lessons, and keeps no unused one', () => {
  const folder = new URL('../src/content/lessons/', import.meta.url);
  const used = readdirSync(folder).flatMap((file) => {
    const list = readFileSync(new URL(file, folder), 'utf8').match(/^skills: \[(.*)\]\r?$/m);
    return list ? list[1]!.split(',').map((code) => code.trim()) : [];
  });
  const known: readonly string[] = skillCodes;
  assert.deepEqual(used.filter((code) => !known.includes(code)), []);
  assert.deepEqual(known.filter((code) => !used.includes(code)), []);
});
