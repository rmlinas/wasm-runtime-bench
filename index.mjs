/** Linear interpolation between sorted observations. */
export function summarize(samples) {
  if (!samples.length || samples.some(t => !Number.isFinite(t) || t < 0))
    throw new RangeError('Expected nonnegative finite block times');
  const sorted = [...samples].sort((a, b) => a - b);
  function percentile(p) {
    const index = p * (sorted.length - 1);
    const lower = Math.floor(index);
    return sorted[lower] + (index - lower) * (sorted[Math.ceil(index)] - sorted[lower]);
  }
  return {
    min: sorted[0], p50: percentile(0.5), p95: percentile(0.95),
    max: sorted.at(-1), mean: sorted.reduce((a, b) => a + b, 0) / sorted.length,
  };
}

/** Time a synchronous numeric WebAssembly export. Compilation is excluded. */
export function benchmark(instance, name, {
  args = [], warmup = 100, blocks = 15, calls = 10000, now = () => performance.now(),
} = {}) {
  if (!(instance instanceof WebAssembly.Instance)) throw new TypeError('Expected a WebAssembly instance');
  const run = instance.exports[name];
  if (typeof run !== 'function') throw new TypeError('Missing function export');
  for (const [key, count, min] of [['warmup', warmup, 0], ['blocks', blocks, 1], ['calls', calls, 1]]) {
    if (!Number.isSafeInteger(count) || count < min) throw new RangeError(key);
  }
  const memory = () => instance.exports.memory?.buffer.byteLength ?? null;
  const before = memory();
  const times = [];
  let last;
  for (let i = 0; i < warmup; i++) run(...args);
  for (let b = 0; b < blocks; b++) {
    const start = now();
    for (let j = 0; j < calls; j++) last = run(...args);
    times.push(now() - start);
  }
  const blockMs = summarize(times);
  return {
    name, warmup, calls, blocks, times, blockMs,
    meanMsPerCall: blockMs.mean / calls,
    clockAdvanced: blockMs.max > 0,
    memoryBefore: before, memoryAfter: memory(),
    last: typeof last === 'bigint' ? last.toString() : last,
  };
}
