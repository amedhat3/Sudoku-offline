import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rate } from '../js/core/rater.js';

test('T08 A1: an X-Wing puzzle is expert, an XY-Wing puzzle is master', () => {
  const xWing = '100000569492056108056109240009640801064010000218035604040500016905061402621000005';
  const xyWing = '900240000050690231020050090090700320002935607070002900069020073510079062207086009';
  assert.deepEqual(rate(xWing), { level: 'expert', hardest: 'xWing' });
  assert.deepEqual(rate(xyWing), { level: 'master', hardest: 'xyWing' });
});
