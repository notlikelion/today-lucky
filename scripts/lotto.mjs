import { randomInt } from 'node:crypto';

/**
 * 로또 6/45 번호를 중복 없이 추첨하고 오름차순으로 반환한다.
 * Math.random 대신 crypto.randomInt를 사용한다.
 */
export function drawLottoNumbers() {
  const numbers = new Set();

  while (numbers.size < 6) {
    numbers.add(randomInt(1, 46));
  }

  return [...numbers].sort((a, b) => a - b);
}
