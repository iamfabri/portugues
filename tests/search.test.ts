import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeText, searchScore } from '../src/lib/search.ts';

test('ignores accents, case and punctuation', () => {
  assert.equal(normalizeText('  Orações: COORDENADAS, já! '), 'oracoes coordenadas ja');
  assert.ok(searchScore('oracoes', 'Orações coordenadas', '') > 0);
  assert.ok(searchScore('VÍRGULA', 'Virgula', '') > 0);
});

test('needs every word, in the title or in the text', () => {
  assert.ok(searchScore('crase verbo', 'Crase', 'Regras com verbo') > 0);
  assert.equal(searchScore('crase soneto', 'Crase', 'Regras com verbo'), 0);
});

test('puts words found in the title first', () => {
  assert.ok(searchScore('verbo', 'O verbo', '') > searchScore('verbo', 'Crase', 'o verbo pede preposição'));
});

test('matches short words only at the start of a word', () => {
  assert.equal(searchScore('se', 'Crase', ''), 0);
  assert.ok(searchScore('se', 'Funções do se', '') > 0);
});

test('an empty query matches everything', () => {
  assert.equal(searchScore('  ', 'Crase', ''), 1);
});

test('finds the singular when the query is in the plural', () => {
  for (const [query, title] of [['vírgulas', 'Vírgula'], ['redações', 'Redação do Enem'], ['numerais', 'Artigo e numeral'], ['bilhetes', 'Bilhete e carta']]) {
    assert.ok(searchScore(query!, title!, '') > 0, query);
  }
});

test('puts the exact title first and ignores filler words', () => {
  assert.ok(searchScore('vírgula', 'Vírgula', '') > searchScore('vírgula', 'Vírgula em listas', ''));
  assert.ok(searchScore('o que é crase', 'Crase', '') > searchScore('o que é crase', 'Concordância', 'a crase é o assunto que ajuda'));
});

test('does not let a short singular match inside other words', () => {
  assert.equal(searchScore('pares', 'Vírgula', 'para separar'), 0);
  assert.equal(searchScore('mares', 'Crase', 'marca'), 0);
  assert.ok(searchScore('tons', 'O tom do texto', '') > 0);
});

test('keeps a phrase with filler words ahead', () => {
  assert.ok(searchScore('por que', 'Por que, porque, por quê e porquê', '') > searchScore('por que', 'Porquê de importante', ''));
});

test('a title that repeats the word wins the tie', () => {
  for (const query of ['porquê', 'porque', 'porquês']) {
    assert.ok(searchScore(query, 'Por que, porque, por quê e porquê', '') > searchScore(query, 'Como dar sua opinião e explicar o porquê', ''), query);
  }
});
