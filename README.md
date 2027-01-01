# WASM Runtime Bench

Time a synchronous numeric WebAssembly export in measured blocks. The included
example instantiates a tiny `add` module and prints a JSON report. No compiler
is required.

**License: [MIT](LICENSE).**

## Screenshot

![WASM Runtime Bench timing report from the included example](docs/screenshots/wasm-runtime-bench.png)

Captured from `node example.mjs`.

## Requirements

- Node.js 22 or newer for the example and tests
- An already instantiated WebAssembly module with a synchronous scalar export

The benchmark core itself has no Node imports. Another runtime can supply the
instance and a monotonic `now` function that returns milliseconds.

## Quick start

```bash
node example.mjs
npm test
```

Only Node.js has been tested.

## Use it in code

```js
import { benchmark } from './index.mjs';

const report = benchmark(instance, 'add', {
  args: [3, 4],
  warmup: 200,
  blocks: 21,
  calls: 50000,
});
```

Pass a trusted module. Calls reuse the same instance and arguments, including
during warmup.

## Report

The report includes:

- raw block durations in milliseconds
- interpolated block percentiles
- average time per call
- the last result
- optional exported memory size before and after the run

Compilation and warmup are excluded. The timed loop includes JavaScript call
overhead. Compare only like-for-like runs, and verify the returned result.

A frozen clock sets `clockAdvanced` to `false`. Discard that measurement and
check timer resolution before interpreting short blocks.

## License

MIT. See [LICENSE](LICENSE).
