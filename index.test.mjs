import test from 'node:test';
import assert from 'node:assert/strict';
import { benchmark, summarize } from './index.mjs';
import { bytes } from './fixture.mjs';
const { instance } = await WebAssembly.instantiate(bytes);
test('real module and block timing', () => {
  const ticks = [1, 3, 10, 14];
  const r = benchmark(instance, 'add', {args:[3, 4], blocks:2, calls:2, now:() => ticks.shift()});
  assert.equal(r.last, 7);
  assert.deepEqual(r.times, [2,4]);
  assert.equal(r.meanMsPerCall, 1.5);
});
test('percentiles', () => assert.deepEqual(summarize([20,0]), {min:0,p50:10,p95:19,max:20,mean:10}));
test('reject invalid samples', () => {
  for (const times of [[], [NaN], [-1]]) assert.throws(() => summarize(times), RangeError);
});
test('reject missing function', () => assert.throws(() => benchmark(instance, 'none'), TypeError));
test('validate loop counts', () => assert.throws(() => benchmark(instance, 'add', {calls:0}), RangeError));
test('flag frozen timers', () => {
  assert.equal(benchmark(instance, 'add', {calls:1, now:() => 0}).clockAdvanced, false);
});
