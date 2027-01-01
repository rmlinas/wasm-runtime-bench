import { benchmark } from './index.mjs';
import { bytes } from './fixture.mjs';
const { instance } = await WebAssembly.instantiate(bytes);
console.log(JSON.stringify(benchmark(instance, 'add', {args: [2, 3]}), null, 2));
