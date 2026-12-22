import test from 'node:test';
import assert from 'node:assert/strict';
import { drawLottoNumbers } from './lotto.mjs';

test('로또 번호는 1부터 45 사이의 정수 6개이며 중복이 없다', () => {
  const numbers = drawLottoNumbers();

  assert.equal(numbers.length, 6);
  assert.equal(new Set(numbers).size, 6);
  assert.ok(numbers.every((number) => Number.isInteger(number) && number >= 1 && number <= 45));
});

test('로또 번호는 오름차순으로 반환된다', () => {
  const numbers = drawLottoNumbers();
  assert.deepEqual(numbers, [...numbers].sort((a, b) => a - b));
});
