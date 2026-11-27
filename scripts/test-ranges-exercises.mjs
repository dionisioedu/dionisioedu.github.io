import test from 'node:test';
import assert from 'node:assert/strict';
import { checkAnswer, exercises } from '../src/components/rangesExercises.mjs';

test('filter accepts reversed comparisons and integer boundary equivalents', () => {
  for (const expression of ['ms >= 30', '30 <= ms', '(ms >= 30)', 'ms > 29', '29 < ms']) {
    assert.equal(checkAnswer('filter', { expression }).kind, 'success', expression);
  }
  for (const expression of ['ms > 30', 'ms >= 31', 'ms <= 30', 'ms == 30', 'ms >= 0']) {
    assert.equal(checkAnswer('filter', { expression }).kind, 'retry', expression);
  }
  assert.match(checkAnswer('filter', { expression: 'ms > 30' }).message.pt, /30 ms também/);
});

test('pipeline order and snapshot require every part of the answer', () => {
  assert.equal(checkAnswer('order', { first: 'filter', second: 'take' }).kind, 'success');
  assert.equal(checkAnswer('order', { first: 'take', second: 'filter' }).kind, 'retry');
  assert.equal(checkAnswer('order', { first: 'filter', second: 'filter' }).kind, 'retry');
  assert.equal(checkAnswer('snapshot', { view: 'new', copy: 'old' }).kind, 'success');
  assert.equal(checkAnswer('snapshot', { view: 'new', copy: 'new' }).kind, 'retry');
});

test('capture and call checks reject dangerous or misleading near misses', () => {
  assert.equal(checkAnswer('capture', { capture: 'minimum' }).kind, 'success');
  assert.equal(checkAnswer('capture', { capture: '&minimum' }).kind, 'retry');
  assert.match(checkAnswer('capture', { capture: '&minimum' }).message.en, /local parameter/);
  assert.equal(checkAnswer('take', { call: 'std::views::take(2)' }).kind, 'success');
  assert.equal(checkAnswer('take', { call: 'std::views::take(3)' }).kind, 'retry');
  assert.equal(checkAnswer('take', { call: 'std::views::drop(2)' }).kind, 'retry');
});

test('empty and arbitrary input have bilingual feedback without evaluation', () => {
  for (const id of Object.keys(exercises)) assert.equal(checkAnswer(id, {}).kind, 'empty');
  const result = checkAnswer('filter', { expression: 'globalThis.compromised = true' });
  assert.equal(globalThis.compromised, undefined);
  assert.equal(result.kind, 'retry');
  assert.match(result.message.pt, /não é um diagnóstico/);
  assert.match(result.message.en, /not a compiler diagnostic/);
});
